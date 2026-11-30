import sanitizeHtml from "sanitize-html";

const allowedTags = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "blockquote",
  "h2",
  "h3",
  "div",
];

export function sanitizeSubmissionHtml(body: string) {
  return sanitizeHtml(body, {
    allowedTags,
    allowedAttributes: {},
    disallowedTagsMode: "discard",
  });
}

export function submissionHtmlToText(body: string) {
  const withLineBreaks = body
    .replace(/<\s*br\b[^>]*>/gi, "\n")
    .replace(/<\/(?:p|div|li|blockquote|h[1-6])\s*>/gi, "\n");
  return sanitizeHtml(withLineBreaks, {
    allowedTags: [],
    allowedAttributes: {},
    textFilter: (text) => text.replace(/\u00a0/g, " "),
  })
    .replace(/&nbsp;/gi, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
