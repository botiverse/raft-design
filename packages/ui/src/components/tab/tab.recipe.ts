import { chipRemoveBase } from "../../lib/chip-remove";
import { tv } from "../../lib/tv";

export const tab = tv({
  slots: {
    slot: [
      "group/tab grid flex-[0_1_auto] items-center *:col-start-1 *:row-start-1",
      "transition-transform duration-(--motion-drag-settle-duration,160ms) ease-(--motion-drag-settle-easing,ease-out)",
      "group-data-maximized/tab-bar:data-squeezed:opacity-dimmed group-data-maximized/tab-bar:data-squeezed:hover:opacity-100",
    ],
    button: [
      "w-full max-w-[200px] min-w-0 shrink justify-start px-2.5",
      "data-active:font-semibold",
      "*:data-[slot=tabs-tab-content]:min-w-0 *:data-[slot=tabs-tab-content]:flex-auto",
    ],
    icon: ["flex shrink-0 items-center [&_svg]:size-4"],
    label: ["flex min-w-0 items-baseline gap-1.5"],
    reference: ["flex min-w-0 items-baseline overflow-hidden whitespace-nowrap"],
    place: ["min-w-0 shrink-1000 truncate font-normal opacity-75"],
    number: ["shrink-0 font-normal opacity-75"],
    title: ["min-w-0 truncate"],
    notSecure: ["self-center"],
    signIn: ["size-3.5 shrink-0 text-attention-strong"],
    count: ["shrink-0"],
    dot: ["shrink-0"],
    actions: ["pointer-events-none z-raised mr-1.5 flex items-center gap-0.5 justify-self-end"],
    menu: ["max-w-80 min-w-60"],
    close: [
      ...chipRemoveBase,
      "pointer-events-auto size-5 cursor-pointer border-0 p-0",
      "invisible text-foreground-muted group-hover/tab:visible",
    ],
  },
  variants: {
    front: {
      true: { close: "visible text-sticker-ink" },
    },
    titleOnly: {
      true: {
        button: "max-w-[120px] px-2",
        close: "bg-layer-canvas shadow-[-6px_0_6px_var(--color-layer-canvas)]",
      },
    },
    reserveClose: {
      true: { button: "pr-7" },
    },
    pinned: {
      // Its icon alone, centred: the content span stretches (flex-auto, above), so it centres its own children too.
      true: {
        slot: "w-9 shrink-0",
        button: "max-w-none justify-center px-0 *:data-[slot=tabs-tab-content]:justify-center",
      },
    },
    hasPrefix: {
      true: { title: "min-w-[1.6em] shrink" },
    },
    hasTitle: {
      true: { number: "pr-1" },
    },
  },
  compoundVariants: [
    {
      front: true,
      titleOnly: true,
      class: { close: "bg-selected shadow-[-6px_0_6px_var(--color-selected)]" },
    },
  ],
});
