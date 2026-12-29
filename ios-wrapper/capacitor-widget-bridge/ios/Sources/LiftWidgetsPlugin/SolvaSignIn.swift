import Foundation
import UIKit
import AuthenticationServices
import CryptoKit

/// CONTINUE WITH APPLE, CONTINUE WITH GOOGLE. One press, one of these: it brings up Apple's own box or Google's own page, and hands back the token they signed and the number it was made for.
/// Nothing is asked for but who it is: no name and no email, so neither box offers to share one. What the token is worth is for the server to say, never this phone.
/// It leans on nothing else in the app, so it can be compiled by itself (.github/workflows/signin-check.yml).
final class SolvaSignIn: NSObject, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding, ASWebAuthenticationPresentationContextProviding {
    private let window: UIWindow
    /// made up for this press alone. Apple and Google are given its hash and sign it in, so a token from another press or another phone does not fit it
    private let nonce = SolvaSignIn.number()
    private var then: (([String: Any]) -> Void)?
    private var box: ASAuthorizationController?
    private var page: ASWebAuthenticationSession?

    init(window: UIWindow) { self.window = window }

    static func number() -> String { (0..<32).map { _ in String(format: "%02x", UInt8.random(in: 0...255)) }.joined() }
    static func hash(_ t: String) -> Data { Data(SHA256.hash(data: Data(t.utf8))) }
    static func hex(_ d: Data) -> String { d.map { String(format: "%02x", $0) }.joined() }
    static func url64(_ d: Data) -> String { d.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "") }

    /// once, whatever happens: a promise the page is waiting on is always answered
    private func done(_ r: [String: Any]) {
        DispatchQueue.main.async {
            guard let f = self.then else { return }
            self.then = nil; self.box = nil; self.page = nil
            f(r)
        }
    }
    private func no(_ why: String) { done(["ok": false, "why": why]) }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { window }
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { window }

    // ── Apple
    func apple(_ f: @escaping ([String: Any]) -> Void) {
        then = f
        let r = ASAuthorizationAppleIDProvider().createRequest()
        r.requestedScopes = []
        r.nonce = SolvaSignIn.hex(SolvaSignIn.hash(nonce))
        let c = ASAuthorizationController(authorizationRequests: [r])
        c.delegate = self
        c.presentationContextProvider = self
        box = c
        c.performRequests()
    }
    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let k = authorization.credential as? ASAuthorizationAppleIDCredential, let d = k.identityToken, let jwt = String(data: d, encoding: .utf8) else { no("fail"); return }
        done(["ok": true, "jwt": jwt, "nonce": nonce, "code": k.authorizationCode.flatMap { String(data: $0, encoding: .utf8) } ?? ""])
    }
    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        no((error as? ASAuthorizationError)?.code == .canceled ? "cancel" : "fail")
    }

    // ── Google, whose own page has to be in Apple's sign-in window: it refuses to open inside an app. The code it hands back is changed for the token here, with a secret made for this press (PKCE), so nothing secret is in the app.
    func google(_ client: String, _ f: @escaping ([String: Any]) -> Void) {
        then = f
        let tail = ".apps.googleusercontent.com"
        guard client.hasSuffix(tail) else { no("fail"); return }
        let scheme = "com.googleusercontent.apps." + client.dropLast(tail.count), back = scheme + ":/oauth2redirect"
        let secret = SolvaSignIn.number(), state = SolvaSignIn.number()
        var u = URLComponents(string: "https://accounts.google.com/o/oauth2/v2/auth")!
        u.queryItems = ["client_id": client, "redirect_uri": back, "response_type": "code", "scope": "openid", "state": state, "prompt": "select_account",
                        "nonce": SolvaSignIn.hex(SolvaSignIn.hash(nonce)), "code_challenge": SolvaSignIn.url64(SolvaSignIn.hash(secret)), "code_challenge_method": "S256"].map { URLQueryItem(name: $0.key, value: $0.value) }
        guard let url = u.url else { no("fail"); return }
        let s = ASWebAuthenticationSession(url: url, callbackURLScheme: scheme) { [weak self] got, err in
            guard let self = self else { return }
            if let e = err as? ASWebAuthenticationSessionError, e.code == .canceledLogin { self.no("cancel"); return }
            let q = got.flatMap { URLComponents(url: $0, resolvingAgainstBaseURL: false)?.queryItems } ?? []
            let v = { (k: String) in q.first { $0.name == k }?.value }
            guard let code = v("code"), v("state") == state else { self.no(v("error") == "access_denied" ? "cancel" : "fail"); return }
            self.change(code, client, back, secret)
        }
        s.presentationContextProvider = self
        page = s
        if !s.start() { no("fail") }
    }
    private func change(_ code: String, _ client: String, _ back: String, _ secret: String) {
        var r = URLRequest(url: URL(string: "https://oauth2.googleapis.com/token")!)
        r.httpMethod = "POST"
        r.timeoutInterval = 20
        r.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        var ok = CharacterSet.alphanumerics
        ok.insert(charactersIn: "-._~")
        r.httpBody = ["client_id": client, "code": code, "code_verifier": secret, "grant_type": "authorization_code", "redirect_uri": back]
            .map { $0.key + "=" + ($0.value.addingPercentEncoding(withAllowedCharacters: ok) ?? "") }.joined(separator: "&").data(using: .utf8)
        URLSession.shared.dataTask(with: r) { d, _, err in
            if err != nil { self.no("net"); return }
            guard let d = d, let j = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any], let jwt = j["id_token"] as? String else { self.no("fail"); return }
            self.done(["ok": true, "jwt": jwt, "nonce": self.nonce, "code": ""])
        }.resume()
    }
}
