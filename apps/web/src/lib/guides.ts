import { readFileSync } from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { SITE, SOURCE_CODE } from "./site.ts";

// The website shows the same guides people read on GitHub, so the two cannot disagree.
const GUIDES = "docs/user";

export interface Guide {
  id: string;
  title: string;
  html: string;
  sections: { id: string; text: string }[];
}

/** Turns one file from docs/user into a part of a page. Runs while the site is built, never in the browser. */
export function readGuide(id: string): Guide {
  const guide: Guide = { id, title: "", html: "", sections: [] };

  const marked = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens, this.parser.textRenderer);
        // The page prints the title itself, above the guide.
        if (depth === 1) {
          guide.title = text;
          return "";
        }
        const sectionId = `${id}-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
        guide.sections.push({ id: sectionId, text });
        return `<h${depth + 1} id="${sectionId}">${text}</h${depth + 1}>\n`;
      },
      link({ href, tokens }) {
        // Paths between files only work on GitHub. Links to the site itself should stay on the copy being read.
        const url = new URL(href, `${SOURCE_CODE}/blob/main/${GUIDES}/`);
        const otherGuide = href.match(/^\.\/([\w-]+)\.md$/)?.[1];
        const onThisSite = url.origin === SITE.origin ? url.pathname + url.hash : undefined;
        const target = otherGuide ? `/help#${otherGuide}` : (onThisSite ?? url.href);
        return `<a href="${target}">${this.parser.parseInline(tokens)}</a>`;
      },
    },
  });

  const markdown = readFileSync(path.join(process.cwd(), "../..", GUIDES, `${id}.md`), "utf8");
  guide.html = marked.parse(markdown, { async: false });
  return guide;
}
