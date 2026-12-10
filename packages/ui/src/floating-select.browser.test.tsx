import "./floating-select.test.css";
import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider } from "./lib/theme/theme-provider";
import { toast, ToastProvider } from "./components/toast/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./components/tooltip/tooltip";
import { SelectionToolbar, SelectionToolbarCount } from "./components/selection-toolbar";

// Notices and bars that float aren't text to select
// (design/foundations/elevation.md#principles): a sweep of the page (⌘A, a
// drag to its end) takes in the page's text and leaves the toast, the tooltip
// and the selection toolbar out. The toast is mounted at the end of the page,
// so before this a selection running to the end painted it (#proj-raft-ui:#344).

const it = test.skipIf(typeof window === "undefined");

afterEach(() => {
  toast.dismiss();
  getSelection()?.removeAllRanges();
  cleanup();
});

it("leaves floating notices and bars out of a select-all", async () => {
  render(
    <ThemeProvider>
      <TooltipProvider>
        <p>Page text</p>
        <Tooltip open>
          <TooltipTrigger>Trigger</TooltipTrigger>
          <TooltipContent>Tooltip text</TooltipContent>
        </Tooltip>
        <SelectionToolbar>
          <SelectionToolbarCount>Toolbar count</SelectionToolbarCount>
        </SelectionToolbar>
      </TooltipProvider>
      <ToastProvider timeout={0} />
    </ThemeProvider>,
  );
  toast.success("Toast title", { description: "Toast description" });
  await screen.findByText("Toast description");
  await screen.findByText("Tooltip text");

  getSelection()!.selectAllChildren(document.body);
  const selected = getSelection()!.toString();
  expect(selected).toContain("Page text");
  for (const text of ["Toast title", "Toast description", "Tooltip text", "Toolbar count"]) {
    expect(selected, text).not.toContain(text);
  }
});
