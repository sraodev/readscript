# Development

| Folder | What it holds |
| --- | --- |
| [`apps/web`](../../apps/web) | The website, the web app and the Mac app's screens. Next.js and TypeScript |
| [`apps/mac`](../../apps/mac) | The Mac app. Electron, with a small Swift helper for the notch and your voice |

## Web

You need Node.js 22.18 or later. Any computer will do.

```bash
cd apps/web
npm ci
npm run dev
```

Open http://localhost:3000. The web app is at `/app`.

Before you open a pull request, run the same checks that GitHub runs:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Mac

You need a Mac with Apple silicon and the Xcode Command Line Tools. Run `npm ci` in `apps/web` first, because the Mac app shows screens from there.

```bash
cd apps/mac
npm ci
npm run renderer
npm run helper
npm start
```

To test it and build the installer:

```bash
npm test
npm run dist
```

This writes `dist/ReadScript.dmg` for Apple silicon and `dist/ReadScript-Intel.dmg` for Intel Macs.
