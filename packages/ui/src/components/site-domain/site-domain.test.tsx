/** @vitest-environment jsdom */
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { SiteDomain } from "./site-domain";

afterEach(cleanup);

const LONG = "accounts.google.com.sign-in.account-recovery.evil-example.net";

const domain = () => document.querySelector('[data-slot="site-domain"]') as HTMLElement;

// jsdom has no layout, so this pins what makes a browser cut the start: one
// right-to-left truncating box around the domain, the domain itself left to right.
test("cuts a long domain at its start: a right-to-left truncating box around a left-to-right domain", () => {
  render(<SiteDomain host={LONG} />);
  const root = domain();
  expect(root.tagName).toBe("SPAN");
  expect(root.className).toContain("truncate");
  expect(root.className).toContain("[direction:rtl]");
  expect(root.className).toContain("text-left");
  expect(root.className).toContain("min-w-0");
  const bdi = root.querySelector("bdi");
  expect(bdi?.getAttribute("dir")).toBe("ltr");
  expect(bdi?.textContent).toBe(LONG);
  expect(root.textContent).toBe(LONG);
});

test("draws the host as given, punycode and port included, and nothing else", () => {
  render(<SiteDomain host="xn--bcher-kva.example:8443" />);
  expect(domain().textContent).toBe("xn--bcher-kva.example:8443");
  expect(domain().children).toHaveLength(1);
});

test("merges the caller's type and color with its own classes", () => {
  render(<SiteDomain host="example.com" className="text-callout font-bold text-foreground" />);
  const { className } = domain();
  for (const name of [
    "truncate",
    "[direction:rtl]",
    "text-left",
    "text-callout",
    "font-bold",
    "text-foreground",
  ]) {
    expect(className.split(" ")).toContain(name);
  }
});

test("passes other attributes through to its box", () => {
  render(
    <SiteDomain host="example.com" title="https://example.com/a/b" data-testid="head-domain" />,
  );
  expect(domain().getAttribute("title")).toBe("https://example.com/a/b");
  expect(domain().getAttribute("data-testid")).toBe("head-domain");
});
