import AppKit

/// Lets AI apps work with the scripts. An AI app starts `ReadScriptHelper mcp` and speaks the
/// Model Context Protocol with it, one JSON message per line.
/// Current apps follow https://modelcontextprotocol.io/specification/2026-07-28, which has no opening
/// handshake. Older ones start with `initialize`, and both are answered.
///
/// The scripts stay with the ReadScript app. It answers over a socket, and is opened when a tool first needs it.
struct McpServer {
    private static let version = "2026-07-28"
    private static let versionsWithHandshake = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]
    private static let meta = "io.modelcontextprotocol/"
    private static let instructions = """
        ReadScript is a teleprompter. These tools list, read, write and open the scripts saved on this Mac.
        """

    let socketPath: String

    func run() {
        // The app may quit while a request is on its way to it.
        signal(SIGPIPE, SIG_IGN)
        while let line = readLine() {
            if line.isEmpty { continue }
            guard let message = (try? JSONSerialization.jsonObject(with: Data(line.utf8))) as? [String: Any] else {
                emit(failure(NSNull(), -32700, "This is not a JSON-RPC message"))
                continue
            }
            // A message without an id is a notification, and none of them needs an answer.
            guard let id = message["id"], let method = message["method"] as? String else { continue }
            emit(answer(id, method, message["params"] as? [String: Any] ?? [:]))
        }
    }

    private func answer(_ id: Any, _ method: String, _ params: [String: Any]) -> [String: Any] {
        let asked = (params["_meta"] as? [String: Any])?["\(Self.meta)protocolVersion"] as? String
        if let asked, asked != Self.version {
            let supported = [Self.version] + Self.versionsWithHandshake
            return failure(id, -32022, "Unsupported protocol version", ["supported": supported, "requested": asked])
        }

        var result: [String: Any]
        switch method {
        case "server/discover":
            result = [
                "supportedVersions": [Self.version],
                "capabilities": ["tools": [String: Any]()],
                "instructions": Self.instructions,
            ]
        case "initialize":
            let wanted = params["protocolVersion"] as? String ?? ""
            return success(id, [
                "protocolVersion": Self.versionsWithHandshake.contains(wanted) ? wanted : Self.versionsWithHandshake[0],
                "capabilities": ["tools": [String: Any]()],
                "serverInfo": serverInfo,
                "instructions": Self.instructions,
            ])
        case "ping":
            return success(id, [:])
        case "tools/list":
            result = ["tools": Self.tools]
        case "tools/call":
            let name = params["name"] as? String ?? ""
            guard Self.tools.contains(where: { $0["name"] as? String == name }) else {
                return failure(id, -32602, "Unknown tool: \(name)")
            }
            let reply = askApp(["tool": name, "input": params["arguments"] ?? [String: Any]()])
            // Problems go back as the tool's result, so the AI can read them and tell the person.
            result = [
                "content": [["type": "text", "text": reply["text"] ?? reply["error"] ?? "ReadScript gave no answer."]],
                "isError": reply["text"] == nil,
            ]
        default:
            return failure(id, -32601, "Unknown method: \(method)")
        }

        if asked != nil {
            result["resultType"] = "complete"
            result["_meta"] = ["\(Self.meta)serverInfo": serverInfo]
            if method != "tools/call" {
                result["ttlMs"] = 3_600_000
                result["cacheScope"] = "public"
            }
        }
        return success(id, result)
    }

    private func success(_ id: Any, _ result: [String: Any]) -> [String: Any] {
        ["jsonrpc": "2.0", "id": id, "result": result]
    }

    private func failure(_ id: Any, _ code: Int, _ message: String, _ data: [String: Any]? = nil) -> [String: Any] {
        var error: [String: Any] = ["code": code, "message": message]
        if let data { error["data"] = data }
        return ["jsonrpc": "2.0", "id": id, "error": error]
    }

    private var serverInfo: [String: Any] {
        let version = Self.app.flatMap { Bundle(url: $0)?.infoDictionary?["CFBundleShortVersionString"] as? String }
        return ["name": "readscript", "title": "ReadScript", "version": version ?? "development"]
    }

    // MARK: - The app

    /// ReadScript.app, when this helper is inside it. Not so while developing.
    private static let app: URL? = {
        let contents = Bundle.main.executableURL?.resolvingSymlinksInPath().deletingLastPathComponent().deletingLastPathComponent()
        guard let app = contents?.deletingLastPathComponent(), app.pathExtension == "app" else { return nil }
        return app
    }()

    /// Sends one request to the app. The reply has either `text` or `error`.
    private func askApp(_ request: [String: Any]) -> [String: String] {
        guard let connection = connect() ?? openAppAndConnect() else {
            return ["error": "ReadScript could not be reached. Open the ReadScript app and try again."]
        }
        defer { close(connection) }
        guard var data = try? JSONSerialization.data(withJSONObject: request) else { return [:] }
        data.append(0x0A)
        let sent = data.withUnsafeBytes { bytes -> Bool in
            var offset = 0
            while offset < bytes.count {
                let count = write(connection, bytes.baseAddress! + offset, bytes.count - offset)
                if count <= 0 { return false }
                offset += count
            }
            return true
        }
        guard sent else { return [:] }

        var reply = Data()
        var buffer = [UInt8](repeating: 0, count: 65_536)
        while reply.last != 0x0A {
            let count = read(connection, &buffer, buffer.count)
            if count <= 0 { return [:] }
            reply.append(contentsOf: buffer[0..<count])
        }
        return (try? JSONSerialization.jsonObject(with: reply)) as? [String: String] ?? [:]
    }

    private func connect() -> Int32? {
        var address = sockaddr_un()
        address.sun_family = sa_family_t(AF_UNIX)
        let path = Array(socketPath.utf8)
        guard path.count < MemoryLayout.size(ofValue: address.sun_path) else { return nil }
        withUnsafeMutableBytes(of: &address.sun_path) { $0.copyBytes(from: path) }

        let connection = socket(AF_UNIX, SOCK_STREAM, 0)
        guard connection >= 0 else { return nil }
        var limit = timeval(tv_sec: 30, tv_usec: 0)
        setsockopt(connection, SOL_SOCKET, SO_RCVTIMEO, &limit, socklen_t(MemoryLayout<timeval>.size))
        let result = withUnsafePointer(to: &address) {
            $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
                Darwin.connect(connection, $0, socklen_t(MemoryLayout<sockaddr_un>.size))
            }
        }
        if result == 0 { return connection }
        close(connection)
        return nil
    }

    /// Opens ReadScript behind the other apps and without its window, then waits for it to answer.
    private func openAppAndConnect() -> Int32? {
        guard let app = Self.app else { return nil }
        let configuration = NSWorkspace.OpenConfiguration()
        configuration.activates = false
        configuration.arguments = ["--background"]
        NSWorkspace.shared.openApplication(at: app, configuration: configuration)
        for _ in 0..<75 {
            usleep(200_000)
            if let connection = connect() { return connection }
        }
        return nil
    }

    // MARK: - Tools

    private static let id = ["type": "string", "description": "The script's id, from list_scripts"]

    private static let tools: [[String: Any]] = [
        tool(
            "list_scripts", "List scripts",
            "Lists the scripts saved in ReadScript, with the id, title, folder, number of words and last change of each.",
            hints: ["readOnlyHint": true]
        ),
        tool(
            "read_script", "Read a script",
            "Gives the full text of one script, and the version that update_script needs.",
            ["id": id], required: ["id"], hints: ["readOnlyHint": true]
        ),
        tool(
            "create_script", "Create a script",
            """
            Saves a new script in ReadScript. Write it the way it should be spoken, in short sentences. \
            A line that starts with # is a heading, and headings are the sections the reader can jump between.
            """,
            [
                "title": ["type": "string"],
                "content": ["type": "string", "description": "The words to read aloud, as plain text"],
                "folder": ["type": "string", "description": "Optional. A folder from list_scripts, or a new one"],
            ],
            required: ["title", "content"], hints: ["destructiveHint": false]
        ),
        tool(
            "update_script", "Update a script",
            "Replaces the title, the whole text or the folder of a script. Call read_script first and pass on its version, so newer changes are not lost.",
            [
                "id": id,
                "version": ["type": "integer", "description": "The version from read_script"],
                "title": ["type": "string"],
                "content": ["type": "string", "description": "The complete new text"],
                "folder": ["type": "string", "description": "The folder to move it to. Empty takes it out of its folder"],
            ],
            required: ["id", "version"], hints: ["destructiveHint": true]
        ),
        tool(
            "start_script", "Start a script",
            "Puts a script on the screen of this Mac and starts it, so the person can read it aloud. Only use it when they ask for it.",
            ["id": id], required: ["id"], hints: ["destructiveHint": false]
        ),
    ]

    private static func tool(
        _ name: String, _ title: String, _ description: String,
        _ properties: [String: Any] = [:], required: [String] = [], hints: [String: Bool]
    ) -> [String: Any] {
        [
            "name": name,
            "title": title,
            "description": description,
            "inputSchema": [
                "type": "object", "properties": properties, "required": required, "additionalProperties": false,
            ] as [String: Any],
            // Nothing here reaches beyond this Mac.
            "annotations": hints.merging(["openWorldHint": false]) { given, _ in given },
        ]
    }
}
