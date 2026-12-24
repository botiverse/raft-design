import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { expect, test } from "vite-plus/test";

// A page that never drags still has a tooltip. Tooltip once took its
// long-press timing from touch-drag.ts: the build inlined the numbers but kept
// the bare import, so an app that splits its code by who imports what put
// @dnd-kit/core in the chunk every page loads first. So only the parts that
// drag may reach it. This reads src/, where the import can be seen by name.

/** The parts that drag, or are made of one that does. */
const DRAGS = ["composer", "drag", "pane-drop-overlay", "tab", "tab-bar", "tabs", "task-dnd"];

const src = resolve(import.meta.dirname, "..");
const VALUE_IMPORT = /^\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm;

function moduleFile(from: string, specifier: string) {
  const base = resolve(dirname(from), specifier);
  return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find(
    (path) => /\.tsx?$/.test(path) && existsSync(path) && statSync(path).isFile(),
  );
}

/** The chain of imports from `entry` to @dnd-kit, or null when there is none. */
function pathToDndKit(entry: string) {
  const importedBy = new Map<string, string | null>([[entry, null]]);
  for (const file of importedBy.keys()) {
    const code = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
    for (const [, specifier = ""] of code.matchAll(VALUE_IMPORT)) {
      if (specifier.startsWith("@dnd-kit/")) {
        const chain = [specifier];
        for (let at: string | null = file; at; at = importedBy.get(at) ?? null)
          chain.unshift(relative(src, at));
        return chain.join(" > ");
      }
      const next = specifier.startsWith(".") ? moduleFile(file, specifier) : undefined;
      if (next && !importedBy.has(next)) importedBy.set(next, file);
    }
  }
  return null;
}

test("only the parts that drag load dnd-kit", () => {
  const reached = globSync("components/*/index.ts", { cwd: src }).flatMap((entry) => {
    const chain = pathToDndKit(join(src, entry));
    return chain ? [{ part: basename(dirname(entry)), chain }] : [];
  });
  expect(reached.filter(({ part }) => !DRAGS.includes(part)).map(({ chain }) => chain)).toEqual([]);
  // The walk itself works: it finds every part that does drag.
  expect(reached.map(({ part }) => part).sort()).toEqual(DRAGS);
});
