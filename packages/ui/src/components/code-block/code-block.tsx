import { mergeProps } from "@base-ui/react/merge-props";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { useRender } from "@base-ui/react/use-render";
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import type { DataAttributes } from "../../lib/data-attributes";
import { defaultNativeButton } from "../../lib/default-native-button";
import type { StyledProps } from "../../lib/styled-props";
import { codeBlock } from "./code-block.recipe";

const CORNERS = [
  { x: "left", y: "top" },
  { x: "right", y: "top" },
  { x: "left", y: "bottom" },
  { x: "right", y: "bottom" },
] as const;

type CodeBlockContextValue = {
  wrap: boolean;
  setWrap: (wrap: boolean) => void;
  /** Whether a line is wider than the `pre`, so wrapping changes anything. `CodeBlockPre` measures it. */
  longLines: boolean;
  setLongLines: (longLines: boolean) => void;
};

const CodeBlockContext = createContext<CodeBlockContextValue | null>(null);

export type CodeBlockProps = useRender.ComponentProps<"div"> & {
  /**
   * Soft-wrap the block's long lines when it mounts, instead of scrolling
   * them sideways. Without it the block scrolls, as code does in an editor
   * and on GitHub; a `CodeBlockWrapToggle` lets people wrap it.
   */
  defaultWrap?: boolean;
  /**
   * Whether the long lines wrap, when you hold it yourself: pass it with
   * `onWrapChange` to remember people's choice and give it to every block,
   * the way a message list does. Leave it out and the block holds its own,
   * starting from `defaultWrap`.
   */
  wrap?: boolean;
  /** Called when the `CodeBlockWrapToggle` asks to wrap (`true`) or scroll (`false`). */
  onWrapChange?: (wrap: boolean) => void;
};

/** Framed code surface. Compose a header and a body inside it. */
export function CodeBlock({
  className,
  render,
  defaultWrap = false,
  wrap: wrapProp,
  onWrapChange,
  ...props
}: CodeBlockProps) {
  const { root } = codeBlock();
  const [ownWrap, setOwnWrap] = useState(defaultWrap);
  const wrap = wrapProp ?? ownWrap;
  const setWrap = useCallback(
    (next: boolean) => {
      if (wrapProp === undefined) setOwnWrap(next);
      onWrapChange?.(next);
    },
    [wrapProp, onWrapChange],
  );
  const [longLines, setLongLines] = useState(false);
  const context = useMemo(
    () => ({ wrap, setWrap, longLines, setLongLines }),
    [wrap, setWrap, longLines],
  );
  const defaultProps: useRender.ElementProps<"div"> = {
    className: root({ className }),
  };

  const element = useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
    state: {
      slot: "code-block",
      wrap,
    },
  });

  return <CodeBlockContext.Provider value={context}>{element}</CodeBlockContext.Provider>;
}

export type CodeBlockHeaderProps = useRender.ComponentProps<"div">;

export function CodeBlockHeader({ className, render, ...props }: CodeBlockHeaderProps) {
  const { header } = codeBlock();
  const defaultProps: useRender.ElementProps<"div"> = {
    className: header({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
    state: {
      slot: "code-block-header",
    },
  });
}

export type CodeBlockTitleProps = useRender.ComponentProps<"span">;

export function CodeBlockTitle({ className, render, ...props }: CodeBlockTitleProps) {
  const { title } = codeBlock();
  const defaultProps: useRender.ElementProps<"span"> = {
    className: title({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
    state: {
      slot: "code-block-title",
    },
  });
}

export type CodeBlockActionsProps = useRender.ComponentProps<"div">;

/**
 * Trailing action region. In the header it ends the header. In the body it
 * floats over the code at the top right, on the code's surface, and the code
 * keeps the whole width under it; with a mouse it shows while the pointer is
 * on the block or focus is in it, and on a touch screen always.
 */
export function CodeBlockActions({ className, render, ...props }: CodeBlockActionsProps) {
  const { actions } = codeBlock();
  const defaultProps: useRender.ElementProps<"div"> = {
    className: actions({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
    state: {
      slot: "code-block-actions",
    },
  });
}

export type CodeBlockActionProps = useRender.ComponentProps<"button">;

/** Styled action shell. The consumer owns the icon and the behavior. */
export function CodeBlockAction({ className, render, ...props }: CodeBlockActionProps) {
  const { action } = codeBlock();
  const defaultProps: useRender.ElementProps<"button"> = {
    type: "button",
    className: action({ className }),
  };

  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(defaultProps, props),
    state: {
      slot: "code-block-action",
    },
  });
}

export type CodeBlockBodyProps = useRender.ComponentProps<"div">;

/**
 * Inner code panel. Render the code in a `CodeBlockPre` (or a complete pre
 * and code) as children.
 */
export function CodeBlockBody({ children, className, render, ...props }: CodeBlockBodyProps) {
  const { body, corner } = codeBlock();
  const defaultProps: useRender.ElementProps<"div"> = {
    className: body({ className }),
    children: (
      <>
        {CORNERS.map(({ x, y }) => (
          <span
            key={`${y}-${x}`}
            data-slot="code-block-corner"
            data-x={x}
            data-y={y}
            className={corner()}
            aria-hidden
          />
        ))}
        {children}
      </>
    ),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
    state: {
      slot: "code-block-body",
    },
  });
}

export type CodeBlockPreProps = useRender.ComponentProps<"pre">;

/**
 * The code's `pre`. In a block that wraps (`defaultWrap` or `wrap`, or its
 * `CodeBlockWrapToggle` pressed) long lines wrap inside it, across its
 * whole width. Otherwise a long line scrolls inside it; while it does, it is a named region the keyboard can
 * reach (`tabindex="0"`, `role="region"`, its `aria-label`, "Code" by
 * default), since Safari doesn't focus a scroller on its own. Code that fits
 * adds no Tab stop.
 */
export function CodeBlockPre({
  className,
  render,
  ref,
  children,
  "aria-label": ariaLabel = "Code",
  ...props
}: CodeBlockPreProps) {
  const context = useContext(CodeBlockContext);
  const wrap = context?.wrap ?? false;
  const setLongLines = context?.setLongLines;
  const { preWrap } = codeBlock();
  // The pre mounted now (a callback ref), measured again whenever it resizes
  // or its content changes: highlighting that swaps the `code`, or code that
  // streams in, changes the content without changing the pre's own box, and
  // a ResizeObserver doesn't report an inline `code` growing
  // (design/patterns/responsive.md#switch-on-the-regions-width).
  const [pre, setPre] = useState<HTMLPreElement | null>(null);
  const preRef = useCallback((element: HTMLPreElement | null) => setPre(element), []);
  const [overflowing, setOverflowing] = useState(false);
  useLayoutEffect(() => {
    if (!pre) return;
    const measure = () => {
      const overflows = pre.scrollWidth > pre.clientWidth;
      setOverflowing(overflows);
      if (!setLongLines) return;
      if (!wrap) {
        setLongLines(overflows);
        return;
      }
      // A wrapping pre never overflows, so measure it unwrapped for a moment:
      // set back before the browser paints, and before a ResizeObserver
      // looks again, so nothing flickers or observes it. The pre is as wide
      // in both modes, so a line reads the same in both.
      const whiteSpace = pre.style.whiteSpace;
      pre.style.whiteSpace = "pre";
      setLongLines(pre.scrollWidth > pre.clientWidth);
      pre.style.whiteSpace = whiteSpace;
    };
    const resize = new ResizeObserver(measure);
    const observe = () => {
      resize.disconnect();
      resize.observe(pre);
      for (const child of pre.children) resize.observe(child);
    };
    observe();
    const mutation = new MutationObserver(() => {
      observe();
      measure();
    });
    mutation.observe(pre, { childList: true, subtree: true, characterData: true });
    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
    // `wrap` observes again, which measures again: switching between wrapping
    // and scrolling adds or removes the Tab stop at once.
  }, [pre, wrap, setLongLines]);
  const defaultProps: useRender.ElementProps<"pre"> = overflowing
    ? { tabIndex: 0, role: "region", "aria-label": ariaLabel }
    : {};

  return useRender({
    defaultTagName: "pre",
    render,
    ref: ref ? [preRef, ref] : preRef,
    props: mergeProps<"pre">(defaultProps, {
      ...props,
      className: wrap ? preWrap({ className }) : className,
      children,
    }),
    state: {
      slot: "code-block-pre",
    },
  });
}

export type CodeBlockWrapToggleProps = Omit<
  StyledProps<BaseToggle.Props>,
  "type" | "pressed" | "defaultPressed" | "value"
> &
  DataAttributes;

/**
 * Switches its block between scrolling long lines sideways and wrapping
 * them: a Base UI Toggle, pressed (`aria-pressed`, the yellow sticker) while
 * the block wraps. Place it in `CodeBlockActions`, before Copy. It changes its
 * own block, or, through the block's `wrap` and `onWrapChange`, whatever the
 * app holds. It renders nothing until a line is wider than the block's
 * `CodeBlockPre`, which measures it: with no such line, wrapping changes
 * nothing. The consumer gives the icon and the `aria-label`.
 */
export function CodeBlockWrapToggle({
  className,
  render,
  nativeButton,
  onPressedChange,
  ...props
}: CodeBlockWrapToggleProps) {
  const context = useContext(CodeBlockContext);
  const setWrap = context?.setWrap;
  const handlePressedChange = useCallback<NonNullable<BaseToggle.Props["onPressedChange"]>>(
    (pressed, details) => {
      onPressedChange?.(pressed, details);
      if (!details.isCanceled) setWrap?.(pressed);
    },
    [onPressedChange, setWrap],
  );
  if (!context) throw new Error("CodeBlockWrapToggle must be used within CodeBlock.");
  // No line is wider than the block: wrapping changes nothing, so a toggle
  // would do nothing.
  if (!context.longLines) return null;
  const { wrapToggle } = codeBlock();

  return (
    <BaseToggle
      {...props}
      render={render}
      nativeButton={nativeButton ?? defaultNativeButton(render)}
      type="button"
      data-slot="code-block-wrap-toggle"
      pressed={context.wrap}
      onPressedChange={handlePressedChange}
      className={wrapToggle({ className })}
    />
  );
}
