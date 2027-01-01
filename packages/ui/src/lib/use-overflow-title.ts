import { useCallback, useLayoutEffect, useRef } from "react";
import type { Ref, RefCallback } from "react";
import { measureElement, observeTruncation, scheduleMeasure } from "./truncation";
import type { TruncationTarget } from "./truncation";

function cut(element: Element) {
  return measureElement(element) === true;
}

function assign<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

// `change`: a browser fills in a field (autofill) without focusing it.
const INPUT_EVENTS = ["focus", "blur", "change"] as const;

/**
 * An input's value is not text in the DOM, so it is measured by its scroll
 * width (whole pixels: a value less than 1px too wide can show an ellipsis
 * with no title), and only while people can't type in it: while they type,
 * the value scrolls and a title repeating it would only cover the field.
 * A password never gets a title: it would show the hidden value in plain text.
 */
function observeInput(input: HTMLInputElement, measured: { current?: TruncationTarget }) {
  const target: TruncationTarget = {
    observe: () => [input],
    watch: () => null,
    read: () =>
      input.type !== "password" &&
      (input.readOnly || !input.matches(":focus")) &&
      input.scrollWidth > input.clientWidth,
    commit: (truncated) => {
      const text = input.value.trim();
      if (text && truncated) input.title = input.value;
      else input.removeAttribute("title");
    },
  };
  const measure = () => scheduleMeasure(target);
  const stop = observeTruncation(target);
  for (const type of INPUT_EVENTS) input.addEventListener(type, measure);
  measured.current = target;
  return () => {
    stop();
    for (const type of INPUT_EVENTS) input.removeEventListener(type, measure);
    measured.current = undefined;
  };
}

/**
 * Gives a value that is cut off (an ellipsis, a clamp) its whole text as its
 * `title`, and takes it away again when the value fits: a value that shows in
 * full needs no tooltip repeating it (design/patterns/forms.md#long-values-in-fields).
 * It watches the element and its children, so a part whose text sits in a
 * child that truncates (a chip's label) is covered too. A `title` the caller
 * passes wins, and is never touched.
 *
 * On an `<input>` it measures the value, only while the input isn't focused
 * (or is read-only), and again on focus, blur, change and every render of the
 * component (a value set from outside fires no event). A password input never
 * gets a title.
 *
 * Pass a stable `ref`: a ref object, or a callback ref made with `useCallback`
 * (or defined outside the component). The returned callback ref changes
 * whenever `ref` does, and React then detaches and re-attaches it, so an inline
 * `ref={(node) => ...}` disconnects and rebuilds both observers on every render.
 * The title stays right, but each render pays for new observers and a fresh
 * measurement.
 */
export function useOverflowTitle<T extends HTMLElement>(
  ref?: Ref<T>,
  title?: string,
): RefCallback<T> {
  const cleanup = useRef<() => void>(undefined);
  const inputTarget = useRef<TruncationTarget>(undefined);
  const own = title !== undefined;

  useLayoutEffect(() => {
    if (inputTarget.current) scheduleMeasure(inputTarget.current);
  });

  return useCallback(
    (node: T | null) => {
      cleanup.current?.();
      cleanup.current = undefined;
      assign(ref, node);
      const view = node?.ownerDocument.defaultView;
      if (!node || own || !view) return;

      if (node.localName === "input") {
        cleanup.current = observeInput(node as unknown as HTMLInputElement, inputTarget);
        return;
      }

      // The shared measurer (lib/truncation.ts) reads once layout is done, in
      // a batched frame: reading sizes while React commits would force a
      // style pass early, and a field mounting under a theme scope would then
      // animate into its colors.
      const children = Array.from(node.children);
      cleanup.current = observeTruncation({
        observe: () => [node, ...children],
        watch: () => node,
        read: () => cut(node) || children.some(cut),
        commit: (truncated) => {
          const text = node.textContent?.trim() ?? "";
          if (text && truncated) node.title = text;
          else node.removeAttribute("title");
        },
      });
    },
    [own, ref],
  );
}
