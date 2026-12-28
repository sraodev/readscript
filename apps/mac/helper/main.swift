import AppKit
import AVFoundation
import CoreImage
import Speech

// The Electron app starts this tool and reads one JSON object per line from its output.
//   ReadScriptHelper screens            the camera notch of each display
//   ReadScriptHelper permissions        asks to use the microphone and speech recognition, if not asked before
//   ReadScriptHelper listen             the words heard on the microphone, until stdin closes
//   ReadScriptHelper qr                 a QR code of the text on stdin, as a PNG
// AI apps start it too:
//   ReadScriptHelper mcp [socket]       see McpServer.swift

func emit(_ object: [String: Any]) {
    guard let data = try? JSONSerialization.data(withJSONObject: object, options: .withoutEscapingSlashes),
          let line = String(data: data, encoding: .utf8) else { return }
    print(line)
    fflush(stdout)
}

func printScreens() {
    let screens = NSScreen.screens.map { screen -> [String: Any] in
        let number = screen.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? NSNumber
        var entry: [String: Any] = ["id": number?.intValue ?? 0]
        if screen.safeAreaInsets.top > 0,
           let left = screen.auxiliaryTopLeftArea, let right = screen.auxiliaryTopRightArea {
            entry["notch"] = [
                "width": screen.frame.width - left.width - right.width,
                "height": screen.safeAreaInsets.top,
            ]
        }
        return entry
    }
    emit(["type": "screens", "screens": screens])
}

func printQrCode(_ text: Data) {
    guard let filter = CIFilter(name: "CIQRCodeGenerator") else { exit(1) }
    filter.setValue(text, forKey: "inputMessage")
    guard let code = filter.outputImage?.transformed(by: CGAffineTransform(scaleX: 12, y: 12)),
          let picture = CIContext().createCGImage(code, from: code.extent),
          let png = NSBitmapImageRep(cgImage: picture).representation(using: .png, properties: [:]) else { exit(1) }
    emit(["type": "qr", "png": png.base64EncodedString()])
}

final class Listener {
    private let engine = AVAudioEngine()
    private let recognizer: SFSpeechRecognizer
    private let lock = NSLock()
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var task: SFSpeechRecognitionTask?
    private var requestStarted = Date()
    private var quickFailures = 0

    /// Listens in the language this Mac is set to. Nil when that language cannot be recognised now.
    init?() {
        guard let available = SFSpeechRecognizer(), available.isAvailable else { return nil }
        recognizer = available
    }

    func start() throws {
        let input = engine.inputNode
        input.installTap(onBus: 0, bufferSize: 1024, format: input.outputFormat(forBus: 0)) { [weak self] buffer, _ in
            guard let self else { return }
            self.lock.lock()
            self.request?.append(buffer)
            self.lock.unlock()
        }
        engine.prepare()
        try engine.start()
        beginRequest()
        emit(["type": "ready"])
    }

    private func beginRequest() {
        let next = SFSpeechAudioBufferRecognitionRequest()
        next.shouldReportPartialResults = true
        // On-device recognition has no one-minute limit and keeps the script on this Mac.
        if recognizer.supportsOnDeviceRecognition { next.requiresOnDeviceRecognition = true }
        lock.lock()
        request = next
        lock.unlock()
        requestStarted = Date()
        task = recognizer.recognitionTask(with: next) { [weak self] result, error in
            if let result { emit(["type": "heard", "text": result.bestTranscription.formattedString]) }
            guard error != nil || result?.isFinal == true else { return }
            DispatchQueue.main.async { self?.requestEnded(failed: error != nil && result == nil) }
        }
    }

    // A request ends after each pause in speech, so a new one starts straight away.
    // Requests that fail at once, several times in a row, mean recognition is not working.
    private func requestEnded(failed: Bool) {
        if failed && Date().timeIntervalSince(requestStarted) < 1 {
            quickFailures += 1
        } else {
            quickFailures = 0
        }
        if quickFailures >= 5 {
            emit(["type": "error", "reason": "unavailable"])
            exit(1)
        }
        beginRequest()
    }
}

func askPermission(_ done: @escaping (String?) -> Void) {
    AVCaptureDevice.requestAccess(for: .audio) { microphone in
        guard microphone else { return done("microphone") }
        SFSpeechRecognizer.requestAuthorization { status in
            done(status == .authorized ? nil : "speech")
        }
    }
}

let arguments = Array(CommandLine.arguments.dropFirst())
var listener: Listener?

switch arguments.first {
case "screens":
    printScreens()
case "permissions":
    askPermission { denied in
        emit(["type": "permissions", "denied": denied ?? NSNull()])
        exit(0)
    }
    RunLoop.main.run()
case "listen":
    // The app closes stdin to stop listening; it also closes if the app quits.
    Thread.detachNewThread {
        while readLine() != nil {}
        exit(0)
    }
    askPermission { denied in
        DispatchQueue.main.async {
            if let denied {
                emit(["type": "error", "reason": denied])
                exit(2)
            }
            guard let created = Listener() else {
                emit(["type": "error", "reason": "unavailable"])
                exit(1)
            }
            listener = created
            do {
                try created.start()
            } catch {
                emit(["type": "error", "reason": "microphone"])
                exit(1)
            }
        }
    }
    RunLoop.main.run()
case "qr":
    printQrCode(FileHandle.standardInput.readDataToEndOfFile())
case "mcp":
    // Where Electron keeps the app's data. Tests give their own place.
    let data = FileManager.default.homeDirectoryForCurrentUser.appending(path: "Library/Application Support/ReadScript")
    McpServer(socketPath: arguments.dropFirst().first ?? data.appending(path: "scripts.sock").path).run()
default:
    FileHandle.standardError.write(Data("usage: ReadScriptHelper screens | permissions | listen | qr | mcp\n".utf8))
    exit(64)
}
