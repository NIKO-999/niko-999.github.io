import Foundation
import Capacitor
import UIKit
import Vision
import AVFoundation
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
        CAPPluginMethod(name: "caps", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readText", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scanLabel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scanBarcode", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scanLabelLive", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "labelSay", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "labelDone", returnType: CAPPluginReturnPromise)
    ]

    /// The scanner on screen, held so its delegate lives as long as it does.
    private var scanHost: AnyObject?

    private var groupId: String { "group." + (Bundle.main.bundleIdentifier ?? "") }

    /// Whether the build was signed with the App Group: asked of the system,
    /// since a build without it simply has no shared container to open.
    @objc func caps(_ call: CAPPluginCall) {
        let group = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: groupId) != nil
        call.resolve(["group": group])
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
        DispatchQueue.main.async {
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
    /// for Back, and rejects when the phone has
    /// no such scanner, which sends the page back to its own.
    @objc func scanBarcode(_ call: CAPPluginCall) {
        #if canImport(VisionKit)
        if #available(iOS 16.0, *) {
            AVCaptureDevice.requestAccess(for: .video) { granted in
                DispatchQueue.main.async {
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

    /// THE LABEL, READ LIVE. The same screen as the barcode scanner, with
    /// the phone's live text reader in place of the barcode one: every few
    /// frames what it sees goes to the page as lines ("labelLines"), and
    /// the page decides. It takes a panel only once the same figures have
    /// come back several reads running and the energy agrees with them, so
    /// a blurred or half-seen panel is never filled in; it says what it is
    /// waiting for through labelSay and ends the screen with labelDone.
    /// Answers { ok: true } once done, { cancelled: true } for Back, and
    /// rejects where the phone has no live reader.
    @objc func scanLabelLive(_ call: CAPPluginCall) {
        #if canImport(VisionKit)
        if #available(iOS 16.0, *) {
            AVCaptureDevice.requestAccess(for: .video) { granted in
                DispatchQueue.main.async {
                    guard granted else { call.resolve(["denied": true]); return }
                    guard DataScannerViewController.isSupported, DataScannerViewController.isAvailable,
                          let top = self.bridge?.viewController else { call.reject("unavailable"); return }
                    let host = FuelScanHost(call: call, label: true) { [weak self] in self?.scanHost = nil }
                    host.emit = { [weak self] lines in self?.notifyListeners("labelLines", data: ["lines": lines]) }
                    self.scanHost = host
                    top.present(host.vc, animated: true) { host.start() }
                }
            }
            return
        }
        #endif
        call.reject("unavailable")
    }

    @objc func labelSay(_ call: CAPPluginCall) {
        let t = call.getString("text") ?? ""
        DispatchQueue.main.async {
            #if canImport(VisionKit)
            if #available(iOS 16.0, *), let h = self.scanHost as? FuelScanHost { h.say(t) }
            #endif
            call.resolve()
        }
    }

    @objc func labelDone(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            #if canImport(VisionKit)
            if #available(iOS 16.0, *), let h = self.scanHost as? FuelScanHost { h.done() }
            #endif
            call.resolve()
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
    /// a nutrition panel is taller than it is wide
    var tall = false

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
        let w = tall ? bounds.width * 0.8 : min(bounds.width * 0.46, 220)
        let h = tall ? min(bounds.height * 0.7, w * 1.3) : w
        let box = CGRect(x: (bounds.width - w) / 2, y: (bounds.height - h) / 2, width: w, height: h)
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
    private var lit = false
    private var call: CAPPluginCall?
    private let gone: () -> Void
    /// reading a label rather than a barcode
    private let label: Bool
    private let status = UILabel()
    private var sent = Date.distantPast
    /// what the label screen sends the page, every few frames
    var emit: (([[String: Any]]) -> Void)?

    init(call: CAPPluginCall, label: Bool = false, gone: @escaping () -> Void) {
        self.call = call
        self.gone = gone
        self.label = label
        // EAN-13 carries UPC-A as well, with a leading 0; EAN-8 for the small
        // packs. A label is text, every line of it at once, read accurately
        scanner = DataScannerViewController(
            recognizedDataTypes: label ? [.text()] : [.barcode(symbologies: [.ean13, .ean8])],
            qualityLevel: .accurate,
            recognizesMultipleItems: label,
            isHighFrameRateTrackingEnabled: !label,
            isPinchToZoomEnabled: true,
            isGuidanceEnabled: false,
            isHighlightingEnabled: !label)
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
        title.text = label ? "Scan the Label" : "Scan a Barcode"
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
        // the label screen's foot says what it is waiting for instead
        status.translatesAutoresizingMaskIntoConstraints = false
        status.textColor = UIColor.white.withAlphaComponent(0.85)
        status.font = .systemFont(ofSize: 16, weight: .semibold)
        status.textAlignment = .center
        status.numberOfLines = 2
        status.adjustsFontSizeToFitWidth = true
        status.text = "Fill the frame with the nutrition panel"
        let footItem: UIView = label ? status : field
        foot.addSubview(footItem)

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
        v.addSubview(note)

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
            footItem.topAnchor.constraint(equalTo: foot.topAnchor, constant: 10),
            footItem.leadingAnchor.constraint(equalTo: foot.leadingAnchor, constant: 15),
            footItem.trailingAnchor.constraint(equalTo: foot.trailingAnchor, constant: -15),
            footItem.heightAnchor.constraint(equalToConstant: 46),
            // rides up with the keyboard, and sits on the safe area without it
            footItem.bottomAnchor.constraint(equalTo: v.keyboardLayoutGuide.topAnchor, constant: -12),

            cam.topAnchor.constraint(equalTo: top.bottomAnchor),
            cam.leadingAnchor.constraint(equalTo: v.leadingAnchor),
            cam.trailingAnchor.constraint(equalTo: v.trailingAnchor),
            cam.bottomAnchor.constraint(equalTo: foot.topAnchor),

            note.leadingAnchor.constraint(equalTo: v.leadingAnchor, constant: 16),
            note.trailingAnchor.constraint(equalTo: v.trailingAnchor, constant: -16),
            note.bottomAnchor.constraint(equalTo: foot.topAnchor, constant: -16)
        ])
    }

    func start() {
        // A GUIDE, NOT A LIMIT: the corners say where a barcode goes, and the
        // scanner still reads one anywhere in the frame, at any angle
        let guide = FuelScanGuide(frame: scanner.overlayContainerView.bounds)
        guide.tall = label
        guide.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        scanner.overlayContainerView.addSubview(guide)
        try? scanner.startScanning()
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

    /// what the label screen is waiting for, in its foot
    func say(_ t: String) { if !t.isEmpty { status.text = t } }

    /// the page has the panel: a tick of the phone and away
    func done() {
        guard label, call != nil else { return }
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        finish(["ok": true])
    }

    /// EVERY LINE IT CAN SEE, a few times a second, in the shape readText
    /// answers: the text with its box in 0...1 of the camera's view, y from
    /// the top. A block of several lines is cut into its lines, each a
    /// slice of the block's height, so the page sees rows as a photo has them
    private func sendText(_ items: [RecognizedItem]) {
        guard label, call != nil, let emit = emit, Date().timeIntervalSince(sent) > 0.35 else { return }
        sent = Date()
        let size = scanner.view.bounds.size
        guard size.width > 0, size.height > 0 else { return }
        var lines: [[String: Any]] = []
        for item in items {
            guard case .text(let t) = item else { continue }
            let b = t.bounds
            let xs = [b.topLeft.x, b.topRight.x, b.bottomLeft.x, b.bottomRight.x]
            let ys = [b.topLeft.y, b.topRight.y, b.bottomLeft.y, b.bottomRight.y]
            let x0 = xs.min()! / size.width, x1 = xs.max()! / size.width
            let y0 = ys.min()! / size.height, y1 = ys.max()! / size.height
            let parts = t.transcript.split(separator: "\n").map(String.init).filter { !$0.trimmingCharacters(in: .whitespaces).isEmpty }
            guard !parts.isEmpty else { continue }
            let step = (y1 - y0) / CGFloat(parts.count)
            for (i, line) in parts.enumerated() {
                lines.append(["t": line, "x": Double(x0), "y": Double(y0 + step * CGFloat(i)), "w": Double(x1 - x0), "h": Double(step)])
            }
        }
        lines.sort { (($0["y"] as? Double) ?? 0) < (($1["y"] as? Double) ?? 0) }
        emit(lines)
    }
    @objc private func edited() { note.text = nil }

    /// The page's own field took 8, 12 or 13 digits with a good check digit,
    /// and so does this one.
    @objc private func lookUp() {
        let d = (field.text ?? "").filter { $0.isNumber }
        if [8, 12, 13].contains(d.count), FuelScanHost.checks(d.count == 12 ? "0" + d : d) {
            finish(["code": d])
        } else {
            note.text = "That is not a full barcode number"
        }
    }

    private static func checks(_ code: String) -> Bool {
        let n = code.compactMap { $0.wholeNumberValue }
        guard n.count == code.count, let last = n.last else { return false }
        var sum = 0
        for (i, x) in n.dropLast().reversed().enumerated() { sum += x * (i % 2 == 0 ? 3 : 1) }
        return (10 - sum % 10) % 10 == last
    }

    private func take(_ items: [RecognizedItem]) {
        for item in items {
            if case .barcode(let b) = item, let v = b.payloadStringValue {
                let digits = v.filter { $0.isNumber }
                if [8, 12, 13].contains(digits.count) { finish(["code": digits]); return }
            }
        }
    }

    func dataScanner(_ dataScanner: DataScannerViewController, didAdd addedItems: [RecognizedItem], allItems: [RecognizedItem]) {
        if label { sendText(allItems) } else { take(addedItems) }
    }
    func dataScanner(_ dataScanner: DataScannerViewController, didUpdate updatedItems: [RecognizedItem], allItems: [RecognizedItem]) {
        if label { sendText(allItems) }
    }
    func dataScanner(_ dataScanner: DataScannerViewController, didRemove removedItems: [RecognizedItem], allItems: [RecognizedItem]) {
        if label { sendText(allItems) }
    }
    func dataScanner(_ dataScanner: DataScannerViewController, didTapOn item: RecognizedItem) { if !label { take([item]) } }
    func dataScanner(_ dataScanner: DataScannerViewController, becameUnavailableWithError error: DataScannerViewController.ScanningUnavailable) {
        if let c = call { call = nil; vc.dismiss(animated: true) { c.reject("unavailable"); self.gone() } }
    }
}
#endif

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
