# Use it with Claude and other agents

ReadScript for Mac has a built-in [MCP](https://modelcontextprotocol.io) server. With it, Claude, Codex and other AI apps on your Mac can work with your scripts. Ask one to "write a two-minute welcome speech and put it in ReadScript", and the script is in your list.

It is part of the Mac app. The web app does not have it.

## Turn it on

1. Keep ReadScript in your Applications folder. The setup points to the app, so it stops working if you move it.
2. Press ⌘, for Settings and turn on **Let AI apps use my scripts**.
3. Copy the setup for your AI app.
   - **Claude Code** and **Codex**: paste it into Terminal and press Return.
   - **Other apps**, such as the Claude desktop app and Cursor: add it to the app's MCP settings file. In the Claude desktop app, open Settings, choose Developer, then Edit Config.
4. Restart the AI app if ReadScript does not show up.

ReadScript does not have to be open. The AI app opens it in the background when it needs a script.

## What it can do

| Tool | What it does |
| --- | --- |
| `list_scripts` | Lists your scripts and their folders |
| `read_script` | Reads one script |
| `create_script` | Saves a new script, in a folder if you ask for one. The one you are writing stays open |
| `update_script` | Changes a script. It is refused if you edited the script in the meantime |
| `start_script` | Puts a script on your screen, unless one is already up |

There is no tool that deletes a script.

## What leaves your Mac

The server runs on your Mac and does not listen on the network. But when an AI app reads a script, that text goes wherever the AI app sends its conversations. For Claude that is Anthropic, and for Codex it is OpenAI.

To stop it, turn the switch off. AI apps then get no scripts, even if they are still set up.
