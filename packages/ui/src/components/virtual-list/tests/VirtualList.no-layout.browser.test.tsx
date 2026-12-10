// A list with no layout: hidden with `display: none` (a background tab), or out of the document (a tab's
// body detached on a channel switch). Its rows measure 0 then, and its offset reads 0, and neither is
// true: the list writes no row size and keeps no row in place while it has no layout. Shown again, with
// its offset put back (as the app's tabs shell does), the row at the view's top is where it was.
//
// Scene: 500 rows of 30-168px (the estimate is 50px), the list 480 x 400, `keepAnchorOnItemsChange`.
import "./virtual-list.test.css";
import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vite-plus/test";

import { VirtualList } from "../index";
import type { VirtualListApi, VirtualListItemRenderProps } from "../index";

const it = test.skipIf(typeof window === "undefined");

type Row = { key: string; height: number };
const FRAME_STYLE: CSSProperties = { width: 480, height: 400 };
const getKey = (row: Row) => row.key;
const createRows = (count: number): Row[] =>
  Array.from({ length: count }, (_, index) => ({
    key: `row-${index}`,
    height: 30 + 2 * ((index * 53) % 70),
  }));

interface Handle {
  api: VirtualListApi;
  /** The same rows as new objects: what a re-render of the app's rows hands the list. */
  renewItems: () => void;
}
let currentHandle: Handle | undefined;
const readHandle = () => currentHandle;

function Harness() {
  const api = useRef<VirtualListApi>(null);
  const [rows, setRows] = useState(() => createRows(500));
  useLayoutEffect(() => {
    if (api.current === null) return;
    currentHandle = {
      api: api.current,
      renewItems: () => setRows((current) => current.map((row) => ({ ...row }))),
    };
  });
  return (
    <div data-frame style={FRAME_STYLE}>
      <VirtualList
        componentRef={api}
        items={rows}
        getKey={getKey}
        itemResizable
        itemEstimatedSize={50}
        itemMinSize={20}
        keepAnchorOnItemsChange
      >
        {({ item, domRef }: VirtualListItemRenderProps<Row>) => (
          <div
            key={item.key}
            ref={domRef}
            data-row={item.key}
            style={{ height: item.height, boxSizing: "border-box", borderBottom: "1px solid" }}
          >
            {item.key}
          </div>
        )}
      </VirtualList>
    </div>
  );
}

const frame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
const settle = async (count = 3) => {
  for (let i = 0; i < count; i++) await frame();
};

const windowErrors: string[] = [];
const onWindowError = (event: ErrorEvent) => windowErrors.push(String(event.message));
let actEnvironment: unknown;
beforeAll(() => {
  window.addEventListener("error", onWindowError);
  // The checks drive the list through real frames, not act().
  const global = globalThis as { IS_REACT_ACT_ENVIRONMENT?: unknown };
  actEnvironment = global.IS_REACT_ACT_ENVIRONMENT;
  global.IS_REACT_ACT_ENVIRONMENT = false;
});
afterAll(() => {
  window.removeEventListener("error", onWindowError);
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: unknown }).IS_REACT_ACT_ENVIRONMENT = actEnvironment;
});
afterEach(() => {
  cleanup();
  windowErrors.length = 0;
});

async function mount() {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(800, 600);
  currentHandle = undefined;
  const view = render(<Harness />);
  for (
    let i = 0;
    i < 60 && !readHandle()?.api.listElRef.current?.querySelector("[data-row]");
    i++
  ) {
    await frame();
  }
  await new Promise((resolve) => setTimeout(resolve, 100));
  const handle = readHandle()!;
  const list = handle.api.listElRef.current!;
  const host = view.container;
  const frameEl = host.querySelector<HTMLElement>("[data-frame]")!;
  /** Takes the list's layout away, the way `way` says. */
  const hide = (way: "display-none" | "detached") => {
    if (way === "display-none") frameEl.style.display = "none";
    else host.remove();
  };
  /** Gives the layout back and puts the offset back, as the tabs shell does. */
  const show = (scrollTop: number) => {
    frameEl.style.display = "";
    if (!host.isConnected) document.body.append(host);
    list.scrollTop = scrollTop;
  };
  return { ...handle, list, hide, show };
}

/** The row at the view's top, and how far its top is from the list's top. */
function topRow(list: HTMLElement) {
  const listTop = list.getBoundingClientRect().top + list.clientTop;
  const row = [...list.querySelectorAll<HTMLElement>("[data-row]")].find(
    (el) => el.getBoundingClientRect().bottom > listTop,
  )!;
  return { key: row.dataset.row!, offset: row.getBoundingClientRect().top - listTop };
}

const mountedKeys = (list: HTMLElement) =>
  [...list.querySelectorAll<HTMLElement>("[data-row]")].map((el) => el.dataset.row!);

describe.each(["display-none", "detached"] as const)("VirtualList with no layout (%s)", (way) => {
  it("writes no row size while it has no layout, and shows its rows where they were", async () => {
    const { api, list, hide, show } = await mount();
    list.scrollTop = 6000;
    await settle(5);
    const scrollTop = list.scrollTop;
    const before = topRow(list);
    const keys = mountedKeys(list);
    const offsets = keys.map((key) => api.getOffsetTopOfKey(key));

    hide(way);
    await settle(5);
    // The rows measured 0 (the ResizeObserver says so): no size was written.
    expect(keys.map((key) => api.getOffsetTopOfKey(key))).toEqual(offsets);

    show(scrollTop);
    await settle(5);
    expect(list.scrollTop).toBe(scrollTop);
    const after = topRow(list);
    expect(after.key).toBe(before.key);
    expect(Math.abs(after.offset - before.offset)).toBeLessThan(0.5);
    expect(windowErrors).toEqual([]);
  });

  it("keeps no row in place for items that change while it has no layout", async () => {
    const { api, list, hide, show, renewItems } = await mount();
    list.scrollTop = 6000;
    await settle(5);
    const scrollTop = list.scrollTop;
    const before = topRow(list);
    const offset = api.getOffsetTopOfKey(before.key);

    hide(way);
    await settle(2);
    renewItems();
    await settle(5);
    // Its offset reads 0, which is not where the view is: the row there was not moved to it.
    expect(api.getOffsetTopOfKey(before.key)).toBe(offset);

    show(scrollTop);
    await settle(5);
    expect(list.scrollTop).toBe(scrollTop);
    const after = topRow(list);
    expect(after.key).toBe(before.key);
    expect(Math.abs(after.offset - before.offset)).toBeLessThan(0.5);
    expect(windowErrors).toEqual([]);
  });
});
