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
        CAPPluginMethod(name: "scanBarcode", returnType: CAPPluginReturnPromise)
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
        // Vision can both hand the error to the handler and throw it from
        // perform; the call is answered once
        var answered = false
        let request = VNRecognizeTextRequest { req, err in
            answered = true
            if let err = err { call.reject(err.localizedDescription); return }
            let obs = (req.results as? [VNRecognizedTextObservation]) ?? []
            var lines: [[String: Any]] = []
            for o in obs {
                guard let top = o.topCandidates(1).first else { continue }
                let b = o.boundingBox
                lines.append([
                    "t": top.string,
                    "x": Double(b.minX),
                    "y": Double(1 - b.maxY),
                    "w": Double(b.width),
                    "h": Double(b.height)
                ])
            }
            lines.sort { (($0["y"] as? Double) ?? 0) < (($1["y"] as? Double) ?? 0) }
            call.resolve(["lines": lines])
        }
        request.recognitionLevel = .accurate
        // a label is figures and short words; correcting them to dictionary
        // words turns "Fat, total" into something else and "8.2g" into "8.29"
        request.usesLanguageCorrection = false
        DispatchQueue.global(qos: .userInitiated).async {
            do {
                try VNImageRequestHandler(cgImage: cg, orientation: .up, options: [:]).perform([request])
            } catch {
                if !answered { call.reject(error.localizedDescription) }
            }
        }
    }

    /// THE PHONE'S OWN BARCODE SCANNER. The page's decoder reads frames out
    /// of a web view, so a code had to be square on and inside the box; the
    /// system's (VisionKit, iOS 16 on an A12 or later) reads it at an angle,
    /// up close or across a bench, the way other food trackers do. It answers
    /// { code } for a barcode, { typed: true } when you would rather type the
    /// number, { cancelled: true } for Cancel, and rejects when the phone has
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
                    top.present(host.nav, animated: true) { host.start() }
                }
            }
            return
        }
        #endif
        call.reject("unavailable")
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

#if canImport(VisionKit)
/// One scan: a full-screen scanner with Cancel and Type the number, answered
/// once, by the first barcode it is sure of.
@available(iOS 16.0, *)
final class FuelScanHost: NSObject, DataScannerViewControllerDelegate {
    let nav: UINavigationController
    private let scanner: DataScannerViewController
    private var call: CAPPluginCall?
    private let gone: () -> Void

    init(call: CAPPluginCall, gone: @escaping () -> Void) {
        self.call = call
        self.gone = gone
        // EAN-13 carries UPC-A as well, with a leading 0; EAN-8 for the small packs
        scanner = DataScannerViewController(
            recognizedDataTypes: [.barcode(symbologies: [.ean13, .ean8])],
            qualityLevel: .accurate,
            recognizesMultipleItems: false,
            isHighFrameRateTrackingEnabled: true,
            isPinchToZoomEnabled: true,
            isGuidanceEnabled: true,
            isHighlightingEnabled: true)
        nav = UINavigationController(rootViewController: scanner)
        super.init()
        nav.modalPresentationStyle = .fullScreen
        nav.overrideUserInterfaceStyle = .dark
        scanner.delegate = self
        scanner.title = "Scan a barcode"
        scanner.navigationItem.leftBarButtonItem = UIBarButtonItem(barButtonSystemItem: .cancel, target: self, action: #selector(cancel))
        scanner.navigationItem.rightBarButtonItem = UIBarButtonItem(title: "Type number", style: .plain, target: self, action: #selector(typed))
    }

    func start() { try? scanner.startScanning() }

    private func finish(_ answer: [String: Any]) {
        guard let c = call else { return }
        call = nil
        scanner.stopScanning()
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        nav.dismiss(animated: true) { c.resolve(answer); self.gone() }
    }

    @objc private func cancel() { finish(["cancelled": true]) }
    @objc private func typed() { finish(["typed": true]) }

    private func take(_ items: [RecognizedItem]) {
        for item in items {
            if case .barcode(let b) = item, let v = b.payloadStringValue {
                let digits = v.filter { $0.isNumber }
                if [8, 12, 13].contains(digits.count) { finish(["code": digits]); return }
            }
        }
    }

    func dataScanner(_ dataScanner: DataScannerViewController, didAdd addedItems: [RecognizedItem], allItems: [RecognizedItem]) { take(addedItems) }
    func dataScanner(_ dataScanner: DataScannerViewController, didTapOn item: RecognizedItem) { take([item]) }
    func dataScanner(_ dataScanner: DataScannerViewController, becameUnavailableWithError error: DataScannerViewController.ScanningUnavailable) {
        if let c = call { call = nil; nav.dismiss(animated: true) { c.reject("unavailable"); self.gone() } }
    }
}
#endif
