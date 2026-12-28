export interface ImportResult {
  title: string;
  content: string;
}

export async function importDocument(file: File): Promise<ImportResult> {
  const ext = file.name.split(".").pop()?.toLowerCase();
  const title = file.name.replace(/\.[^.]+$/, "");

  switch (ext) {
    case "pdf":
      return { title, content: await importPdf(file) };
    case "docx":
      return { title, content: await importDocx(file) };
    case "txt":
    case "md":
    case "rtf":
      return { title, content: await importText(file) };
    default:
      throw new Error(`Unsupported format: .${ext}`);
  }
}

async function importPdf(file: File): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    pages.push(text);
  }

  return pages.join("\n\n");
}

async function importDocx(file: File): Promise<string> {
  const mammoth = await import("mammoth");
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

async function importText(file: File): Promise<string> {
  return file.text();
}

/**
 * Convert rich HTML (from Google Docs, Notion, etc.) to clean plain text.
 * Preserves paragraph breaks, headings (as # markdown), and list items.
 */
export function htmlToCleanText(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");

  // Remove script, style, and invisible elements
  doc.querySelectorAll("script, style, meta, link").forEach((el) => el.remove());

  const lines: string[] = [];

  function walk(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.replace(/\s+/g, " ") ?? "";
      if (text.trim()) lines.push(text.trim());
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as Element;
    const tag = el.tagName.toLowerCase();

    // Headings → prefix with #
    if (/^h[1-6]$/.test(tag)) {
      const level = parseInt(tag[1]);
      const text = (el.textContent ?? "").trim();
      if (text) lines.push(`${"#".repeat(level)} ${text}`);
      return;
    }

    // List items → prefix with •
    if (tag === "li") {
      const text = (el.textContent ?? "").trim();
      if (text) lines.push(`• ${text}`);
      return;
    }

    // Block-level elements → ensure line break
    const blockTags = new Set(["p", "div", "section", "article", "blockquote", "tr", "br"]);
    if (blockTags.has(tag)) {
      if (tag === "br") {
        lines.push("");
        return;
      }
      const childLines: string[] = [];
      el.childNodes.forEach((child) => {
        const before = lines.length;
        walk(child);
        childLines.push(...lines.splice(before));
      });
      const joined = childLines.join(" ").trim();
      if (joined) lines.push(joined);
      return;
    }

    // Inline elements → recurse
    el.childNodes.forEach((child) => walk(child));
  }

  walk(doc.body);

  return lines
    .map((l) => l.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Import from a Google Docs shared URL.
 * Converts the share link to an export URL and fetches plain text.
 */
export async function importGoogleDoc(url: string): Promise<ImportResult> {
  // Extract the document ID from various Google Docs URL formats
  const match = url.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
  if (!match) throw new Error("Invalid Google Docs URL");

  const docId = match[1];
  const exportUrl = `https://docs.google.com/document/d/${docId}/export?format=txt`;

  const response = await fetch(exportUrl);
  if (!response.ok) {
    throw new Error(
      "Could not fetch document. Make sure the document is shared publicly (Anyone with the link → Viewer)."
    );
  }

  const text = await response.text();

  // Try to extract a title from the first non-empty line
  const firstLine = text.split("\n").find((l) => l.trim())?.trim() ?? "Google Doc";

  return { title: firstLine.slice(0, 60), content: text.trim() };
}
