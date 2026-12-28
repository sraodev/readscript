# How the parts fit together

```text
apps/web ── npm run build ──────► out/      ──► Cloudflare Pages ──► browser
        └── npm run build:mac ──► out-mac/  ──┐
                                              ├─► ReadScript.app
apps/mac ── helper/build.sh ───► ReadScriptHelper ──┘
```

## One codebase, two builds

`apps/web` holds both sets of screens. Files named `*.mac.tsx` belong to the Mac app, and the rest belong to the website.

`next.config.ts` picks one set. With `READSCRIPT_TARGET=mac` it builds only the Mac screens, into `out-mac/`. Both builds are static files.

They share the parts that decide how a script reads, such as line breaking in `src/hooks/useSmartLines.ts` and file import in `src/lib/document-importer.ts`.

## The Mac app

| Part | What it does |
|---|---|
| `src/main.js` | Windows, menus, global shortcuts and messages from the screens |
| `src/layout.js` | Where the Island and full screen go on each display |
| `src/renderer-files.js` | Finds the built screens, and refuses paths outside them |
| `src/preload.js` | The only functions a screen can call. Typed in `apps/web/src/lib/mac/bridge.ts` |
| `src/helper.js` | Starts the Swift helper and reads its messages |
| `src/ai-apps.js` | Answers the helper when an AI app asks for something |
| `helper/main.swift` | Measures the notch and listens to the microphone |
| `helper/McpServer.swift` | Speaks the Model Context Protocol with AI apps |

The helper prints one JSON object per line. It stops when its input closes, so it cannot outlive the app.

## Following your voice

1. The helper sends the words macOS has recognised.
2. `apps/web/src/lib/mac/follow.ts` compares the last few words with the script and works out how far you are.
3. The screen moves to that word. If you refuse the microphone, the script scrolls by time.

## AI apps

```text
Claude, Codex ── stdio, MCP ──► ReadScriptHelper mcp ── scripts.sock ──► main.js ──► script window
```

1. The AI app starts the helper inside `ReadScript.app`. The app itself cannot run as a command line program, because its Electron build turns that off.
2. The helper answers the protocol and passes tool calls to the app through a socket file in the app's data folder. If the app is closed, it opens it in the background.
3. `apps/web/src/lib/mac/script-tools.ts` does the work in the script window, which is where the scripts are kept.

The tools are described in `McpServer.swift` and carried out in `script-tools.ts`, so a new one needs both.

## Things to keep in step

- The PDF worker must be the same version as `pdfjs-dist`. `scripts/copy-pdf-worker.mjs` copies it before each build.
- The Mac installers must be called `ReadScript.dmg` and `ReadScript-Intel.dmg`. The website links to those names.
