import { Button as BaseButton } from "@base-ui/react/button";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { tv } from "../../lib/tv";
import type { SlotElementProps } from "../../lib/data-attributes";

const composerAnchor = tv({
  slots: {
    root: [
      "inline-flex h-6 max-w-full min-w-0 items-center gap-1 self-start",
      "mx-0.5 rounded-chip pr-0.5 pl-1.5",
      "font-mono text-mono-meta whitespace-nowrap tabular-nums",
      "bg-info-soft text-info-strong",
      "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:shrink-0",
    ],
    remove: [
      "grid size-5 shrink-0 place-items-center rounded-chip outline-none",
      "text-info-strong hover:bg-fill-medium active:bg-fill-strong",
      "focus-visible:shadow-focus",
      "after:absolute after:-inset-1.5 after:content-[''] relative pointer-coarse:after:-inset-3",
      "[&_svg:not([class*='size-'])]:size-3",
    ],
  },
});

export type ComposerAnchorProps = useRender.ComponentProps<"div">;

/**
 * What the message being written is attached to, shown at the top of the Composer above the input:
 * a time in a video (`at 0:42.567`), later a passage or a frame. A direct child of `Composer`, before
 * `ComposerInput`: its left edge lands on the input's text and its top on the input's first line,
 * so it needs no padding of its own. The caller writes its text and icon.
 */
export function ComposerAnchor({ className, render, ...props }: ComposerAnchorProps) {
  const { root } = composerAnchor();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "composer-anchor",
    className: root({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type ComposerAnchorRemoveProps = useRender.ComponentProps<"button">;

/**
 * The × at the end of a ComposerAnchor: send the message without it. Name it (`aria-label`). A
 * press with the mouse or a tap leaves the caret in the input, so the person goes on typing.
 */
export function ComposerAnchorRemove({ className, render, ...props }: ComposerAnchorRemoveProps) {
  const { remove } = composerAnchor();
  const defaultProps: SlotElementProps<"button"> = {
    type: "button",
    "data-slot": "composer-anchor-remove",
    className: remove({ className }),
    onMouseDown: (event) => event.preventDefault(),
  };

  return useRender({
    render: render ?? <BaseButton />,
    props: mergeProps<"button">(defaultProps, props),
  });
}
