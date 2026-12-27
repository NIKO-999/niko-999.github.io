import Foundation
import Capacitor
import UIKit
import Vision
import AVFoundation
import Speech
#if canImport(VisionKit)
import VisionKit
#endif
#if canImport(WidgetKit)
import WidgetKit
#endif

/// Two jobs. Write the little JSON the widgets read into the App Group and ask
/// them to redraw: the page decides what goes, and it sends today's figures,
/// already worded, and never a food's name. And read the text off a photo of
/// a nutrition label with the phone's own Vision framework, so the photo is
/// never sent anywhere: the page gets the lines back with where each sat, and
/// works out the figures itself. One plugin rather than two, because a
/// plugin is only registered when package.json lists it and the build checks
/// that this one is.
@objc(FuelWidgetsPlugin)
public class FuelWidgetsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FuelWidgetsPlugin"
    public let jsName = "FuelWidgets"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setSnapshot", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setIcon", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "caps", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tap", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readText", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scanLabel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scanBarcode", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hear", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hearStop", returnType: CAPPluginReturnPromise)
    ]

    /// The scanner on screen, held so its delegate lives as long as it does.
    private var scanHost: AnyObject?

    /// ONE SCREEN AT A TIME. A run of products (Scan my pantry) asks for the
    /// next camera while the last is still fading out, and iOS drops a screen
    /// put up during that, with nothing said and the page left waiting. So the
    /// next waits for the last to be gone, two seconds at the most. STILL UP
    /// AFTER THAT, IT IS IN USE, and the call is answered as cancelled: put up
    /// anyway, a second camera took the place of the first one's host, and
    /// Save and Cancel on the one you could see did nothing.
    private func whenClear(_ call: CAPPluginCall, _ tries: Int = 20, _ then: @escaping @MainActor () -> Void) {
        DispatchQueue.main.async {
            guard self.scanHost != nil || self.bridge?.viewController?.presentedViewController != nil else { then(); return }
            guard tries > 0 else { call.resolve(["cancelled": true]); return }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { self.whenClear(call, tries - 1, then) }
        }
    }

    /// One listen at a time: the engine feeding the microphone to the reader,
    /// the request it feeds, the task reading it, the call waiting on the
    /// last word, and the words so far.
    private var hearEngine: AVAudioEngine?
    private var hearRequest: SFSpeechAudioBufferRecognitionRequest?
    private var hearTask: SFSpeechRecognitionTask?
    private var hearCall: CAPPluginCall?
    private var hearText = ""
    private var hearTapped = false
    private var hearLevelAt: TimeInterval = 0

    private var groupId: String { "group." + (Bundle.main.bundleIdentifier ?? "") }

    /// Whether the build was signed with the App Group: asked of the system,
    /// since a build without it simply has no shared container to open.
    @objc func caps(_ call: CAPPluginCall) {
        let group = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: groupId) != nil
        call.resolve(["group": group])
    }

    /// A tap you feel, for the streak: a light one as each day ticks off, and
    /// the phone's own success as today lands. iOS plays nothing where the
    /// person has haptics off, so there is nothing to ask first.
    @objc func tap(_ call: CAPPluginCall) {
        let done = call.getString("k") == "done"
        DispatchQueue.main.async {
            if done { UINotificationFeedbackGenerator().notificationOccurred(.success) }
            else { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
            call.resolve()
        }
    }

    /// A JPEG as base64, already upright (the page draws it through a canvas).
    /// Lines come back top to bottom with their box in 0...1, y measured from
    /// the top, which is the way the page thinks about a picture.
    @objc func readText(_ call: CAPPluginCall) {
        guard let b64 = call.getString("image"),
              let data = Data(base64Encoded: b64, options: .ignoreUnknownCharacters),
              let image = UIImage(data: data),
              let cg = image.cgImage else { call.reject("no image"); return }
        DispatchQueue.global(qos: .userInitiated).async {
            call.resolve(["lines": FuelWidgetsPlugin.readLines(cg)])
        }
    }

    /// One pass of Vision over a picture held a given way up.
    static func recognise(_ cg: CGImage, _ ori: CGImagePropertyOrientation) -> [[String: Any]] {
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        // a label is figures and short words; correcting them to dictionary
        // words turns "Fat, total" into something else and "8.2g" into "8.29"
        request.usesLanguageCorrection = false
        request.recognitionLanguages = ["en-AU", "en-GB", "en-US"]
        // SMALL PRINT IS THE PANEL. Vision skips text under a share of the
        // picture's height, and on a squared-up panel of twenty-odd rows the
        // sub-rows and the energy line sit right at that edge. Reading
        // smaller costs a moment; missing the energy line costs the label
        request.minimumTextHeight = 0.012
        do { try VNImageRequestHandler(cgImage: cg, orientation: ori, options: [:]).perform([request]) } catch { return [] }
        let obs = request.results ?? []
        var lines: [[String: Any]] = []
        for o in obs {
            guard let top = o.topCandidates(1).first else { continue }
            let b = o.boundingBox
            lines.append(["t": top.string, "x": Double(b.minX), "y": Double(1 - b.maxY), "w": Double(b.width), "h": Double(b.height)])
        }
        lines.sort { (($0["y"] as? Double) ?? 0) < (($1["y"] as? Double) ?? 0) }
        return lines
    }

    /// How much of what was read looks like a panel: lines with a figure
    /// and a unit on it.
    static func panelScore(_ lines: [[String: Any]]) -> Int {
        let re = try? NSRegularExpression(pattern: "\\d\\s*(g|mg|kj|kcal|cal)\\b", options: [.caseInsensitive])
        return lines.reduce(0) { n, l in
            let t = (l["t"] as? String) ?? ""
            return n + ((re?.firstMatch(in: t, range: NSRange(t.startIndex..., in: t)) != nil) ? 1 : 0)
        }
    }

    /// A PANEL PRINTED SIDEWAYS IS STILL A PANEL. Plenty of packets run
    /// the nutrition table along the side, so a photo taken the way the box
    /// stands reads it on its edge, and Vision reads nothing on its edge.
    /// Upright first; only a poor read pays for the two quarter turns, and
    /// the way up that finds the most figures with units is the answer.
    static func readLines(_ cg: CGImage) -> [[String: Any]] {
        var best = recognise(cg, .up), score = panelScore(best)
        if score >= 5 { return best }
        for ori in [CGImagePropertyOrientation.right, .left] {
            let l = recognise(cg, ori), s2 = panelScore(l)
            if s2 > score { best = l; score = s2 }
        }
        return best
    }

    /// THE LABEL GETS THE DOCUMENT CAMERA. A photo of a packet is mostly
    /// packet: the panel is a small, tilted, curved part of it, and small
    /// print at an angle is what Vision misses. The system's document
    /// camera finds the panel's edges, squares it up and crops to it, and
    /// holds the shot until it is steady, so what is read is the panel at
    /// the full resolution of the camera. Answers { lines }, or
    /// { cancelled: true }, and rejects where the phone has no such camera,
    /// which sends the page back to a plain photo.
    @objc func scanLabel(_ call: CAPPluginCall) {
        #if canImport(VisionKit)
        whenClear(call) {
            guard VNDocumentCameraViewController.isSupported, let top = self.bridge?.viewController else { call.reject("unavailable"); return }
            let host = FuelLabelHost(call: call) { [weak self] in self?.scanHost = nil }
            self.scanHost = host
            top.present(host.vc, animated: true)
        }
        return
        #else
        call.reject("unavailable")
        #endif
    }

    /// THE PHONE'S OWN BARCODE SCANNER. The page's decoder reads frames out
    /// of a web view, so a code had to be square on and inside the box; the
    /// system's (VisionKit, iOS 16 on an A12 or later) reads it at an angle,
    /// up close or across a bench, the way other food trackers do. It answers
    /// { code } for a barcode or a number typed at the foot, { cancelled: true }
    /// for Back, { hand: true } for a code that will not scan and is typed in
    /// as a food instead (offered only when the page asks with hand), and
    /// rejects when the phone has
    /// no such scanner, which sends the page back to its own.
    @objc func scanBarcode(_ call: CAPPluginCall) {
        #if canImport(VisionKit)
        if #available(iOS 16.0, *) {
            AVCaptureDevice.requestAccess(for: .video) { granted in
                self.whenClear(call) {
                    guard granted else { call.resolve(["denied": true]); return }
                    guard DataScannerViewController.isSupported, DataScannerViewController.isAvailable,
                          let top = self.bridge?.viewController else { call.reject("unavailable"); return }
                    let host = FuelScanHost(call: call) { [weak self] in self?.scanHost = nil }
                    self.scanHost = host
                    top.present(host.vc, animated: true) { host.start() }
                }
            }
            return
        }
        #endif
        call.reject("unavailable")
    }

    /// SAY WHAT YOU ATE. The phone's own speech reader, and only on the
    /// phone: requiresOnDeviceRecognition is set, and a phone that cannot
    /// read speech by itself answers { unavailable: true } rather than send
    /// the microphone to a server. The words so far go to the page as
    /// "heard" events while it listens; the call itself answers once, with
    /// { text } when the listening ends (hearStop, or the reader's own end),
    /// { denied: true } when the microphone or speech reading is refused.
    /// words are names the page already holds, handed to the reader so a
    /// brand is heard as that brand.
    @objc func hear(_ call: CAPPluginCall) {
        SFSpeechRecognizer.requestAuthorization { status in
            guard status == .authorized else { call.resolve(["denied": true]); return }
            AVAudioSession.sharedInstance().requestRecordPermission { granted in
                DispatchQueue.main.async {
                    guard granted else { call.resolve(["denied": true]); return }
                    self.hearStart(call)
                }
            }
        }
    }

    private func hearStart(_ call: CAPPluginCall) {
        hearEnd()
        var found: SFSpeechRecognizer?
        for id in [Locale.current.identifier, "en-AU", "en-US", "en-GB"] {
            if let r = SFSpeechRecognizer(locale: Locale(identifier: id)), r.isAvailable, r.supportsOnDeviceRecognition {
                found = r
                break
            }
        }
        guard let recognizer = found else { call.resolve(["unavailable": true]); return }
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.record, mode: .measurement, options: .duckOthers)
            try session.setActive(true, options: .notifyOthersOnDeactivation)
        } catch {
            call.resolve(["unavailable": true])
            return
        }
        let engine = AVAudioEngine()
        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = true
        request.requiresOnDeviceRecognition = true
        let words = (call.getArray("words") ?? []).compactMap { $0 as? String }
        if !words.isEmpty { request.contextualStrings = Array(words.prefix(100)) }
        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)
        guard format.sampleRate > 0, format.channelCount > 0 else {
            try? session.setActive(false, options: .notifyOthersOnDeactivation)
            call.resolve(["unavailable": true])
            return
        }
        input.installTap(onBus: 0, bufferSize: 1024, format: format) { [weak self] buffer, _ in
            request.append(buffer)
            self?.hearLevel(buffer)
        }
        engine.prepare()
        do {
            try engine.start()
        } catch {
            input.removeTap(onBus: 0)
            try? session.setActive(false, options: .notifyOthersOnDeactivation)
            call.resolve(["unavailable": true])
            return
        }
        hearEngine = engine
        hearRequest = request
        hearCall = call
        hearText = ""
        hearTapped = true
        hearTask = recognizer.recognitionTask(with: request) { [weak self] result, error in
            DispatchQueue.main.async {
                // an answer for a listen that has since been replaced is nobody's
                guard let self = self, self.hearRequest === request else { return }
                if let r = result {
                    // the last answer after the microphone stops can be empty: the words already heard stand
                    let said = r.bestTranscription.formattedString
                    if !said.isEmpty {
                        self.hearText = said
                        self.notifyListeners("heard", data: ["text": said])
                    }
                    if r.isFinal { self.hearEnd(); return }
                }
                if error != nil { self.hearEnd() }
            }
        }
    }

    /// The microphone stops and the reader is told there is no more to come;
    /// its last word ends the listen. If it never answers, the words so far
    /// are the answer.
    @objc func hearStop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let request = self.hearRequest {
                self.hearMicOff()
                request.endAudio()
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) {
                    if self.hearRequest === request { self.hearEnd() }
                }
            }
            call.resolve()
        }
    }

    /// How loud it is, 0 to 1, as a "level" event about twenty times a second
    /// at most: the orb on the page glows with the voice. One figure, worked
    /// out and forgotten; no sound is kept or sent. Called on the audio thread.
    private func hearLevel(_ buffer: AVAudioPCMBuffer) {
        guard let samples = buffer.floatChannelData?[0], buffer.frameLength > 0 else { return }
        let now = Date().timeIntervalSinceReferenceDate
        guard abs(now - hearLevelAt) > 0.045 else { return }
        hearLevelAt = now
        var sum: Float = 0
        var count: Float = 0
        for i in stride(from: 0, to: Int(buffer.frameLength), by: 4) {
            sum += samples[i] * samples[i]
            count += 1
        }
        // quiet talk at arm's length is about -50 dB on this microphone, talk close to it about -20
        let decibels = 10 * log10(max(sum / count, 1e-10))
        let level = Double(min(1, max(0, (decibels + 55) / 35)))
        DispatchQueue.main.async { [weak self] in
            guard let self = self, self.hearTapped else { return }
            self.notifyListeners("level", data: ["v": level])
        }
    }

    private func hearMicOff() {
        guard let engine = hearEngine else { return }
        if engine.isRunning { engine.stop() }
        if hearTapped { engine.inputNode.removeTap(onBus: 0); hearTapped = false }
    }

    /// Everything put away, and the waiting call answered with what was heard.
    private func hearEnd() {
        hearMicOff()
        hearRequest?.endAudio()
        hearTask?.cancel()
        let had = hearEngine != nil
        hearEngine = nil
        hearRequest = nil
        hearTask = nil
        if had { try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation) }
        if let waiting = hearCall {
            hearCall = nil
            waiting.resolve(["text": hearText])
        }
    }

    /// The Home Screen icon, one of the eight Solva has (FU_ICO in the page).
    /// An empty name is the one the app ships with. iOS shows its own note
    /// each time it changes, so it is only asked when it would really change.
    @objc func setIcon(_ call: CAPPluginCall) {
        let asked = call.getString("name") ?? ""
        let known = ["AppIcon-Violet", "AppIcon-Gold", "AppIcon-Graphite", "AppIcon-Ember", "AppIcon-Green", "AppIcon-Teal", "AppIcon-Pink", "AppIcon-Solvas"]
        let name: String? = known.contains(asked) ? asked : nil
        DispatchQueue.main.async {
            guard UIApplication.shared.supportsAlternateIcons else { call.resolve(["ok": false]); return }
            if UIApplication.shared.alternateIconName == name { call.resolve(["ok": true]); return }
            UIApplication.shared.setAlternateIconName(name) { err in call.resolve(["ok": err == nil]) }
        }
    }

    @objc func setSnapshot(_ call: CAPPluginCall) {
        guard let json = call.getString("json") else { call.reject("no snapshot"); return }
        UserDefaults(suiteName: groupId)?.set(json, forKey: "fuel.snapshot")
        #if canImport(WidgetKit)
        if #available(iOS 14.0, *) { WidgetCenter.shared.reloadAllTimelines() }
        #endif
        call.resolve()
    }
}

/// THE OLD SCAN SCREEN, DRAWN NATIVELY. The page's own scanner had a dark
/// bar with a round back button and the title over the camera, four white
/// corners with a blue glow in the middle, and the number field in a bar at
/// the foot. The phone's scanner now runs inside that same frame, so it
/// looks the way it always did and reads the way iOS's own does.
private enum FuelScanLook {
    static let bar = UIColor(red: 28/255, green: 31/255, blue: 41/255, alpha: 1)
    static let foot = UIColor(red: 21/255, green: 24/255, blue: 36/255, alpha: 1)
    static let fieldBg = UIColor(red: 37/255, green: 40/255, blue: 51/255, alpha: 1)
    static let fieldRim = UIColor(red: 80/255, green: 83/255, blue: 92/255, alpha: 1)
    static let btnBg = UIColor(red: 25/255, green: 28/255, blue: 34/255, alpha: 1)
    static let btnRim = UIColor(red: 46/255, green: 50/255, blue: 63/255, alpha: 1)
    static let glow = UIColor(red: 0.36, green: 0.55, blue: 1, alpha: 1)
}

/// Four white corners of a square with a blue glow, over the camera. It
/// takes no touches, so a tap on a code still reaches the scanner.
final class FuelScanGuide: UIView {
    private let corners = CAShapeLayer()

    override init(frame: CGRect) {
        super.init(frame: frame)
        isUserInteractionEnabled = false
        backgroundColor = .clear
        corners.fillColor = UIColor.clear.cgColor
        corners.strokeColor = UIColor.white.cgColor
        corners.lineWidth = 3
        corners.lineCap = .square
        corners.shadowColor = FuelScanLook.glow.cgColor
        corners.shadowOpacity = 1
        corners.shadowRadius = 6
        corners.shadowOffset = .zero
        layer.addSublayer(corners)
    }
    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    override func layoutSubviews() {
        super.layoutSubviews()
        corners.frame = bounds
        let w = min(bounds.width * 0.46, 220)
        let box = CGRect(x: (bounds.width - w) / 2, y: (bounds.height - w) / 2, width: w, height: w)
        let len: CGFloat = 28
        let p = UIBezierPath()
        p.move(to: CGPoint(x: box.minX, y: box.minY + len)); p.addLine(to: CGPoint(x: box.minX, y: box.minY)); p.addLine(to: CGPoint(x: box.minX + len, y: box.minY))
        p.move(to: CGPoint(x: box.maxX - len, y: box.minY)); p.addLine(to: CGPoint(x: box.maxX, y: box.minY)); p.addLine(to: CGPoint(x: box.maxX, y: box.minY + len))
        p.move(to: CGPoint(x: box.maxX, y: box.maxY - len)); p.addLine(to: CGPoint(x: box.maxX, y: box.maxY)); p.addLine(to: CGPoint(x: box.maxX - len, y: box.maxY))
        p.move(to: CGPoint(x: box.minX + len, y: box.maxY)); p.addLine(to: CGPoint(x: box.minX, y: box.maxY)); p.addLine(to: CGPoint(x: box.minX, y: box.maxY - len))
        corners.path = p.cgPath
    }
}

#if canImport(VisionKit)
/// One scan: the old screen's two bars with the phone's scanner between them,
/// answered once, by the first barcode it is sure of or a number typed in
/// the field at the foot.
@available(iOS 16.0, *)
final class FuelScanHost: NSObject, DataScannerViewControllerDelegate, UITextFieldDelegate {
    let vc = UIViewController()
    private let scanner: DataScannerViewController
    private let field = UITextField()
    private let note = UILabel()
    private let torch = UIButton(type: .system)
    private let byHand = UIButton(type: .system)
    private var lit = false
    /// Numbers read as print, and when each was first seen.
    private var printed: [String: Date] = [:]
    private var zoomTo: Double = 0
    /// The product just dealt with, still in front of the camera when this is
    /// back up for the next one: never read again here, or a packet we already
    /// have was scanned over and over. Its number can still be typed.
    private let skip: String
    private var call: CAPPluginCall?
    private let gone: () -> Void

    init(call: CAPPluginCall, gone: @escaping () -> Void) {
        self.call = call
        self.gone = gone
        self.skip = FuelScanHost.full(call.getString("skip") ?? "")
        // EAN-13 carries UPC-A as well, with a leading 0; EAN-8 for the small
        // packs, and UPC-E, the short American code on imported sachets and shots
        // THE NUMBER UNDER THE BARS IS THE SAME NUMBER: round a tub or under
        // shrink wrap the bars bend and glare while the digits still read, so
        // text is looked for as well. Many items, since a pack is covered in
        // words; and no highlighting, which would box every one of them
        scanner = DataScannerViewController(
            recognizedDataTypes: [.barcode(symbologies: [.ean13, .ean8, .upce]), .text(languages: ["en-US"])],
            qualityLevel: .accurate,
            recognizesMultipleItems: true,
            isHighFrameRateTrackingEnabled: false,
            isPinchToZoomEnabled: true,
            isGuidanceEnabled: false,
            isHighlightingEnabled: false)
        super.init()
        vc.modalPresentationStyle = .fullScreen
        // a fade rather than a slide up, so the page's own scan screen behind
        // it is never seen on its own for the length of the animation
        vc.modalTransitionStyle = .crossDissolve
        vc.overrideUserInterfaceStyle = .dark
        scanner.delegate = self
        build()
    }

    private func build() {
        let v = vc.view!
        v.backgroundColor = .black

        // the camera, between the two bars
        vc.addChild(scanner)
        let cam = scanner.view!
        cam.translatesAutoresizingMaskIntoConstraints = false
        v.addSubview(cam)
        scanner.didMove(toParent: vc)

        // the top bar: a round back button and the title
        let top = UIView()
        top.backgroundColor = FuelScanLook.bar
        top.translatesAutoresizingMaskIntoConstraints = false
        v.addSubview(top)

        let back = UIButton(type: .system)
        back.translatesAutoresizingMaskIntoConstraints = false
        back.setImage(UIImage(systemName: "arrow.left", withConfiguration: UIImage.SymbolConfiguration(pointSize: 18, weight: .semibold)), for: .normal)
        back.tintColor = .white
        back.backgroundColor = FuelScanLook.btnBg
        back.layer.cornerRadius = 22
        back.layer.borderWidth = 1
        back.layer.borderColor = FuelScanLook.btnRim.cgColor
        back.accessibilityLabel = "Back"
        back.addTarget(self, action: #selector(cancel), for: .touchUpInside)
        top.addSubview(back)

        // THE FLASHLIGHT IS THE SCREEN'S OWN: iOS shuts Control Centre's
        // while an app holds the camera, so a dim pantry needs a button here.
        // Same round button as Back, on the other side; only where the
        // camera has a torch at all
        torch.translatesAutoresizingMaskIntoConstraints = false
        torch.tintColor = .white
        torch.backgroundColor = FuelScanLook.btnBg
        torch.layer.cornerRadius = 22
        torch.layer.borderWidth = 1
        torch.layer.borderColor = FuelScanLook.btnRim.cgColor
        torch.addTarget(self, action: #selector(toggleTorch), for: .touchUpInside)
        torch.isHidden = !(FuelScanHost.torchDevice()?.hasTorch ?? false)
        paintTorch()
        top.addSubview(torch)

        let title = UILabel()
        title.translatesAutoresizingMaskIntoConstraints = false
        // the page can name it for what it is doing (Scan my pantry, and how many so far)
        let named = call?.getString("title") ?? ""
        title.text = named.isEmpty ? "Scan a Barcode" : named
        title.textColor = .white
        title.font = .systemFont(ofSize: 17, weight: .semibold)
        title.accessibilityTraits = .header
        top.addSubview(title)

        // the foot bar: the number field
        let foot = UIView()
        foot.backgroundColor = FuelScanLook.foot
        foot.translatesAutoresizingMaskIntoConstraints = false
        v.addSubview(foot)

        field.translatesAutoresizingMaskIntoConstraints = false
        field.delegate = self
        field.keyboardType = .numberPad
        field.keyboardAppearance = .dark
        field.textColor = .white
        field.font = .systemFont(ofSize: 17)
        field.tintColor = .white
        field.backgroundColor = FuelScanLook.fieldBg
        field.layer.cornerRadius = 10
        field.layer.borderWidth = 1
        field.layer.borderColor = FuelScanLook.fieldRim.cgColor
        field.attributedPlaceholder = NSAttributedString(string: "Manually enter barcode", attributes: [.foregroundColor: UIColor.white.withAlphaComponent(0.5)])
        field.accessibilityLabel = "Barcode number"
        let pad = UIView(frame: CGRect(x: 0, y: 0, width: 14, height: 10))
        field.leftView = pad
        field.leftViewMode = .always
        field.addTarget(self, action: #selector(edited), for: .editingChanged)
        // the number pad has no return key, so Look up rides above it
        let bar = UIToolbar(frame: CGRect(x: 0, y: 0, width: 320, height: 44))
        bar.barStyle = .black
        bar.items = [UIBarButtonItem(barButtonSystemItem: .flexibleSpace, target: nil, action: nil),
                     UIBarButtonItem(title: "Look up", style: .done, target: self, action: #selector(lookUp))]
        field.inputAccessoryView = bar
        foot.addSubview(field)

        // a refused number says so just above the foot
        note.translatesAutoresizingMaskIntoConstraints = false
        note.textColor = .white
        note.font = .systemFont(ofSize: 14, weight: .semibold)
        note.textAlignment = .center
        note.numberOfLines = 0
        note.layer.shadowColor = UIColor.black.cgColor
        note.layer.shadowOpacity = 0.7
        note.layer.shadowRadius = 6
        note.layer.shadowOffset = CGSize(width: 0, height: 1)
        // and say what the last one came to: gone once a code is read or a number typed
        let last = call?.getString("note") ?? ""
        if !last.isEmpty { note.text = last }
        v.addSubview(note)

        // A CODE THAT WILL NOT READ IS STILL A PRODUCT IN YOUR HAND: round a
        // tub or under shrink wrap the camera can look for ever, so after six
        // seconds the screen offers the other way in
        byHand.translatesAutoresizingMaskIntoConstraints = false
        byHand.setTitle("Won\u{2019}t scan? Add it by hand", for: .normal)
        byHand.setTitleColor(.white, for: .normal)
        byHand.titleLabel?.font = .systemFont(ofSize: 15, weight: .semibold)
        byHand.backgroundColor = FuelScanLook.foot.withAlphaComponent(0.82)
        byHand.layer.cornerRadius = 22
        byHand.isHidden = true
        byHand.addTarget(self, action: #selector(addByHand), for: .touchUpInside)
        v.addSubview(byHand)

        let safe = v.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            top.topAnchor.constraint(equalTo: v.topAnchor),
            top.leadingAnchor.constraint(equalTo: v.leadingAnchor),
            top.trailingAnchor.constraint(equalTo: v.trailingAnchor),
            top.bottomAnchor.constraint(equalTo: safe.topAnchor, constant: 62),

            back.leadingAnchor.constraint(equalTo: top.leadingAnchor, constant: 18),
            back.bottomAnchor.constraint(equalTo: top.bottomAnchor, constant: -9),
            back.widthAnchor.constraint(equalToConstant: 44),
            back.heightAnchor.constraint(equalToConstant: 44),
            title.centerXAnchor.constraint(equalTo: top.centerXAnchor),
            title.centerYAnchor.constraint(equalTo: back.centerYAnchor),
            title.leadingAnchor.constraint(greaterThanOrEqualTo: back.trailingAnchor, constant: 8),
            torch.trailingAnchor.constraint(equalTo: top.trailingAnchor, constant: -18),
            torch.centerYAnchor.constraint(equalTo: back.centerYAnchor),
            torch.widthAnchor.constraint(equalToConstant: 44),
            torch.heightAnchor.constraint(equalToConstant: 44),

            foot.leadingAnchor.constraint(equalTo: v.leadingAnchor),
            foot.trailingAnchor.constraint(equalTo: v.trailingAnchor),
            foot.bottomAnchor.constraint(equalTo: v.bottomAnchor),
            field.topAnchor.constraint(equalTo: foot.topAnchor, constant: 10),
            field.leadingAnchor.constraint(equalTo: foot.leadingAnchor, constant: 15),
            field.trailingAnchor.constraint(equalTo: foot.trailingAnchor, constant: -15),
            field.heightAnchor.constraint(equalToConstant: 46),
            // rides up with the keyboard, and sits on the safe area without it
            field.bottomAnchor.constraint(equalTo: v.keyboardLayoutGuide.topAnchor, constant: -12),

            cam.topAnchor.constraint(equalTo: top.bottomAnchor),
            cam.leadingAnchor.constraint(equalTo: v.leadingAnchor),
            cam.trailingAnchor.constraint(equalTo: v.trailingAnchor),
            cam.bottomAnchor.constraint(equalTo: foot.topAnchor),

            note.leadingAnchor.constraint(equalTo: v.leadingAnchor, constant: 16),
            note.trailingAnchor.constraint(equalTo: v.trailingAnchor, constant: -16),
            note.bottomAnchor.constraint(equalTo: byHand.topAnchor, constant: -12),

            byHand.centerXAnchor.constraint(equalTo: v.centerXAnchor),
            byHand.bottomAnchor.constraint(equalTo: foot.topAnchor, constant: -16),
            byHand.widthAnchor.constraint(equalToConstant: 250),
            byHand.heightAnchor.constraint(equalToConstant: 44)
        ])
    }

    func start() {
        // A GUIDE, NOT A LIMIT: the corners say where a barcode goes, and the
        // scanner still reads one anywhere in the frame, at any angle
        let guide = FuelScanGuide(frame: scanner.overlayContainerView.bounds)
        guide.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        scanner.overlayContainerView.addSubview(guide)
        try? scanner.startScanning()
        zoomIn(10)
        for t in [2.5, 4.5, 8.0] {
            DispatchQueue.main.asyncAfter(deadline: .now() + t) { [weak self] in self?.still() }
        }
        if call?.getBool("hand") ?? false {
            DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self] in
                guard let self = self, self.call != nil else { return }
                self.byHand.isHidden = false
            }
        }
    }

    /// HELD FURTHER BACK, IT IS IN FOCUS. A phone's main camera cannot focus
    /// much nearer than a hand's width, and a small code filling the frame is
    /// held nearer than that. So it opens closer in and you stand back. A
    /// multiple of wherever the camera starts, since that is not the same
    /// figure on every phone, and asked again until the camera is running:
    /// before that its limits read as nought. Pinching still changes it.
    private func zoomIn(_ tries: Int) {
        guard #available(iOS 17.0, *), tries > 0 else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { [weak self] in
            guard let self = self, self.call != nil else { return }
            let z = self.scanner.zoomFactor, top = self.scanner.maxZoomFactor
            guard z > 0, top > z else { self.zoomIn(tries - 1); return }
            // worked out once: the torch restarts the feed, perhaps already zoomed
            if self.zoomTo <= 0 { self.zoomTo = min(z * 1.8, top) }
            self.scanner.zoomFactor = self.zoomTo
        }
    }

    /// NOTHING READ YET, SO IT TAKES A SHARP ONE BY ITSELF and looks through
    /// that: the live picture is a video frame and a still is the whole
    /// sensor. Nothing to press, and nothing to hold still for: scanning goes
    /// on underneath and a move resets nothing. Three at most, because a
    /// phone with its ringer on may click for each.
    private func still() {
        guard call != nil, !field.isFirstResponder, scanner.isScanning else { return }
        let skip = self.skip
        Task { @MainActor [weak self] in
            guard let s = self, let img = try? await s.scanner.capturePhoto(), s.call != nil, let cg = img.cgImage else { return }
            let ori = CGImagePropertyOrientation(img.imageOrientation)
            DispatchQueue.global(qos: .userInitiated).async {
                let bars = VNDetectBarcodesRequest(), words = VNRecognizeTextRequest()
                bars.symbologies = [.ean13, .ean8, .upce]
                words.recognitionLevel = .accurate
                words.usesLanguageCorrection = false
                words.minimumTextHeight = 0.008
                let eye = VNImageRequestHandler(cgImage: cg, orientation: ori, options: [:])
                try? eye.perform([bars])
                // the nearest to the middle, where two packs are in the picture
                let far: (VNBarcodeObservation) -> CGFloat = { hypot($0.boundingBox.midX - 0.5, $0.boundingBox.midY - 0.5) }
                for o in (bars.results ?? []).sorted(by: { far($0) < far($1) }) {
                    if let code = FuelScanHost.code(o), FuelScanHost.full(code) != skip {
                        DispatchQueue.main.async { s.finish(["code": code]) }
                        return
                    }
                }
                try? eye.perform([words])
                let lines = (words.results ?? []).compactMap { $0.topCandidates(1).first?.string }
                DispatchQueue.main.async { for l in lines { s.sawPrint(l) } }
            }
        }
    }

    /// A NUMBER READ OFF THE PRINT HAS NO BARS TO VOUCH FOR IT, so it is asked
    /// three things: the shape of a product number and nothing else on its
    /// line, a right check digit, and the same number again a moment later.
    /// Twelve digits must be spaced the way a UPC prints them, because a
    /// batch number is twelve digits too; eight are never taken, being a
    /// date or a phone number as often as a code.
    private func sawPrint(_ text: String) {
        for line in text.components(separatedBy: .newlines) {
            guard let c = FuelScanHost.printedCode(line), FuelScanHost.full(c) != skip else { continue }
            if let first = printed[c] {
                if Date().timeIntervalSince(first) >= 0.4 { finish(["code": c]); return }
            } else { printed[c] = Date() }
        }
    }

    /// Twelve digits are the thirteen with their leading nought dropped.
    nonisolated private static func full(_ code: String) -> String { code.count == 12 ? "0" + code : code }

    nonisolated private static func printedCode(_ line: String) -> String? {
        let t = line.trimmingCharacters(in: CharacterSet(charactersIn: " >\u{203A}"))
        guard !t.isEmpty, t.allSatisfy({ (ch: Character) -> Bool in (ch.isASCII && ch.isNumber) || ch == " " }) else { return nil }
        let d: String = t.replacingOccurrences(of: " ", with: "")
        if d.count == 13 { return checks(d) ? d : nil }
        let groups: [Int] = t.components(separatedBy: " ").map { (part: String) -> Int in part.count }
        if d.count == 12, groups == [1, 5, 5, 1] { return checks("0" + d) ? d : nil }
        return nil
    }

    private func paintTorch() {
        torch.setImage(UIImage(systemName: lit ? "flashlight.on.fill" : "flashlight.off.fill", withConfiguration: UIImage.SymbolConfiguration(pointSize: 17, weight: .semibold)), for: .normal)
        torch.tintColor = lit ? UIColor(red: 1, green: 0.84, blue: 0.2, alpha: 1) : .white
        torch.accessibilityLabel = lit ? "Turn flashlight off" : "Turn flashlight on"
    }

    /// The camera the scanner is most likely running: the back virtual
    /// device on a phone that has one, which is what lets it switch lenses
    /// close up. The torch is one light either way, but asking a DIFFERENT
    /// device than the running one to change it is what froze the feed.
    private static func torchDevice() -> AVCaptureDevice? {
        let d = AVCaptureDevice.DiscoverySession(
            deviceTypes: [.builtInTripleCamera, .builtInDualWideCamera, .builtInDualCamera, .builtInWideAngleCamera],
            mediaType: .video, position: .back).devices
        return d.first(where: { $0.hasTorch }) ?? AVCaptureDevice.default(for: .video)
    }

    private func setTorch(_ on: Bool, restart: Bool = true) {
        guard let d = FuelScanHost.torchDevice(), d.hasTorch else { return }
        // THE FEED STOPS AROUND THE CHANGE AND STARTS AGAIN: changed while
        // the scanner's session was running, the light came on and the
        // picture froze on its last frame. A stop and a start a moment
        // later is one blink and a live picture
        if restart { scanner.stopScanning() }
        do {
            try d.lockForConfiguration()
            d.torchMode = on ? .on : .off
            d.unlockForConfiguration()
            lit = on
        } catch { lit = false }
        paintTorch()
        if restart {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) { [weak self] in
                guard let self = self, self.call != nil else { return }
                try? self.scanner.startScanning()
                self.zoomIn(10)
                // the session starting again can put the light back out
                if self.lit, let d2 = FuelScanHost.torchDevice(), d2.torchMode != .on, (try? d2.lockForConfiguration()) != nil {
                    d2.torchMode = .on
                    d2.unlockForConfiguration()
                }
            }
        }
    }

    @objc private func toggleTorch() { setTorch(!lit) }

    private func finish(_ answer: [String: Any]) {
        guard let c = call else { return }
        call = nil
        if lit { setTorch(false, restart: false) }
        field.resignFirstResponder()
        if answer["code"] != nil { UINotificationFeedbackGenerator().notificationOccurred(.success) }
        // THE PAGE MOVES FIRST, THEN THIS FADES: answered after the fade,
        // the page's dark scan screen was what the fade showed, and only
        // then went, which read as a black flash on the way out. Answered
        // now, the page is already where you are going by the time the fade
        // shows it. And the camera runs until it is out of sight, since a
        // stopped feed is a black rectangle fading out
        c.resolve(answer)
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.12) {
            self.vc.dismiss(animated: true) { self.scanner.stopScanning(); self.gone() }
        }
    }

    @objc private func cancel() { finish(["cancelled": true]) }
    @objc private func addByHand() { finish(["hand": true]) }
    @objc private func edited() { note.text = nil }

    /// The page's own field took 8, 12 or 13 digits with a good check digit,
    /// and so does this one.
    @objc private func lookUp() {
        let d = (field.text ?? "").filter { $0.isNumber }
        if [8, 12, 13].contains(d.count), FuelScanHost.checks(d.count == 12 ? "0" + d : d) {
            finish(["code": d])
        } else if let full = FuelScanHost.upcE(d) {
            finish(["code": full])
        } else {
            note.text = "That is not a full barcode number"
        }
    }

    nonisolated private static func checks(_ code: String) -> Bool {
        let n = code.compactMap { $0.wholeNumberValue }
        guard n.count == code.count, let last = n.last else { return false }
        var sum = 0
        for (i, x) in n.dropLast().reversed().enumerated() { sum += x * (i % 2 == 0 ? 3 : 1) }
        return (10 - sum % 10) % 10 == last
    }

    /// UPC-E is a UPC-A with its noughts squeezed out; its last digit says
    /// where they go back. The same working as fuUpcE in the page.
    nonisolated private static func upcE(_ s: String) -> String? {
        let c = Array(s)
        guard c.count == 8, c[0] == "0" || c[0] == "1", let l = c[6].wholeNumberValue else { return nil }
        let d: [String] = c[1...5].map { String($0) }
        let last = String(c[6])
        let mid: String
        switch l {
        case 0...2: mid = [d[0], d[1], last, "0000", d[2], d[3], d[4]].joined()
        case 3: mid = [d[0], d[1], d[2], "00000", d[3], d[4]].joined()
        case 4: mid = [d[0], d[1], d[2], d[3], "00000", d[4]].joined()
        default: mid = d.joined() + "0000" + last
        }
        let full: String = ["0", String(c[0]), mid, String(c[7])].joined()
        return checks(full) ? full : nil
    }

    /// The number a barcode carries, UPC-E opened out, or nil.
    nonisolated private static func code(_ o: VNBarcodeObservation) -> String? {
        let digits = (o.payloadStringValue ?? "").filter { $0.isNumber }
        if o.symbology == .upce, digits.count == 8 { return upcE(digits) }
        return [8, 12, 13].contains(digits.count) ? digits : nil
    }

    private func take(_ items: [RecognizedItem]) {
        // on a shelf of tubs the one in the middle is the one meant
        let mid = CGPoint(x: scanner.view.bounds.midX, y: scanner.view.bounds.midY)
        var best: (String, CGFloat)?
        for item in items {
            switch item {
            case .barcode(let b):
                guard let c = FuelScanHost.code(b.observation), FuelScanHost.full(c) != skip else { continue }
                let q = b.bounds, away = hypot((q.topLeft.x + q.bottomRight.x) / 2 - mid.x, (q.topLeft.y + q.bottomRight.y) / 2 - mid.y)
                if best == nil || away < best!.1 { best = (c, away) }
            default: break
            }
        }
        if let b = best { finish(["code": b.0]); return }
        for item in items { if case .text(let t) = item { sawPrint(t.transcript) } }
    }

    func dataScanner(_ dataScanner: DataScannerViewController, didAdd addedItems: [RecognizedItem], allItems: [RecognizedItem]) { take(allItems) }
    // a code first seen before it could be read is not added again when it can
    // be, only updated, and was never taken
    func dataScanner(_ dataScanner: DataScannerViewController, didUpdate updatedItems: [RecognizedItem], allItems: [RecognizedItem]) { take(allItems) }
    func dataScanner(_ dataScanner: DataScannerViewController, didTapOn item: RecognizedItem) { take([item]) }
    func dataScanner(_ dataScanner: DataScannerViewController, becameUnavailableWithError error: DataScannerViewController.ScanningUnavailable) {
        if let c = call { call = nil; vc.dismiss(animated: true) { c.reject("unavailable"); self.gone() } }
    }
}
#endif

private extension CGImagePropertyOrientation {
    init(_ o: UIImage.Orientation) {
        switch o {
        case .up: self = .up
        case .down: self = .down
        case .left: self = .left
        case .right: self = .right
        case .upMirrored: self = .upMirrored
        case .downMirrored: self = .downMirrored
        case .leftMirrored: self = .leftMirrored
        case .rightMirrored: self = .rightMirrored
        @unknown default: self = .up
        }
    }
}

#if canImport(VisionKit)
final class FuelLabelHost: NSObject, VNDocumentCameraViewControllerDelegate {
    let vc = VNDocumentCameraViewController()
    private var call: CAPPluginCall?
    private let gone: () -> Void

    init(call: CAPPluginCall, gone: @escaping () -> Void) {
        self.call = call
        self.gone = gone
        super.init()
        vc.delegate = self
        vc.modalPresentationStyle = .fullScreen
    }

    private func done(_ then: @escaping (CAPPluginCall) -> Void) {
        guard let c = call else { return }
        call = nil
        vc.dismiss(animated: true) { then(c); self.gone() }
    }

    func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
        guard scan.pageCount > 0, let cg = scan.imageOfPage(at: 0).cgImage else { done { $0.resolve(["cancelled": true]) }; return }
        // read while the camera is going away, so the figures are there as it does
        guard let c = call else { return }
        call = nil
        DispatchQueue.global(qos: .userInitiated).async {
            let lines = FuelWidgetsPlugin.readLines(cg)
            DispatchQueue.main.async { c.resolve(["lines": lines]) }
        }
        vc.dismiss(animated: true) { self.gone() }
    }

    func documentCameraViewControllerDidCancel(_ controller: VNDocumentCameraViewController) {
        done { $0.resolve(["cancelled": true]) }
    }

    func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFailWithError error: Error) {
        done { $0.reject(error.localizedDescription) }
    }
}
#endif
