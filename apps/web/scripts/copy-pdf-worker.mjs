// PDF import only works when the worker is the same version as pdfjs-dist, so it is copied before every build.
import { copyFileSync, mkdirSync } from "node:fs";

const from = new URL("../node_modules/pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url);
const folder = new URL("../public/", import.meta.url);
mkdirSync(folder, { recursive: true });
copyFileSync(from, new URL("pdf.worker.min.mjs", folder));
