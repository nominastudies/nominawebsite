"use client";

import { useState, type ReactNode, type RefObject } from "react";
import type { Dictionary } from "@/i18n/dictionaries";

type Props = {
  editorRef: RefObject<HTMLDivElement | null>;
  labels: Dictionary["portal"];
  onFormat: (command: string, value?: string) => void;
};

function AlignIcon({ alignment }: { alignment: "left" | "center" | "right" | "justify" }) {
  const lines = {
    left: [[3, 5, 17], [3, 9, 13], [3, 13, 17], [3, 17, 13]],
    center: [[5, 5, 15], [7, 9, 13], [5, 13, 15], [7, 17, 13]],
    right: [[3, 5, 17], [7, 9, 17], [3, 13, 17], [7, 17, 17]],
    justify: [[3, 5, 17], [3, 9, 17], [3, 13, 17], [3, 17, 17]],
  }[alignment];

  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      {lines.map(([x1, y, x2]) => (
        <line key={y} x1={x1} y1={y} x2={x2} y2={y} />
      ))}
    </svg>
  );
}

export function RichTextToolbar({ editorRef, labels, onFormat }: Props) {
  const [linkError, setLinkError] = useState("");

  function button(label: string, content: ReactNode, command: string, value?: string) {
    return (
      <button
        type="button"
        aria-label={label}
        title={label}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          setLinkError("");
          onFormat(command, value);
        }}
      >
        {content}
      </button>
    );
  }

  function insertLink() {
    const selection = window.getSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    if (!editorRef.current || !range || range.collapsed || !editorRef.current.contains(range.commonAncestorContainer)) {
      setLinkError(labels.selectTextForLink);
      return;
    }

    const enteredUrl = window.prompt(labels.linkPrompt, "https://");
    if (enteredUrl === null) return;
    const trimmedUrl = enteredUrl.trim();

    try {
      const candidateUrl = /^[a-z][a-z\d+.-]*:/i.test(trimmedUrl)
        ? trimmedUrl
        : trimmedUrl.startsWith("/") || trimmedUrl.startsWith("#")
          ? new URL(trimmedUrl, window.location.origin).href
          : `https://${trimmedUrl}`;
      const url = new URL(candidateUrl);
      if (!["http:", "https:", "mailto:"].includes(url.protocol)) throw new Error("Unsupported link protocol");
      setLinkError("");
      onFormat("createLink", url.href);
    } catch {
      setLinkError(labels.invalidLink);
    }
  }

  return (
    <>
      <div className="portal-editor__toolbar" role="toolbar" aria-label={labels.editorToolbar}>
        {button(labels.undo, "↶", "undo")}
        {button(labels.redo, "↷", "redo")}
        <span className="portal-editor__separator" aria-hidden="true" />
        {button(labels.bold, <strong>B</strong>, "bold")}
        {button(labels.italic, <em>I</em>, "italic")}
        {button(labels.underline, <u>U</u>, "underline")}
        {button(labels.strikeThrough, <s>S</s>, "strikeThrough")}
        {button(labels.superscript, <span>x<sup>2</sup></span>, "superscript")}
        {button(labels.subscript, <span>x<sub>2</sub></span>, "subscript")}
        <span className="portal-editor__separator" aria-hidden="true" />
        {button(labels.heading2, "H2", "formatBlock", "<h2>")}
        {button(labels.heading3, "H3", "formatBlock", "<h3>")}
        {button(labels.paragraph, "¶", "formatBlock", "<p>")}
        {button(labels.quote, "“ ”", "formatBlock", "<blockquote>")}
        <span className="portal-editor__separator" aria-hidden="true" />
        {button(labels.bulletList, "•", "insertUnorderedList")}
        {button(labels.numberedList, "1.", "insertOrderedList")}
        {button(labels.horizontalRule, "—", "insertHorizontalRule")}
        <span className="portal-editor__separator" aria-hidden="true" />
        {button(labels.alignLeft, <AlignIcon alignment="left" />, "justifyLeft")}
        {button(labels.alignCenter, <AlignIcon alignment="center" />, "justifyCenter")}
        {button(labels.alignRight, <AlignIcon alignment="right" />, "justifyRight")}
        {button(labels.alignJustify, <AlignIcon alignment="justify" />, "justifyFull")}
        <span className="portal-editor__separator" aria-hidden="true" />
        <button
          type="button"
          aria-label={labels.insertLink}
          title={labels.insertLink}
          onMouseDown={(event) => event.preventDefault()}
          onClick={insertLink}
        >
          {labels.insertLink}
        </button>
        {button(labels.removeLink, "×", "unlink")}
        {button(labels.clearFormatting, "Tx", "removeFormat")}
      </div>
      {linkError ? <p className="portal-editor__error" role="alert">{linkError}</p> : null}
    </>
  );
}
