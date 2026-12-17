import Foundation
import Capacitor
import UIKit
import Vision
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
        CAPPluginMethod(name: "readText", returnType: CAPPluginReturnPromise)
    ]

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

    @objc func setSnapshot(_ call: CAPPluginCall) {
        guard let json = call.getString("json") else { call.reject("no snapshot"); return }
        UserDefaults(suiteName: groupId)?.set(json, forKey: "fuel.snapshot")
        #if canImport(WidgetKit)
        if #available(iOS 14.0, *) { WidgetCenter.shared.reloadAllTimelines() }
        #endif
        call.resolve()
    }
}
