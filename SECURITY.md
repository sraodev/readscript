# Security

Only the latest version of each app gets fixes.

## Report a problem

Do not post the details of a security problem in a public issue. Use **Security → Report a vulnerability** on GitHub. If you do not see it, open an issue that only asks for a private channel.

## What the apps can reach

**Web app**

- It is a set of static files. There is no server that holds your scripts.
- Scripts are saved in the browser's local storage, unencrypted. Anyone who can use that browser profile can read them.
- Files are read in the browser. A Google Docs link is fetched from Google.

**Mac app**

- Its screens run sandboxed, without access to Node.js, and cannot open other pages or windows.
- A content security policy lets the screens reach Google Docs only.
- A separate Swift helper listens for **Follow my voice**. The screens may use the camera and microphone only while a script is up and **Record video** is on.
- AI apps can reach the scripts only after you turn on **Let AI apps use my scripts**. They start the Swift helper, which talks to the app through a socket file that only your user account can open. This does not use the network.
- AI apps can list, read, write and start scripts. They cannot delete them.
- **Remote control from a phone** is off until you turn it on. After its code has been shown in Settings, the app answers on port 7368 to devices on the same local network that have the code. The code is new each time the app opens. The remote can start, pause and steer the script. It cannot read, change or list scripts, and it cannot turn the camera on. If **Follow my voice** is on, a start from the phone turns the microphone on, as **Start** on the Mac does. The sound is not saved and never goes to the phone.
- Speech is recognised on the Mac when it supports the language. Otherwise macOS sends the audio to Apple.

## Known limits

- The Mac app is not signed with an Apple Developer certificate or notarized. macOS cannot tell you who made it. Download it only from the links in the README.
- For the same reason the app turns off macOS library validation, which Electron needs without a certificate.
- The content security policy allows inline scripts, because the exported screens start from them.
- The phone remote uses plain HTTP. Someone who can read the traffic on your Wi-Fi could copy the code and use the remote until ReadScript closes. Keep it off on networks you do not trust.
- **Hide the Island from screen sharing** asks macOS to leave the window out. An app can capture the screen in a way that ignores this. Do not rely on it for secrets.
- The Mac app does not update itself.
