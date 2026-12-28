<p align="center">
  <a href="https://readscript.pages.dev">
    <img src="./apps/web/src/app/icon.svg" width="80" height="80" alt="ReadScript logo" />
  </a>
</p>

<h1 align="center">ReadScript</h1>

<p align="center">A teleprompter for your browser and your Mac.</p>

<p align="center">
  <a href="https://github.com/sraodev/readscript-mac/releases/latest/download/ReadScript.dmg"><strong>Download for Mac</strong></a> ·
  <a href="https://readscript.pages.dev/app">Web app</a> ·
  <a href="./docs/README.md">Docs</a> ·
  <a href="./ROADMAP.md">Roadmap</a>
</p>

<p align="center">
  <a href="https://readscript.pages.dev">
    <img src="./.github/readme/hero.webp" width="100%" alt="ReadScript for Mac: a script open in its window, and its first lines showing in the camera notch above" />
  </a>
</p>

ReadScript scrolls your script while you talk, so you can keep your eyes near the camera. On a Mac it opens out of the camera notch and follows your voice.

There is a web app that runs in your browser and a full app for the Mac. An Android app is planned, but nothing is built yet.

## What you get

- **It follows your voice.** On a Mac, the script moves as you speak and waits when you stop. In the browser it scrolls at the speed you set.
- **The Island.** On a Mac, the script opens from the camera notch and stays above your other apps.
- **Records you.** On a Mac, film yourself while you read. The video goes to your Movies folder.
- **Your phone is the remote.** Scan a code, then start, pause and steer the script on your Mac.
- **Claude and other agents.** The Mac app has a built-in MCP server. Ask Claude or Codex for a script and it is in your list. [Set it up](./docs/user/ai-apps.md).
- **Full screen and glass.** Fill the screen with the script, or mirror it for a teleprompter with glass.
- **Lines that break where you pause.** Long sentences become short lines that are easy to read aloud.
- **Your files.** Open PDF, Word, text and Markdown files, or a public Google Docs link.
- **No account.** Your scripts stay in your browser or on your Mac. See [what leaves your computer](./docs/user/privacy.md).

## Install

| Platform | How to get it | What it needs |
| --- | --- | --- |
| Mac | [Download ReadScript.dmg](https://github.com/sraodev/readscript-mac/releases/latest/download/ReadScript.dmg) | Apple silicon, macOS 13 or later. [Intel version](https://github.com/sraodev/readscript-mac/releases/latest/download/ReadScript-Intel.dmg), not tested on an Intel Mac yet |
| Web | [Open the web app](https://readscript.pages.dev/app) | A current browser. Checked in Chrome and in WebKit, the engine Safari uses. Not in Firefox yet |
| Android | Planned | |

macOS blocks the Mac app the first time, because it is not signed with an Apple certificate yet. To allow it, open System Settings, choose Privacy & Security, then Open Anyway. The [install guide](./docs/user/install.md) has every step.

### Run it from source

You need Node.js 22.18 or later.

```bash
git clone https://github.com/sraodev/readscript.git
cd readscript/apps/web
npm ci
npm run dev
```

Then open http://localhost:3000. To build the Mac app, follow the [development guide](./docs/operations/development.md).

## What's the catch?

ReadScript is free, with no account and no paid plan. It is also young, so know this before you rely on it:

- The Mac app does not update itself.
- The web app cannot follow your voice.
- The web app saves scripts in one browser. If you clear that browser's site data, they are gone. Export the ones you want to keep.

## Documentation

- [Install and open it the first time](./docs/user/install.md)
- [Use the Mac app](./docs/user/mac-app.md)
- [Use the web app](./docs/user/web-app.md)
- [Use it with Claude and other agents](./docs/user/ai-apps.md)
- [What leaves your computer](./docs/user/privacy.md)

[All docs](./docs/README.md) has the full list, including how the code fits together.

## Contributing

Small, tested fixes are the easiest to accept. For anything larger, open an issue first.

- Read [CONTRIBUTING.md](./CONTRIBUTING.md) before you open a pull request.
- [Report a bug or suggest a feature](https://github.com/sraodev/readscript/issues/new/choose).
- Report security problems the way [SECURITY.md](./SECURITY.md) describes.

## License

The source code is under the [MIT License](./LICENSE).

## Name and forks

The MIT License covers the code. It does not cover the ReadScript name or logo. If you publish a fork, give it its own name and icon, and say that it is not the official ReadScript.
