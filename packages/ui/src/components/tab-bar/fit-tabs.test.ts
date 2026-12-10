import { describe, expect, test } from "vite-plus/test";
import {
  TAB_FIT_HYSTERESIS,
  TAB_FLOOR,
  createFitGuard,
  fitBar,
  fitSqueezedTabs,
  fitTabs,
  tabCap,
  waterLevel,
} from "./fit-tabs";
import type { FitTab, FitTabsInput } from "./fit-tabs";

const GAP = 2;
const RESERVE = 120;

function fit(tabs: FitTab[], room: number, overflowShown = false) {
  const input: FitTabsInput = { tabs, room, gap: GAP, reserve: RESERVE, overflowShown };
  return fitTabs(input);
}

/** The width each tab takes after the fit: its cap, or its natural width. */
function taken(tabs: FitTab[], widths: (number | null)[]) {
  return tabs.map((tab, i) => widths[i] ?? tab.natural);
}

describe("waterLevel", () => {
  test("is Infinity when every tab fits whole", () => {
    expect(waterLevel([100, 60], [80, 60], 160)).toBe(Infinity);
  });

  test("lowers the longest first and keeps short names whole", () => {
    // 200 + 150 + 60 = 410 in 300: the level L with min(200, L) + min(150, L) + 60 <= 300 is 120.
    expect(waterLevel([200, 150, 60], [80, 80, 60], 300)).toBe(120);
  });

  test("never goes under a tab's least width", () => {
    expect(waterLevel([200, 200], [80, 80], 100)).toBe(0);
  });
});

describe("fitTabs: names in full first", () => {
  test("leaves every tab uncapped when they fit", () => {
    const tabs: FitTab[] = [{ natural: 150, front: true }, { natural: 120 }, { natural: 90 }];
    const result = fit(tabs, 400);
    expect(result).toEqual({
      overflow: false,
      widths: [null, null, null],
      hidden: [],
    });
  });

  test("the longest give way first, down to the room, and short names stay whole", () => {
    const tabs: FitTab[] = [
      { natural: 200 },
      { natural: 180, front: true },
      { natural: 70 },
      { natural: 160 },
    ];
    const room = 500;
    const result = fit(tabs, room);
    expect(result.overflow).toBe(false);
    const widths = taken(tabs, result.widths);
    expect(widths[2]).toBe(70);
    expect(widths.reduce((a, b) => a + b, 0) + GAP * 3).toBeLessThanOrEqual(room);
    // One level for every tab longer than it: the longest are cut to the same width.
    expect(widths[0]).toBe(widths[3]);
    expect(widths[0]).toBe(widths[1]);
  });

  test("every tab stops at 80px, title-only tabs at 48px, the front tab as any other", () => {
    const tabs: FitTab[] = [
      { natural: 200, front: true },
      { natural: 200 },
      { natural: 120, titleOnly: true },
    ];
    // Least widths 80 + 80 + 48 = 208, with gaps 212.
    const result = fit(tabs, 212);
    expect(result.overflow).toBe(false);
    expect(result.widths).toEqual([80, 80, 48]);
  });

  test("which tab is in front changes no width", () => {
    const tabs: FitTab[] = [{ natural: 200 }, { natural: 150 }, { natural: 90 }, { natural: 180 }];
    for (let room = 120; room <= 700; room += 7) {
      const none = fit(tabs, room);
      if (none.overflow) continue;
      for (let i = 0; i < tabs.length; i += 1) {
        const withFront = tabs.map((tab, j) => (j === i ? { ...tab, front: true } : tab));
        expect(fit(withFront, room)).toEqual(none);
      }
    }
  });

  test("a pinned tab keeps its own width", () => {
    const tabs: FitTab[] = [
      { natural: 36, pinned: true },
      { natural: 200, front: true },
      { natural: 200 },
    ];
    const result = fit(tabs, 300);
    expect(result.widths[0]).toBeNull();
  });

  test("one tab never moves into the list: it is cut", () => {
    const result = fit([{ natural: 300, front: true }], 200);
    expect(result.overflow).toBe(false);
    expect(result.widths).toEqual([200]);
  });

  test("a lone tab in a bar shorter than its least width takes the room there is, not under 56px", () => {
    expect(fit([{ natural: 300, front: true }], 70).widths).toEqual([70]);
    expect(fit([{ natural: 300, front: true }], 20).widths).toEqual([TAB_FLOOR]);
  });
});

describe("fitTabs: All tabs", () => {
  const six: FitTab[] = [
    { natural: 180 },
    { natural: 200, front: true },
    { natural: 190 },
    { natural: 150 },
    { natural: 170 },
    { natural: 160, titleOnly: false },
  ];

  test("appears only when every tab is at its least width and still doesn't fit", () => {
    // Least: 80 * 6 = 480, with 5 gaps 490.
    expect(fit(six, 490).overflow).toBe(false);
    expect(fit(six, 489).overflow).toBe(true);
  });

  test("keeps the button's room first, then the tabs in order at a readable width, the front tab as any other", () => {
    const room = 489;
    const result = fit(six, room);
    expect(result.overflow).toBe(true);
    // 489 - 120 (button) = 369: tabs 0, 1 and 2 at 120 (+2 each), then nothing more fits.
    expect(result.hidden).toEqual([3, 4, 5]);
    const kept = [0, 1, 2];
    const widths = kept.map((i) => result.widths[i] ?? six[i]!.natural);
    expect(widths.reduce((a, b) => a + b, 0) + GAP * 2).toBeLessThanOrEqual(room - RESERVE);
    for (const width of widths) expect(width).toBeGreaterThanOrEqual(120);
    // The front tab is no wider than the others.
    expect(result.widths[1]).toBe(result.widths[0]);
  });

  test("a front tab that would be in All tabs takes the place of the last tab kept, at its own readable width", () => {
    const tabs = six.map((tab, i) => ({ ...tab, front: i === 5 }));
    const result = fit(tabs, 489);
    expect(result.hidden).toEqual([2, 3, 4]);
    expect(result.widths[5]).toBe(result.widths[0]);
  });

  test("bringing a tab already in the bar to the front changes nothing", () => {
    const tabs = six.map((tab) => ({ ...tab, front: false }));
    for (let room = 200; room <= 520; room += 8) {
      const base = fit(tabs, room);
      for (let i = 0; i < tabs.length; i += 1) {
        if (base.hidden.includes(i)) continue;
        const withFront = tabs.map((tab, j) => ({ ...tab, front: j === i }));
        expect(fit(withFront, room)).toEqual(base);
      }
    }
  });

  test("hides tabs whole, never half: the kept tabs fit the room left by the button", () => {
    for (let room = 200; room <= 520; room += 8) {
      const result = fit(six, room);
      if (!result.overflow) continue;
      const kept = six.map((_, i) => i).filter((i) => !result.hidden.includes(i));
      const widths = kept.map((i) => result.widths[i] ?? six[i]!.natural);
      const used = widths.reduce((a, b) => a + b, 0) + GAP * (kept.length - 1);
      // The front tab is never under 56px, so in the shortest bars only it is kept.
      expect(used <= room - RESERVE || kept.length === 1).toBe(true);
      expect(kept).toContain(1);
    }
  });

  test("a bar too short for the front tab at a readable width gives it what is left, not under 56px", () => {
    const result = fit(six, 200);
    expect(result.hidden).toEqual([0, 2, 3, 4, 5]);
    expect(result.widths[1]).toBe(80);
    expect(fit(six, 150).widths[1]).toBe(TAB_FLOOR);
  });

  test("keeps pinned tabs and the front tab, whatever their place", () => {
    const tabs: FitTab[] = [
      { natural: 36, pinned: true },
      { natural: 200 },
      { natural: 200 },
      { natural: 200 },
      { natural: 180, front: true },
    ];
    const result = fit(tabs, 360);
    expect(result.overflow).toBe(true);
    expect(result.hidden).not.toContain(0);
    expect(result.hidden).not.toContain(4);
  });

  test("hysteresis: once shown, All tabs goes only with a few px to spare", () => {
    // Exactly enough for every tab at its least: shown stays shown, not shown stays not shown.
    expect(fit(six, 490, false).overflow).toBe(false);
    expect(fit(six, 490, true).overflow).toBe(true);
    expect(fit(six, 490 + TAB_FIT_HYSTERESIS, true).overflow).toBe(false);
  });

  test("while the guard holds, All tabs stays and the tabs are laid out for it, even where they would fit", () => {
    const held = fit(six, 900, true);
    expect(
      fitTabs({
        tabs: six,
        room: 900,
        gap: GAP,
        reserve: RESERVE,
        overflowShown: true,
        holdOverflow: true,
      }).overflow,
    ).toBe(true);
    expect(held.overflow).toBe(false);
  });

  test("a width sweep never flips All tabs back and forth at one width", () => {
    let shown = false;
    for (let room = 900; room >= 240; room -= 1) {
      const first: boolean = fit(six, room, shown).overflow;
      // Fitting again with the result on screen changes nothing.
      expect(fit(six, room, first).overflow).toBe(first);
      shown = first;
    }
  });
});

describe("fitSqueezedTabs: a maximized pane's squeezed tabs get only what its own tabs leave", () => {
  test("names in full where they fit", () => {
    expect(fitSqueezedTabs({ natural: [100, 140], room: 260, gap: GAP })).toEqual({
      widths: [null, null],
      hidden: [],
    });
  });

  test("the longest give way first, down to the floor", () => {
    // 2 + 100 + 2 + 140 = 244 in 200: the level with min(100, L) + min(140, L) <= 196 is 98.
    expect(fitSqueezedTabs({ natural: [100, 140], room: 200, gap: GAP })).toEqual({
      widths: [98, 98],
      hidden: [],
    });
    expect(fitSqueezedTabs({ natural: [100, 140], room: 2 * (GAP + TAB_FLOOR), gap: GAP })).toEqual(
      { widths: [TAB_FLOOR, TAB_FLOOR], hidden: [] },
    );
  });

  test("then the last ones move into All tabs, whole; with no room, all of them", () => {
    const natural = Array.from({ length: 13 }, () => 120);
    const room = 5 * (GAP + TAB_FLOOR) + 10;
    const { widths, hidden } = fitSqueezedTabs({ natural, room, gap: GAP });
    expect(hidden).toEqual([5, 6, 7, 8, 9, 10, 11, 12]);
    expect(widths.slice(0, 5).every((width) => width === TAB_FLOOR + 2)).toBe(true);
    expect(fitSqueezedTabs({ natural, room: -40, gap: GAP }).hidden).toHaveLength(13);
  });
});

describe("fitBar: a maximized pane's own tabs, then its squeezed ones in what they leave", () => {
  // One own tab, whole at 190, and three squeezed tabs that fit just above the floor: 1px each to spare, 3px in all.
  const own: FitTab[] = [{ natural: 190, front: true }];
  const squeezed = [120, 120, 120];
  const room = 190 + 3 * (GAP + TAB_FLOOR) + 3;
  const bar = (overflowShown: boolean, holdOverflow = false) =>
    fitBar({ tabs: own, squeezed, room, gap: GAP, reserve: RESERVE, overflowShown, holdOverflow });

  test("the squeezed tabs fit just above the floor: no All tabs, the own tab whole", () => {
    expect(bar(false)).toEqual({
      overflow: false,
      own: { overflow: false, widths: [null], hidden: [] },
      squeezed: { widths: [TAB_FLOOR + 1, TAB_FLOOR + 1, TAB_FLOOR + 1], hidden: [] },
    });
  });

  test("once All tabs shows, it stays until the squeezed tabs fit with the spare", () => {
    expect(3).toBeLessThan(TAB_FIT_HYSTERESIS);
    const shown = bar(true);
    expect(shown.overflow).toBe(true);
    // All tabs' room comes off the bar: the own tab stays whole, the squeezed tabs go into the list.
    expect(shown.own).toEqual({ overflow: false, widths: [null], hidden: [] });
    expect(shown.squeezed.hidden).toEqual([0, 1, 2]);
  });

  test("the guard's hold keeps All tabs for the squeezed tabs too, even with one own tab", () => {
    expect(bar(false, true).overflow).toBe(true);
  });

  test("own tabs that don't fit send every squeezed tab into All tabs, never the reverse", () => {
    const many: FitTab[] = Array.from({ length: 6 }, () => ({ natural: 190 }));
    const result = fitBar({
      tabs: many,
      squeezed,
      room: 400,
      gap: GAP,
      reserve: RESERVE,
      overflowShown: false,
    });
    expect(result.overflow).toBe(true);
    expect(result.squeezed.hidden).toEqual([0, 1, 2]);
    expect(result.own).toEqual(
      fitTabs({ tabs: many, room: 400, gap: GAP, reserve: RESERVE, overflowShown: false }),
    );
  });

  test("with nothing squeezed it is fitTabs", () => {
    for (const overflowShown of [false, true]) {
      const input: FitTabsInput = {
        tabs: own,
        room: 100,
        gap: GAP,
        reserve: RESERVE,
        overflowShown,
      };
      expect(fitBar({ ...input, squeezed: [] }).own).toEqual(fitTabs(input));
    }
  });
});

describe("tabCap", () => {
  test("is 200px, 120px title-only, for every tab, in front or not", () => {
    expect(tabCap({})).toBe(200);
    expect(tabCap({ titleOnly: true })).toBe(120);
  });
});

describe("createFitGuard", () => {
  test("holds after more than 6 changes within a second, and lets go after a quiet second", () => {
    const guard = createFitGuard();
    const holds = [0, 10, 20, 30, 40, 50, 60].map((t) => guard.change(t));
    expect(holds).toEqual([false, false, false, false, false, false, true]);
    expect(guard.tripped).toBe(true);
    expect(guard.change(70)).toBe(true);
    expect(guard.tripped).toBe(false);
    expect(guard.change(2000)).toBe(false);
  });

  test("holds only while the window of the changes lasts", () => {
    const guard = createFitGuard(2, 1000);
    expect(guard.holding(0)).toBe(false);
    [0, 10, 20].forEach((t) => guard.change(t));
    expect(guard.holding(500)).toBe(true);
    expect(guard.holding(1001)).toBe(false);
  });
});
