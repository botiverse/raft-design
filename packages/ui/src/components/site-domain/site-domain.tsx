import type { ComponentPropsWithRef } from "react";
import { tv } from "../../lib/tv";

const siteDomain = tv({
  base: ["block min-w-0 truncate", "text-left [direction:rtl]"],
});

export type SiteDomainProps = Omit<ComponentPropsWithRef<"span">, "children" | "dir"> & {
  /**
   * The site's domain as `URL.host` gives it: ASCII (punycode) for an
   * internationalized domain, with its port when it has one. Never a full
   * address: the path goes beside it, cut at its end (site-domain.md).
   */
  host: string;
};

/**
 * A site's domain where the app says which site a page is on. Too long for its
 * room, it loses its start, never its end: the end says whose site it is. The
 * right-to-left box puts the ellipsis at the start; the `<bdi>` keeps the
 * domain itself, and text selected from it, left to right.
 */
export function SiteDomain({ host, className, ...props }: SiteDomainProps) {
  return (
    <span data-slot="site-domain" className={siteDomain({ className })} {...props}>
      <bdi dir="ltr">{host}</bdi>
    </span>
  );
}
