import sanitizeHtml from "sanitize-html";

const allowedTags = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "sup",
  "sub",
  "a",
  "ul",
  "ol",
  "li",
  "blockquote",
  "h2",
  "h3",
  "div",
  "hr",
];

export function sanitizeSubmissionHtml(body: string) {
  return sanitizeHtml(body, {
    allowedTags,
    allowedAttributes: {
      a: ["href", "id"],
      ol: ["id"],
      li: ["id"],
      p: ["style"],
      div: ["style"],
      h2: ["style"],
      h3: ["style"],
      blockquote: ["style"],
    },
    transformTags: {
      a: (tagName, attributes) => {
        const { id, ...safeAttributes } = attributes;
        return {
          tagName,
          attribs: /^fn-ref-\d+$/.test(id ?? "") ? attributes : safeAttributes,
        };
      },
      ol: (tagName, attributes) => {
        const { id, ...safeAttributes } = attributes;
        return {
          tagName,
          attribs: id === "footnotes" ? attributes : safeAttributes,
        };
      },
      li: (tagName, attributes) => {
        const { id, ...safeAttributes } = attributes;
        return {
          tagName,
          attribs: /^fn-\d+$/.test(id ?? "") ? attributes : safeAttributes,
        };
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    allowedStyles: {
      "*": {
        "text-align": [/^(left|center|right|justify)$/],
      },
    },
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
