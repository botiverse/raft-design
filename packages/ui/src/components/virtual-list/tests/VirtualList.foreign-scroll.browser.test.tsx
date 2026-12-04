// A scroll the list didn't write, landing while a jump is still pending (armed for one frame plus one
// task after it, so that sizes measured right after it replay it): the jump ends there, it is not
// replayed over the scroll. Replayed, it took back the person's scroll (or a script's) before `onScroll`
// saw it: a chat following its end re-pins for a row that grew, and the person scrolling up in the same
// frame was put back at the bottom.
//
// Scene: 150 rows of 32px (the estimate is 72px, like a chat's) in a 390 x 600 frame. Each case jumps,
// lets the jump's own work finish (its range updates and aligned steps run in microtasks, before the
// next frame), then scrolls the list another way in the same task, while the jump is still pending.
import "./virtual-list.test.css";
import type { CSSProperties } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vite-plus/test";

import { VirtualList } from "../index";
import type { VirtualListApi, VirtualListItemRenderProps } from "../index";

const it = test.skipIf(typeof window === "undefined");

type Row = { key: string };

const FRAME_STYLE: CSSProperties = { width: 390, height: 600, display: "flex" };
const ROW_STYLE: CSSProperties = { height: 32 };
const ROWS: Row[] = Array.from({ length: 150 }, (_, i) => ({ key: `row-${i}` }));
const getKey = (row: Row) => row.key;

let api: VirtualListApi | null = null;
const setApi = (value: VirtualListApi | null) => {
  api = value;
};

function Harness() {
  return (
    <div style={FRAME_STYLE}>
      <VirtualList
        componentRef={setApi}
        items={ROWS}
        getKey={getKey}
        itemEstimatedSize={72}
        itemMinSize={20}
        itemResizable
      >
        {({ item, domRef, style }: VirtualListItemRenderProps<Row>) => (
          <div
            key={item.key}
            ref={domRef}
            data-row={item.key}
            style={style === undefined ? ROW_STYLE : { ...ROW_STYLE, ...style }}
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
/** The jump's own work: range updates and aligned steps, rendered in microtasks. */
const microtasks = async () => {
  for (let i = 0; i < 50; i++) await Promise.resolve();
};

let actEnvironment: unknown;
beforeAll(() => {
  const global = globalThis as { IS_REACT_ACT_ENVIRONMENT?: unknown };
  actEnvironment = global.IS_REACT_ACT_ENVIRONMENT;
  global.IS_REACT_ACT_ENVIRONMENT = false;
});
afterAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: unknown }).IS_REACT_ACT_ENVIRONMENT = actEnvironment;
});
afterEach(() => {
  cleanup();
  api = null;
});

async function open(at: "top" | "bottom") {
  const { page } = await import("vite-plus/test/browser/context");
  await page.viewport(800, 800);
  render(<Harness />);
  for (let i = 0; i < 60 && !document.querySelector("[data-row]"); i++) await frame();
  api!.scrollTo({ position: at });
  await settle(10);
  return api!.listElRef.current!;
}

const distanceFromBottom = (list: HTMLElement) =>
  list.scrollHeight - list.clientHeight - list.scrollTop;

/** The key of the first row in view. */
function firstInView(list: HTMLElement) {
  const listTop = list.getBoundingClientRect().top + list.clientTop;
  for (const el of list.querySelectorAll<HTMLElement>("[data-row]")) {
    if (el.getBoundingClientRect().bottom > listTop + 1) return el.dataset.row!;
  }
  return null;
}

describe("VirtualList: a scroll the list didn't write ends a pending jump", () => {
  it("the list's own jump to the bottom still lands there as rows are measured", async () => {
    const list = await open("top");
    api!.scrollTo({ position: "bottom" });
    await settle(5);
    expect(distanceFromBottom(list)).toBeLessThanOrEqual(1);
  });

  it("a scroll to the top right after a jump to the bottom stays at the top", async () => {
    const list = await open("bottom");
    // A follower of the end re-pins (a row grew), and the person scrolls up in the same frame.
    api!.scrollTo({ position: "bottom" });
    await microtasks();
    list.scrollTop = 0;
    await settle(5);
    expect(list.scrollTop).toBeLessThanOrEqual(1);
    expect(firstInView(list)).toBe("row-0");
  });

  it("a scroll down right after a jump to the top is kept", async () => {
    const list = await open("top");
    api!.scrollTo({ position: "top" });
    await microtasks();
    list.scrollTop = 2000;
    await settle(5);
    expect(list.scrollTop).toBeGreaterThan(1500);
  });

  it("a scroll right after an aligned jump is kept", async () => {
    const list = await open("bottom");
    api!.scrollTo({ key: "row-60", align: "start" });
    await microtasks();
    expect(firstInView(list)).toBe("row-60");
    list.scrollTop = 0;
    await settle(5);
    expect(list.scrollTop).toBeLessThanOrEqual(1);
    expect(firstInView(list)).toBe("row-0");
  });

  it("a scroll right after a jump to an index is kept", async () => {
    const list = await open("bottom");
    api!.scrollTo({ key: "row-60", debounce: false });
    await microtasks();
    list.scrollTop = 0;
    await settle(5);
    expect(list.scrollTop).toBeLessThanOrEqual(1);
    expect(firstInView(list)).toBe("row-0");
  });

  it("a scroll right after a scroll-adjusting task is kept", async () => {
    const list = await open("bottom");
    api!.submitScrollAdjustingTask(() => {
      list.scrollTop = list.scrollHeight;
    });
    await microtasks();
    list.scrollTop = 0;
    await settle(5);
    expect(list.scrollTop).toBeLessThanOrEqual(1);
  });

  it("scrollTo({ top }) right after a jump to the bottom is a newer jump: it stays", async () => {
    const list = await open("bottom");
    api!.scrollTo({ position: "bottom" });
    await microtasks();
    api!.scrollTo({ top: 0 });
    await settle(5);
    expect(list.scrollTop).toBeLessThanOrEqual(1);
  });
});
