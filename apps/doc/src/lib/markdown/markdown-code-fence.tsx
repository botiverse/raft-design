import type { Components } from "react-markdown";
import { Children, isValidElement } from "react";
import type { ReactNode } from "react";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockBody,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@botiverse/raft-ui";
import { CodeCopyAction } from "#/lib/code-block/code-copy-action.tsx";
import { CodeWrapToggle, MessageCodeBlock } from "#/lib/code-block/code-wrap-toggle.tsx";
import { ShikiHighlightedCode } from "#/lib/code-block/shiki-highlighted-code.tsx";

function extractCodeText(children: ReactNode): string {
  let text = "";

  Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      text += child;
      return;
    }

    if (isValidElement<{ children?: ReactNode }>(child)) {
      text += extractCodeText(child.props.children);
    }
  });

  return text.replace(/\n$/, "");
}

/** Reads `language-*` off the `code` element a fenced block wraps. */
function extractCodeLanguage(children: ReactNode): string | null {
  let language: string | null = null;

  Children.forEach(children, (child) => {
    if (language || !isValidElement<{ className?: string; children?: ReactNode }>(child)) return;
    language =
      child.props.className?.match(/(?:^|\s)language-([^\s]+)/)?.[1] ??
      extractCodeLanguage(child.props.children);
  });

  return language;
}

/** A fenced block. In a message it has the wrap toggle, and wraps as people last chose. */
function CodeFence({ children, message }: { children: ReactNode; message: boolean }) {
  const code = extractCodeText(children);
  const language = extractCodeLanguage(children);
  const Block = message ? MessageCodeBlock : CodeBlock;

  return (
    <Block>
      <CodeBlockHeader>
        {language ? <CodeBlockTitle>{language}</CodeBlockTitle> : null}
        <CodeBlockActions>
          {message ? <CodeWrapToggle /> : null}
          <CodeCopyAction code={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockBody>
        <ShikiHighlightedCode code={code} language={language} />
      </CodeBlockBody>
    </Block>
  );
}

/**
 * Renders a fenced block in a message as a highlighted code panel whose long lines scroll
 * sideways, with the toggle that wraps them before Copy; the choice is remembered on the device
 * for every message's code (code-block.md, "Behavior"). Mapped to `pre` rather than `code`, so
 * the whole fence is available in one place and blocks without a language work the same way.
 */
export const MarkdownCodeFence: Components["pre"] = ({ children }) => (
  <CodeFence message>{children}</CodeFence>
);

/**
 * A fenced block on a docs page: the page column is wide and the code is read as code, so long
 * lines scroll sideways, with no wrap toggle.
 */
export const DocCodeFence: Components["pre"] = ({ children }) => (
  <CodeFence message={false}>{children}</CodeFence>
);
