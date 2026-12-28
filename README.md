# ReadScript

**A teleprompter for your browser and your Mac.**

Your script sits beside the camera and moves at your pace. On a Mac it follows your voice.

[![CI](https://github.com/sraodev/readscript/actions/workflows/ci.yml/badge.svg)](https://github.com/sraodev/readscript/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE.txt)

[Open the web app](https://readscript.pages.dev/app) · [Download for Mac](https://github.com/sraodev/readscript-mac/releases/latest/download/ReadScript.dmg) · [Contribute](CONTRIBUTING.md) · [Roadmap](ROADMAP.md)

![The ReadScript home page, with a script open in the Mac's camera notch](media/home.png)

## The apps

| App | Status | Runs on |
|---|---|---|
| Web | [Live](https://readscript.pages.dev/app) | A current browser. Checked in Chrome only so far |
| Mac | [0.1.0](https://github.com/sraodev/readscript-mac/releases) | Apple silicon, macOS 13 or later |
| Android | Planned, not started | |

The Mac app is not signed with an Apple certificate yet, so macOS blocks it the first time.
[How to open it](https://github.com/sraodev/readscript-mac#open-it-the-first-time).

![The script window of ReadScript for Mac](media/mac-app.png)

## What it does

| Feature | Web | Mac |
|---|:-:|:-:|
| Follows your voice, and waits when you stop | | ✓ |
| Opens from the camera notch as an Island, over other apps | | ✓ |
| Full screen | ✓ | ✓ |
| Scrolls at the speed you set | ✓ | ✓ |
| Breaks lines where you would pause | ✓ | ✓ |
| Opens PDF, Word, text and Markdown files, or a public Google Docs link | ✓ | ✓ |
| Mirrors the text for teleprompter glass | ✓ | ✓ |
| Counts you in | ✓ | ✓ |
| Jumps between sections | ✓ | |

## Your scripts stay with you

There is no account and no ReadScript server. Scripts are saved in your browser, or on your Mac.

- A Google Docs link is fetched straight from Google.
- Your Mac recognises your speech itself when it supports your language. Otherwise Apple's servers do.
- readscript.pages.dev counts visits with Google Analytics. The Mac app and copies you run yourself do not.

## Run it yourself

You need Node.js 22.18 or later.

```bash
git clone https://github.com/sraodev/readscript.git
cd readscript/apps/web
npm ci
npm run dev
```

Open http://localhost:3000. The web app is at `/app`.

The Mac app also needs an Apple silicon Mac with the Xcode Command Line Tools. Install the web app's packages first, as above, because the Mac app shows screens from `apps/web`.

```bash
cd ../mac
npm ci
npm run dist
```

This writes `dist/ReadScript.dmg`.

## Where things are

| Folder | What it holds |
|---|---|
| [`apps/web`](apps/web) | The website, the web app and the Mac app's screens. Next.js and TypeScript |
| [`apps/mac`](apps/mac) | The Mac app. Electron, with a small Swift helper for the notch and your voice |
| [`docs`](docs) | [How the parts fit together](docs/ARCHITECTURE.md) and [how to release](docs/RELEASING.md) |

## Help

Found a bug or have an idea? [Open an issue](https://github.com/sraodev/readscript/issues/new/choose). For a security problem, read [SECURITY.md](SECURITY.md) first.

[MIT license](LICENSE.txt)
