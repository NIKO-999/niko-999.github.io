/* TURNS SIGN IN WITH APPLE ON FOR THE APP'S OWN ID, once, with the App Store Connect key the build already has. Safe to run every time: when it is already on, nothing is sent.
   It reads and writes that one permission of that one App ID, and prints no key. */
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
const on = async () => (await ask('bundleIds/' + app.id + '/bundleIdCapabilities')).data.some((x) => x.attributes.capabilityType === 'APPLE_ID_AUTH');
if (await on()) console.log('Sign in with Apple is already on');
else {
  await ask('bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: 'APPLE_ID_AUTH', settings: [{ key: 'APPLE_ID_AUTH_APP_CONSENT', options: [{ key: 'PRIMARY_APP_CONSENT' }] }] }, relationships: { bundleId: { data: { type: 'bundleIds', id: app.id } } } } });
  if (!await on()) { console.error('Apple took it, but it is not on'); process.exit(1); }
  console.log('Sign in with Apple is on now');
}
