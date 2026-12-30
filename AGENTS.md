<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Imports

Import `defineConfig` from `vite-plus` in `vite.config.ts`. Import test APIs (`describe`, `it`/`test`, `expect`, `vi`, hooks) from `vite-plus/test`, not from `vitest` or `@jest/globals`. A single `vite-plus` install provides them; `vp test` resolves its bundled Vitest 5 even if `vitest` is not in `package.json`, so run `tsc` and `vp lint` to catch leftover `vitest` imports that npm hoisting masks.

- Keep test configuration in the `test` block of `vite.config.ts` and remove `vitest.config.*` — Vitest loads `vitest.config.*` before `vite.config.ts` and ignores `test` settings in `vite.config.ts` while it exists.
- Custom matchers (`expect.extend`): declare methods directly on `interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>` inside `declare module 'vite-plus/test'` with `import 'vite-plus/test'`. Keeping `declare module 'vitest'` requires a direct `vitest` dependency pinned to Vite+'s exact bundled version. Return `R` for synchronous matchers and `Promise<void>` for asynchronous matchers. Avoid legacy `Assertion<T>` declarations that return the received type, `unknown` or `any`. Keep generic defaults identical or `tsc` reports `TS2428`.
- Register jest-dom matchers with `import '@testing-library/jest-dom/vitest'` in a file listed in `test.setupFiles` or in each test file that uses them. The root entry targets Jest. For type checking, include the TypeScript setup file in `tsconfig.json` or add `@testing-library/jest-dom/vitest` to `compilerOptions.types`. The `types` entry loads declarations only. With jest-dom `<8` or `TS2428`/`TS2320` in `node_modules` `.d.ts` files, set `skipLibCheck: true` and verify matcher types in `.ts` files with `@ts-expect-error` probes. For global test types without a direct `vitest` dependency, use `"vite-plus/test/globals"` in `tsconfig.json` `types` instead of `"vitest/globals"`.
- Migrating from Jest? Follow `node_modules/vite-plus/docs/guide/migrate-jest.md`: `vp migrate` does not convert Jest tests or config. Move `jest.config.*` into `test` in `vite.config.ts` (merge `setupFiles` + `setupFilesAfterEnv` into `test.setupFiles`), convert `jest.*` to `vi` from `vite-plus/test`, rewrite `moduleNameMapper` aliases/extension regexes (anchor with `^.*` and absolute paths), remove `'jest'` from `tsconfig` `types`, and uninstall `jest`, `ts-jest`/`babel-jest`, `@types/jest`, and `jest-environment-*`.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

The block above is Vite+'s own and it rewrites it, so this repository's rules go below it. Here `vp check` formats and lints only; the type check is tsrs: `vp run -r typecheck:tsrs` ([Local Checks](#local-checks-only-what-you-changed)). `apps/doc` is an exception to its Imports section: its tests run Vitest directly with `apps/doc/vitest.config.ts`, so keep that file and their `vitest` imports.

# pnpm

The workspace pins pnpm 12 (`packageManager` in the root `package.json`); `vp install`, pnpm 11 or later, and corepack run that version (pnpm 10 can't switch to it: pnpm 12's binary comes through an install script). After an install, pnpm lists dependencies whose agent skills await approval: don't run `pnpm approve` for them, since it links the skill into `.claude/skills` for every agent working here. `pnpm pack` is what turns raft-ui's `workspace:^` dependency on ricons into a version range, and `scripts/check-pack.mjs` fails CI and the release when it doesn't.

# Local Checks: Only What You Changed

Most of us work on shared hosts with a memory limit per job, and a whole check can go past it and be killed. On 2026-11-04 a root `vp check` went past a 3 GiB limit, and later the same day a second `vp check` of `packages/ui` did too, run again with nothing changed since the first.

- Lint and format only the files you changed, by passing them to `vp check`, from the package they are in: `cd packages/ui && pnpm exec vp check --fix src/components/table/table.tsx src/components/table/table.md` (the pre-commit hook does the same with the staged files).
- Run the type check on its own, once, with tsrs: `cd packages/ui && pnpm run typecheck:tsrs` (every TS type check uses tsrs; `vp check` formats and lints, its type check is off). It is the heavy part; don't fold it into a check of the files.
- Don't run a check again when nothing has changed since it last passed. Run it again after a change.
- Run only the tests that cover your change, and one heavy job at a time per host, parent and sub-agents together.
- The full check of the repo is CI's: the PR's `check` job runs it on every push. A package or file passing is not "all checks pass": say what you checked, and let CI's `check` be the evidence for the rest.
- A host's memory limit isn't a reason to skip a check you need. Follow the host's rules to run it another way (the files above, a type check on its own) or within a budget it allows, and say in the PR what ran.

# Browser Tests Run by Hand

Open a browser, take screenshots and run browser tests whenever a check needs real layout; it needs no one's permission.

CI does **not** run browser tests. It runs `vp run -r test` in Node, and every `*.browser.test.tsx` starts with `const it = test.skipIf(typeof window === "undefined")`, so in CI each one is skipped and reports nothing. They are the only tests that see real layout (optical alignment, wrapping, grid columns, line heights), so a green CI says nothing about them. When you change a component, run the browser tests that cover it yourself, and say in the PR which ones you ran:

```sh
cd packages/ui
pnpm exec vp test --run --browser.enabled --browser.headless src/components/<component>
```

A browser run takes only `*.browser.test.{ts,tsx}` files (`packages/ui/vite.config.ts`), so a whole component folder can be named: its Node and jsdom tests stay with CI's Node run.

- Install the browser once with the Playwright this repo pins, not a global one: `node node_modules/.pnpm/playwright-core@*/node_modules/playwright-core/cli.js install chromium`.
- Headed mode needs a display; use `--browser.headless` on a machine without one.
- A new browser test must start with the same `skipIf` guard, or CI fails on `document is not defined`.
- A new browser test must fail on the code it guards against: revert the fix, see it fail, restore it. Since CI never runs it, that is the only proof it measures anything.
- Files share a browser page, one after another. A test that reads an element "at rest" before hovering it moves the pointer away first (`await userEvent.unhover(document.body)`): an earlier file can leave it resting over the same spot.

A test file that emulates touch (CDP `Emulation.setTouchEmulationEnabled`) runs in a browser of its own, after the other files. Headless Chromium gets its mouse from Playwright's launch flags, and once a page has turned touch emulation on and off again it reports `hover: none` and no pointer for every file it runs after that: on 2026-11-05 the activity tests followed by `list-cell.content` failed all 14 of its tests, and a full run failed 218. `packages/ui/vite.config.ts` finds these files by that call and makes each its own instance (`chromium touch <n>`), so there is no list to keep, and no file order can matter. Emulate touch only through that call, so the file is found.

# Raft Design System

raft-ui implements the Raft Design System, and `design/` is the system itself: start at `design/README.md`, then read the foundation or pattern page and the component doc (`packages/ui/src/components/<component>/<component>.md`) for what you touch before changing how anything looks.

- `design/` is the source. A change that alters how something looks updates the rule it follows, and the reason next to it, in the same PR. Add a record in `design/decisions/` only for a major, cross-cutting choice whose alternatives need writing down, or to override one of the records kept there (mark that one `superseded`). See `design/authoring/README.md`.
- When raft-ui and the DS disagree, one of them is wrong: fix the code or the rule, never leave them apart.
- A change to how a shared component looks, or an icon swapped in many places, shows before and after screenshots of every place it appears in its PR, not only the one being designed. A sidebar section's controls changed size on 2026-10-18 and their sort icon on 2026-10-30, and neither PR showed the sidebar, so nobody saw either until the design lead found them in the app.
- Writing or moving docs follows `design/authoring/README.md`: where each page lives, the templates and the writing guide. Run `pnpm check:docs` before opening a PR.

# Component Architecture Ownership

The component system has two runtime layers with a one-way dependency:

```text
packages/ui
  -> apps/doc/src/modules/<component>

apps/doc/src/routes
  -> apps/doc/src/modules/<component>
```

- `packages/ui` owns business-agnostic primitives, reusable headless behavior, component recipes, tokens, and public UI contracts.
- `apps/doc/src/modules/<component>` owns everything non-route for a component: the canonical executable compositions (`compositions/*.composition.tsx`, or a flat `<component>.composition.tsx` for a single example), constants, and fixtures. This is the canonical executable usage layer; an interactive demo is a composition with local state.
- `apps/doc/src/routes` owns routing only. Every component page is one route, `routes/_site/components/$slug.tsx`, rendered from the component's doc (`packages/ui/src/components/<x>/<x>.md`), whose `example` blocks name the module's compositions, and from its API, generated into `apps/doc/src/data/api` by `apps/doc/scripts/build-api.mjs` (see `apps/doc/AGENTS.md`). `routes/iframe/example.tsx` renders one composition alone, for an example's phone view. Routes must not maintain another Current implementation.
- `apps/doc/src/components` owns shared documentation chrome (DocPage, Sidebar, code blocks, preview panels, ...) reused across modules.
- Dependencies must not point upward. `packages/ui` never imports `apps/doc`.

## State Boundary

- Generic interaction state belongs to the behavior owner or Base UI primitive: open state, focus, selection, keyboard navigation, collection state, and controlled/uncontrolled value.
- Product and workflow state belongs to the consuming composition (or the app): upload lifecycle, notification policy, saved/followed state, task workflow, permissions, and entity-specific actions.
- When product state changes visible structure, `packages/ui` exposes the relevant parts and styles; the consumer chooses which parts to render.
- Do not interpret this as a ban on all state in the component library.

## Structural API Boundary

- Avoid public `kind`, `state`, or `emphasis` props when they select materially different visible structures.
- Prefer explicit semantic components and compound parts such as `MessageReferenceTask`, `MessageReferenceLoading`, or `MessageAttachmentPendingIndicator`.
- This restriction applies to reusable UI APIs, not to discriminated unions in app or example domain data.
- Visible content belongs in `children` or explicit parts. Product copy, policy text, business icons, and permissions do not belong in `packages/ui`.

# Component Delivery SOP

Use this sequence when adding or migrating a component:

1. Inventory real source callsites and classify the candidate as a UI primitive, reusable behavior component, or docs composition. Do not infer the boundary from a demo fixture alone.
2. Implement the business-agnostic API in `packages/ui`: Base UI owns headless behavior, `tv()` recipes own reusable styling, and children/parts expose visible structure. Export unstable work through `wip.ts` while refining.
3. Add canonical executable examples under `apps/doc/src/modules/<component>/compositions` (one example per file, `<name>.composition.tsx`; keep it flat as `<component>.composition.tsx` when there is a single example). Cover the normal structure, meaningful visual states, disabled/error/loading behavior, and relevant overlays.
4. Write or update the component's doc, `packages/ui/src/components/<x>/<x>.md` (`design/authoring/`), and embed the compositions with `example` blocks; the docs site renders it with no route of its own. Regenerate the API with `node apps/doc/scripts/build-api.mjs` when exports or props change. Then check the page against the Displayed Code invariants in `apps/doc/AGENTS.md`: real API in every example, strip markers balanced with nothing dangling, code matching its canvas.
5. Audit both layers for business leakage, duplicated implementations, local component-style repairs, fake ARIA widgets, and enabled-but-inert controls.
6. Run `vp check --fix`, `git diff --check`, and React Doctor for the changed React packages. For cross-layer architecture changes, repeat an independent strict review until no P1/P2 findings remain.

For a component with browser tests, run them by hand before the PR ([Browser Tests Run by Hand](#browser-tests-run-by-hand)).

## Migration Invariants

Hold these whenever you move, collapse, or restyle existing component structure:

- **DOM and className parity.** A structure-preserving refactor must render the same DOM and classes as before. Diff the output against the pre-change callsite (for example the existing composition) and treat any structural delta as a regression.
- **Push generic boilerplate down as additive sugar.** When a wrapper carries no business content, move it into the `packages/ui` atom instead of leaving it in a composition. Keep the new prop or part additive: it activates only when passed, and the existing granular path stays byte-for-byte unchanged so current callsites keep working.
- **Slots must earn their existence.** Before keeping a slot or part, confirm the rendered DOM shows a real structural or visual difference (a border, spacing, or reflow). If it collapses into a neighbor with no such difference, delete it and merge. Verify against actual output, not the intended design.
- **Inventory every callsite before changing or removing an API.** Grep all consumers across `packages/ui`, `modules`, and the component docs first. Backward-compatibility scope is the full callsite set, not the one component you started from.

# Styling Conventions

## tailwind-variants

Components are styled with `tailwind-variants` (`tv()`), with `@base-ui/react` as the unstyled component primitive layer.

When a class string gets long, split it into an array (`tv()` accepts arrays for `base` and each variant value). Group by concern, one logical group per array entry:

- Keep a property and its state/responsive variants together in the same entry (e.g. `bg-blue-600 hover:bg-blue-700`).
- Separate unrelated concerns into their own entries (layout, shape/typography, color, interaction).
- No comments — the grouping itself conveys intent.

```ts
const button = tv({
  base: [
    "inline-flex items-center justify-center",
    "rounded-md text-sm font-medium",
    "transition-colors disabled:opacity-50",
  ],
  variants: {
    variant: {
      primary: ["bg-blue-600 hover:bg-blue-700", "text-white"],
    },
  },
});
```

## Color tokens

Token values and their light/dark values live in `packages/ui/src/tokens.json` (DTCG format), the single source. `packages/ui/src/foundation.css` is generated from it: edit tokens.json, then run `vp run @botiverse/raft-ui#build:tokens` (a test fails when the two disagree). `styles.css` imports the foundation and defines the Tailwind mappings. The docs render the tokens at `/tokens/colors`.

- All colors are authored in oklch. Never use hex/rgb/hsl or Tailwind default palette classes (`gray-*`, `neutral-*`, ...).
- Reach for semantic tokens first: `layer-*` (surfaces), `line-*` (borders), `foreground-*` (text), state families, and the ink overlay ramp (`ink-2`...`ink-40`, step = alpha %) for neutral washes, hairlines, and hover/pressed fills on transparent surfaces.
- Interaction colors on solid fills come from the hover/active pairs (`bg-brand-hover`, `bg-danger-active`, ...), derived as base + ink via `color-mix` in the token layer. Opting a new family in means adding the full hover/active pair.
- One-off precision values (tuned tints, glass surfaces, terminal blacks) are allowed as inline `oklch()` literals — do not invent a token for a single consumer. Tokenize when a value repeats across components (rule of three).
- Opaque values and alpha washes composite differently on non-white backgrounds — never swap one for the other during refactors without checking the actual backdrop.
- Never write `shadow-[var(--x),...]` (tailwind-merge misclassifies var-first shadows as shadow-color and conflict resolution breaks). Use named `@theme inline` shadow utilities (e.g. `shadow-field-hover`) or keep the shadow literal inline.
- Renders must stay pixel-identical when re-expressing styles via tokens.
