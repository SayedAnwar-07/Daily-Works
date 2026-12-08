import sanitizeHtml from "sanitize-html";
import { convert } from "html-to-text";

export const MAX_NOTE_CHARACTERS = 1500;
export const MAX_NOTE_IMAGES = 5;

const allowedTags = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "span",
  "ul",
  "ol",
  "li",
  "blockquote",
  "h2",
  "h3",
  "img",
];

const allowedCloudinaryImage = (value, clerkUserId) => {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:") return false;

    if (url.hostname !== "res.cloudinary.com") {
      return false;
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

    if (!cloudName || !clerkUserId) return false;

    const prefix = `/${cloudName}/image/upload/`;

    if (!url.pathname.startsWith(prefix)) {
      return false;
    }

    // This implementation only accepts direct uploaded
    // versioned URLs within the current user's folder.
    const remainder = url.pathname.slice(prefix.length);

    const expectedFolder = `daily-life-track/notes/${clerkUserId}/`;

    const validPath = /^v\d+\/(.+)$/.exec(remainder);

    if (!validPath) return false;

    if (!validPath[1].startsWith(expectedFolder)) {
      return false;
    }

    if (url.search || url.hash) return false;

    return true;
  } catch {
    return false;
  }
};

export const sanitizeNoteContent = (html, clerkUserId) => {
  return sanitizeHtml(html, {
    allowedTags,

    allowedAttributes: {
      span: ["style"],
      img: ["src", "alt"],
    },

    allowedStyles: {
      span: {
        color: [
          /^#[0-9a-fA-F]{3,8}$/,
          /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/,
        ],
      },
    },

    allowedSchemes: ["https"],

    transformTags: {
      img: (tagName, attrs) => {
        if (!allowedCloudinaryImage(attrs.src, clerkUserId)) {
          return {
            tagName: "span",
            text: "",
          };
        }

        return {
          tagName: "img",
          attribs: {
            src: attrs.src,
            alt: (attrs.alt || "").slice(0, 150),
          },
        };
      },
    },

    disallowedTagsMode: "discard",
  }).trim();
};

export const getNotePlainText = (html) => {
  return convert(html, {
    wordwrap: false,
    selectors: [
      {
        selector: "img",
        format: "skip",
      },
    ],
  }).trim();
};

export const countNoteCharacters = (html) => {
  return Array.from(getNotePlainText(html)).length;
};

export const countNoteImages = (html) => {
  return (html.match(/<img\b/gi) || []).length;
};

export const validateNoteContent = (html) => {
  const characters = countNoteCharacters(html);
  const images = countNoteImages(html);

  if (characters > MAX_NOTE_CHARACTERS) {
    return `Note cannot exceed ${MAX_NOTE_CHARACTERS} characters.`;
  }

  if (images > MAX_NOTE_IMAGES) {
    return `Maximum ${MAX_NOTE_IMAGES} images are allowed per note.`;
  }

  if (characters === 0 && images === 0) {
    return "Note content cannot be empty.";
  }

  return null;
};
