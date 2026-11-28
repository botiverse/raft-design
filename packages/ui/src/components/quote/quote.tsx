import type { ComponentPropsWithRef } from "react";
import { quote } from "./quote.recipe";

export type QuoteProps = ComponentPropsWithRef<"blockquote">;

/**
 * Text someone else wrote, shown outside Markdown: a `<blockquote>` behind the
 * 2px quote bar, in the body text colour. It takes the size of the text around
 * it, keeps the line breaks the writer wrote and takes its whole line.
 */
export function Quote({ className, ...props }: QuoteProps) {
  return <blockquote data-slot="quote" className={quote({ className })} {...props} />;
}
