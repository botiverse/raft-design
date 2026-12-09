import "./composer-suggestion-list.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../../lib/theme/theme-provider";
import { Composer, ComposerInput } from "./composer";
import { ComposerAnchor, ComposerAnchorRemove } from "./composer-anchor";

const it = test.skipIf(typeof window === "undefined");

afterEach(cleanup);

// composer.md › A time or a passage the message is about: the anchor needs no
// padding of its own; it starts where the input's text starts and sits where
// the input's first line would, the composer's own inset placing both.
it("the anchor starts on the input's text, at the input's top inset", () => {
  render(
    <ThemeProvider>
      <div style={{ width: "420px" }}>
        <Composer data-testid="with-anchor">
          <ComposerAnchor data-testid="anchor">
            at 0:42.567
            <ComposerAnchorRemove aria-label="Comment without a time" />
          </ComposerAnchor>
          <ComposerInput aria-label="With anchor" defaultValue="Drifts here" />
        </Composer>
        <Composer data-testid="without-anchor">
          <ComposerInput aria-label="Without anchor" defaultValue="Drifts here" />
        </Composer>
      </div>
    </ThemeProvider>,
  );

  const anchor = screen.getByTestId("anchor").getBoundingClientRect();
  const input = screen.getByRole("textbox", { name: "With anchor" });
  const inputBox = input.getBoundingClientRect();
  const textLeft = inputBox.left + Number.parseFloat(getComputedStyle(input).paddingLeft);
  expect(Math.abs(anchor.left - textLeft)).toBeLessThan(0.5);

  const bare = screen.getByRole("textbox", { name: "Without anchor" }).getBoundingClientRect();
  const withAnchor = screen.getByTestId("with-anchor").getBoundingClientRect();
  const withoutAnchor = screen.getByTestId("without-anchor").getBoundingClientRect();
  expect(Math.abs(anchor.top - withAnchor.top - (bare.top - withoutAnchor.top))).toBeLessThan(0.5);
});
