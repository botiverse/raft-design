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
      "w-full min-w-0 shrink justify-start px-2.5",
      "*:data-[slot=tabs-tab-content]:min-w-0 *:data-[slot=tabs-tab-content]:flex-auto",
    ],
    icon: ["flex shrink-0 items-center [&_svg]:size-4", "group-data-tight/tab:hidden"],
    label: ["flex min-w-0 items-baseline gap-1.5"],
    reference: ["flex min-w-0 items-baseline overflow-hidden whitespace-nowrap"],
    place: ["min-w-0 shrink-1000 truncate font-normal opacity-75"],
    number: ["shrink-0 font-normal opacity-75"],
    title: ["min-w-0 truncate"],
    pageTitle: ["min-w-0 shrink-9999 truncate font-normal opacity-70"],
    notSecure: ["self-center"],
    signIn: ["size-3.5 shrink-0 text-attention-strong"],
    count: ["shrink-0"],
    dot: ["shrink-0"],
    actions: ["z-raised mr-1.5 flex items-center gap-0.5 justify-self-end"],
    menuButton: ["text-sticker-ink hover:bg-fill-medium"],
    menu: ["max-w-80 min-w-60"],
    close: [
      ...chipRemoveBase,
      "size-5 cursor-pointer border-0 p-0",
      "invisible bg-layer-canvas text-foreground-muted shadow-[-6px_0_6px_var(--color-layer-canvas)] group-hover/tab:visible",
    ],
  },
  variants: {
    front: {
      true: {
        slot: "shrink-0 max-w-(--tab-room,100%)",
        button: "pr-7",
        close: "visible bg-transparent text-sticker-ink shadow-none",
      },
      false: { slot: "shrink", button: "max-w-[200px]" },
    },
    titleOnly: {
      true: { button: "max-w-[120px] px-2" },
    },
    pinned: {
      // Its icon alone, centred: the content span stretches (flex-auto, above), so it centres its own children too.
      true: {
        slot: "w-9 shrink-0",
        button: "max-w-none justify-center px-0 *:data-[slot=tabs-tab-content]:justify-center",
      },
    },
    menuButton: {
      true: { button: "pr-[54px]" },
    },
    hasPrefix: {
      true: { title: "min-w-[1.6em] shrink" },
    },
    hasTitle: {
      true: { number: "pr-1" },
    },
  },
});
