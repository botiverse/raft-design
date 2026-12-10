import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { tv } from "../../lib/tv";
import type { SlotElementProps } from "../../lib/data-attributes";

/**
 * A notice strip that runs the full width of a panel, under its head (a
 * runtime error, a setting that failed to save). It is a region of its own,
 * so it is closed by the region seam, the same line the head draws above it
 * — never the lighter in-region divider. Its edges are the panel's (`--column-margin`:
 * 20 / 16 on a phone, 20 in a column of list cells), and its trailing actions overhang the padding so a 32px
 * button sits on the first text line instead of making the strip taller.
 * Narrower than 480px (a phone) actions with a label take a line of their own
 * under the text, starting where the text starts, so the reason keeps the width
 * (#proj-mobile:217ddb05, huxijin/Jasper). A grid with named lines does
 * this: the lead mark's column, the text's, and the actions' at the end; an
 * empty column takes no room, since the space is margins, not gaps.
 *
 * Inside a card or a dialog, where a notice is part of the content, use
 * Banner instead.
 */
const panelNotice = tv({
  slots: {
    root: [
      "@container grid shrink-0 grid-cols-[[lead]_auto_[text]_minmax(0,1fr)_[end]_auto] items-start gap-y-2.5",
      "min-h-10 border-b border-line-seam px-(--column-margin) py-2.5",
      "font-sans text-callout font-semibold text-foreground",
      "[&>svg]:lead-icon [&>svg]:col-start-[lead] [&>svg]:me-2.5",
      "*:data-[slot=spinner]:col-start-[lead] *:data-[slot=spinner]:me-2.5",
      // Something pending leads with a Spinner instead (Banner, "While
      // something is still pending"): centred on the first line like an icon,
      // in a 16px column (any Spinner size) so the text starts where it does after one. The
      // Spinner sets leading-none; lead-icon reads 1lh, so it takes the row's.
      "*:data-[slot=spinner]:lead-icon *:data-[slot=spinner]:w-4 *:data-[slot=spinner]:leading-[inherit]",
    ],
    content: ["col-start-[text] min-w-0"],
    actions: [
      "col-start-[end] flex shrink-0 items-center",
      "-my-1.5 ms-2.5 gap-3",
      "@max-[448px]:has-[>:not([data-icon-inset],[data-base-ui-focus-guard],[aria-owns])]:col-start-[text] @max-[448px]:has-[>:not([data-icon-inset],[data-base-ui-focus-guard],[aria-owns])]:-col-end-1",
      "@max-[448px]:has-[>:not([data-icon-inset],[data-base-ui-focus-guard],[aria-owns])]:ms-0 @max-[448px]:has-[>:not([data-icon-inset],[data-base-ui-focus-guard],[aria-owns])]:flex-wrap",
      "@max-[448px]:has-[>:not([data-icon-inset],[data-base-ui-focus-guard],[aria-owns])]:[--panel-notice-pull:1]",
      "[&>[data-icon-inset]:nth-child(1_of_:not([data-base-ui-focus-guard],[aria-owns]))]:ml-[calc(var(--icon-inset)*-1*var(--panel-notice-pull,0))]",
      "[&>[data-label-inset]:nth-child(1_of_:not([data-base-ui-focus-guard],[aria-owns]))]:ml-[calc(var(--label-inset)*-1*var(--panel-notice-pull,0))]",
    ],
  },
  variants: {
    status: {
      default: { root: ["bg-fill-muted"] },
      warning: { root: ["bg-warning-soft"] },
      destructive: { root: ["bg-danger-soft"] },
      info: { root: ["bg-info-soft"] },
      success: { root: ["bg-success-soft"] },
    },
  },
  defaultVariants: { status: "warning" },
});

export type PanelNoticeStatus = "default" | "warning" | "destructive" | "info" | "success";

export type PanelNoticeProps = useRender.ComponentProps<"div"> & {
  /** The tint: warning for something to fix (the default), destructive only
   *  for what cannot be undone. */
  status?: PanelNoticeStatus;
};

export function PanelNotice({ className, render, status = "warning", ...props }: PanelNoticeProps) {
  const { root } = panelNotice({ status });
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "panel-notice",
    "data-status": status,
    className: root({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type PanelNoticeContentProps = useRender.ComponentProps<"div">;

/** The message: takes the width left and wraps. A reason the system gives is never clamped (Banner › Inside a panel). */
export function PanelNoticeContent({ className, render, ...props }: PanelNoticeContentProps) {
  const { content } = panelNotice();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "panel-notice-content",
    className: content({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type PanelNoticeActionsProps = useRender.ComponentProps<"div">;

/**
 * Trailing controls (copy, a link, ×), centred on the first text line. Under
 * 480px, when any of them has a label (View logs, Retry), they take a line of
 * their own under the text, the first frameless button's icon box or label on
 * the text's start; icon buttons alone (a ×) stay at the end of the first line.
 */
export function PanelNoticeActions({ className, render, ...props }: PanelNoticeActionsProps) {
  const { actions } = panelNotice();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "panel-notice-actions",
    className: actions({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}
