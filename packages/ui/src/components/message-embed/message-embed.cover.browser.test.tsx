import "./message-embed.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { messageCard } from "./message-embed.recipe";
import {
  MessageEmbed,
  MessageEmbedContent,
  MessageEmbedCover,
  MessageEmbedHeader,
} from "./message-embed";

// #proj-raft-ui:#348 (sindresorhus, 2026-12-03): pressing an Artifact card
// darkened its title row and its footer, never its cover. The card's hover
// and press tier is its background, under its content, and an opaque cover
// hid it. An interactive card now lays the same tier over each
// MessageEmbedCover, in the same state; a badge laid on the cover stays above
// it, and a card that opens nothing lays none (message-embed.md#behavior,
// states.md#hover-and-press). Pixels only: the tier is a ::before's
// background, and jsdom paints nothing.

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

// A mid gray, so the tier shows both ways: ink darkens it in light mode,
// paper lifts it in dark mode.
const GRAY = "oklch(0.6 0 0)";
const COVER =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="10"><rect width="16" height="10" fill="${GRAY}"/></svg>`,
  );

function Card({ mode, interactive }: { mode: "light" | "dark"; interactive: boolean }) {
  const { title } = messageCard();
  return (
    <ThemeProvider mode={mode}>
      <div className="p-8">
        <MessageEmbed size="item" interactive={interactive} className="relative" data-testid="card">
          <MessageEmbedContent>
            <MessageEmbedCover data-testid="cover">
              <img src={COVER} alt="" data-testid="cover-image" className="block h-24 w-full" />
              <span
                data-testid="badge"
                className="absolute top-2 right-2 block size-6 bg-layer-card"
              />
            </MessageEmbedCover>
          </MessageEmbedContent>
          <MessageEmbedHeader>
            <p className={title()}>
              <a
                href="#plan"
                className="no-underline after:absolute after:inset-0 after:rounded-container"
                onClick={(event) => event.preventDefault()}
              >
                Launch plan
              </a>
            </p>
          </MessageEmbedHeader>
        </MessageEmbed>
        {/* What the cover should look like: its gray under exactly the tier's token. */}
        <div className="mt-4 flex gap-2">
          <div
            data-testid="ref-subtle"
            className="size-6 overlay-subtle"
            style={{ backgroundColor: GRAY }}
          />
          <div
            data-testid="ref-medium"
            className="size-6 overlay-medium"
            style={{ backgroundColor: GRAY }}
          />
        </div>
      </div>
    </ThemeProvider>
  );
}

type Rgb = [number, number, number];

/** The pixel at the centre of an element, from a real screenshot of it. */
async function centre(testId: string): Promise<Rgb> {
  const { page } = await import("vite-plus/test/browser/context");
  const base64 = await page.screenshot({ element: screen.getByTestId(testId), save: false });
  const blob = await (await fetch(`data:image/png;base64,${base64}`)).blob();
  const bitmap = await createImageBitmap(blob);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no 2d context");
  context.drawImage(bitmap, 0, 0);
  const x = Math.floor(bitmap.width / 2);
  const y = Math.floor(bitmap.height / 2);
  const [r, g, b] = context.getImageData(x, y, 1, 1).data;
  return [r, g, b];
}

/** Waits out Tailwind's on-demand rules and two frames. */
const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 150));
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
};

async function mouse(type: "mouseMoved" | "mousePressed" | "mouseReleased", x: number, y: number) {
  const { cdp } = await import("vite-plus/test/browser/context");
  await cdp().send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
}

/** The cover's centre, rest, hovered and pressed; the badge's, rest and pressed. */
async function states() {
  await screen.getByTestId<HTMLImageElement>("cover-image").decode();
  const rect = screen.getByTestId("cover").getBoundingClientRect();
  const at = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  // Off the card: an earlier file can leave the pointer over the same spot.
  await mouse("mouseMoved", 1, 1);
  await settle();
  const rest = await centre("cover");
  const badgeRest = await centre("badge");
  await mouse("mouseMoved", at.x, at.y);
  await settle();
  const hover = await centre("cover");
  await mouse("mousePressed", at.x, at.y);
  await settle();
  const pressed = await centre("cover");
  const badgePressed = await centre("badge");
  // Released where it was pressed: moved off while held, the link would be
  // dragged. The click is the link's, which doesn't navigate (Card).
  await mouse("mouseReleased", at.x, at.y);
  await mouse("mouseMoved", 1, 1);
  return { rest, hover, pressed, badgeRest, badgePressed };
}

const near = (actual: Rgb, expected: Rgb) =>
  actual.every((channel, i) => Math.abs(channel - expected[i]!) <= 1);

for (const mode of ["light", "dark"] as const) {
  it(`${mode}: an interactive card lays its hover and press tier over the cover`, async () => {
    render(<Card mode={mode} interactive />);
    await settle();
    const subtle = await centre("ref-subtle");
    const medium = await centre("ref-medium");
    const { rest, hover, pressed, badgeRest, badgePressed } = await states();

    // The same tier as the rest of the card: the cover's gray under the
    // subtle token on hover and the medium token on press.
    expect(near(hover, subtle), `hover ${hover.join()}, expected ${subtle.join()}`).toBe(true);
    expect(near(pressed, medium), `pressed ${pressed.join()}, expected ${medium.join()}`).toBe(
      true,
    );
    // Ink darkens in light mode; paper lifts in dark mode.
    if (mode === "light") {
      expect(hover[0]).toBeLessThan(rest[0]);
      expect(pressed[0]).toBeLessThan(hover[0]);
    } else {
      expect(hover[0]).toBeGreaterThan(rest[0]);
      expect(pressed[0]).toBeGreaterThan(hover[0]);
    }
    // A badge laid on the cover keeps its ink.
    expect(badgePressed).toEqual(badgeRest);
  });

  it(`${mode}: a card that opens nothing lays no tier over its cover`, async () => {
    render(<Card mode={mode} interactive={false} />);
    const { rest, hover, pressed } = await states();
    expect(hover).toEqual(rest);
    expect(pressed).toEqual(rest);
  });
}

it("a cover between two rows leaves the click to the title link that covers the card", async () => {
  const { title } = messageCard();
  render(
    <ThemeProvider>
      <MessageEmbed size="item" interactive className="relative">
        <MessageEmbedHeader>
          <p className={title()}>
            <a
              href="#plan"
              data-testid="title"
              className="no-underline after:absolute after:inset-0 after:rounded-container"
            >
              Launch plan
            </a>
          </p>
        </MessageEmbedHeader>
        <MessageEmbedCover data-testid="cover">
          <img src={COVER} alt="" className="block h-24 w-full" />
        </MessageEmbedCover>
        <MessageEmbedHeader>Updated 2 hours ago</MessageEmbedHeader>
      </MessageEmbed>
    </ThemeProvider>,
  );
  await settle();
  // Positioned and after the link, the cover paints over the link's ::after:
  // only if it takes no pointer does a click on the picture open the card.
  const rect = screen.getByTestId("cover").getBoundingClientRect();
  const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  expect(hit).toBe(screen.getByTestId("title"));
});
