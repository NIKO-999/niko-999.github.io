/* TURNS A PERMISSION ON FOR THE APP'S OWN ID, once, with the App Store Connect key the build already has: node signin-cap.mjs signin, node signin-cap.mjs icloud. Safe to run every time: when it is already on, nothing is sent.
   It reads and writes that one permission of that one App ID, and prints no key. iCloud's needs no container: the backup uses the key-value store, which comes with the permission. */
import { createPrivateKey, sign } from 'node:crypto';
const { BUNDLE_ID, KEY_ID, ISSUER_ID, P8 } = process.env, API = 'https://api.appstoreconnect.apple.com/v1/';
const e = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), now = Math.floor(Date.now() / 1000);
const head = e({ alg: 'ES256', kid: KEY_ID, typ: 'JWT' }) + '.' + e({ iss: ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' });
const jwt = head + '.' + sign('sha256', Buffer.from(head), { key: createPrivateKey(P8), dsaEncoding: 'ieee-p1363' }).toString('base64url');
const ask = async (path, body) => {
  const r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + jwt, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }), j = await r.json().catch(() => ({}));
  if (!r.ok) { console.error('Apple said ' + r.status + ': ' + (j.errors || []).map((x) => x.title + '. ' + x.detail).join(' ')); process.exit(1); }
  return j;
};
/* the filter also finds IDs that only begin with it, the widgets' and the Watch's among them */
const app = (await ask('bundleIds?limit=200&filter[identifier]=' + encodeURIComponent(BUNDLE_ID))).data.find((x) => x.attributes.identifier === BUNDLE_ID);
if (!app) { console.error('Apple has no App ID for this app'); process.exit(1); }
const [type, name, setting, option] = { signin: ['APPLE_ID_AUTH', 'Sign in with Apple', 'APPLE_ID_AUTH_APP_CONSENT', 'PRIMARY_APP_CONSENT'], icloud: ['ICLOUD', 'iCloud', 'ICLOUD_VERSION', 'XCODE_6'] }[process.argv[2] || 'signin'];
const on = async () => (await ask('bundleIds/' + app.id + '/bundleIdCapabilities')).data.some((x) => x.attributes.capabilityType === type);
if (await on()) console.log(name + ' is already on');
else {
  await ask('bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: type, settings: [{ key: setting, options: [{ key: option }] }] }, relationships: { bundleId: { data: { type: 'bundleIds', id: app.id } } } } });
  if (!await on()) { console.error('Apple took it, but it is not on'); process.exit(1); }
  console.log(name + ' is on now');
}
