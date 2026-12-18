import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "tailwindcss";
import { expect, test } from "vite-plus/test";

// The short head (design/foundations/spacing.md#heights): every header takes
// header-height-short in a window held sideways: the phone layout (below
// 768px) in landscape, and a landscape window under 600px tall. Held upright,
// a window keeps the full head however short it is.

const sourceDirectory = dirname(fileURLToPath(import.meta.url));
const styles = readFileSync(join(sourceDirectory, "styles.css"), "utf8");
const source = (path: string) => readFileSync(join(sourceDirectory, "components", path), "utf8");

async function build(candidates: string[]) {
  const compiler = await compile(`${styles}\n@tailwind utilities;`, {
    loadStylesheet: async (id) => {
      const path =
        id === "@botiverse/ricons/styles.css"
          ? join(sourceDirectory, "../../icons/src/styles.css")
          : join(sourceDirectory, id);
      return { content: readFileSync(path, "utf8"), path, base: dirname(path) };
    },
  });
  return compiler.build(candidates);
}

test("short-head: is a window held sideways, never one held upright", async () => {
  const css = await build(["short-head:h-(--header-height-short)"]);
  expect(css).toMatch(
    /@media \(orientation: landscape\) and \(max-height: 600px\), \(orientation: landscape\) and \(width < 48rem\) \{\s*\.short-head\\:h-\\\(--header-height-short\\\) \{\s*height: var\(--header-height-short\);/,
  );
});

test("every header reads short-head:, not the window's 600px alone", () => {
  const heads = ["panel/panel.recipe.ts", "sidebar/sidebar.recipe.ts", "tab-bar/tab-bar.recipe.ts"];
  for (const path of heads) {
    const head = source(path);
    expect(head).toContain("short-head:h-(--header-height-short)");
    expect(head).not.toContain("[@media(max-height:600px)]:h-(--header-height-short)");
  }
  expect(source("app-shell/app-shell.tsx")).toContain(
    "short-head:[--shell-header-height:var(--header-height-short)]",
  );
  // The rail is the desktop layout's only, so its width keeps the window's 600px.
  expect(source("app-rail/app-rail.recipe.ts")).toContain(
    "[@media(max-height:600px)]:w-(--rail-width-short)",
  );
});
