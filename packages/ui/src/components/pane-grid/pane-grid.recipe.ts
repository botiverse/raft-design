import { tv } from "../../lib/tv";

export const paneGrid = tv({
  slots: {
    maximizedRoot: ["flex size-full min-h-0 min-w-0"],
    maximizedCell: ["relative min-h-0 min-w-0 flex-col overflow-hidden"],
    cell: ["relative flex flex-col overflow-hidden"],
  },
  variants: {
    orientation: {
      horizontal: {},
      vertical: { maximizedRoot: "flex-col" },
    },
    shown: {
      front: { maximizedCell: "flex flex-1" },
      kept: { maximizedCell: "flex shrink-0" },
      hidden: { maximizedCell: "hidden" },
    },
    seam: { true: { cell: "border-line-seam" } },
  },
  compoundVariants: [
    { orientation: "horizontal", seam: true, class: { cell: "border-l" } },
    { orientation: "vertical", seam: true, class: { cell: "border-t" } },
  ],
});
