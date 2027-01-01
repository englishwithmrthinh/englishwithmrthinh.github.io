// Gửi thông báo đẩy (Web Push): mã hoá aes128gcm (RFC 8291) và chữ ký VAPID (RFC 8292), chỉ dùng WebCrypto.
const te = new TextEncoder(), S = crypto.subtle;
const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const giai = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const noi = (...a) => { const o = new Uint8Array(a.reduce((t, x) => t + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
async function hmac(k, d) { return new Uint8Array(await S.sign('HMAC', await S.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), d)); }

// Chỉ gửi tới máy chủ thông báo của các hãng trình duyệt
export function diaChiDung(u) {
  try { const x = new URL(u); return x.protocol === 'https:' && !x.port && /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(x.hostname); } catch { return false; }
}
export async function taoKhoaDay() {
  const k = await S.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return JSON.stringify({ cong: b64u(await S.exportKey('raw', k.publicKey)), rieng: await S.exportKey('jwk', k.privateKey) });
}
export async function maHoa(dk, chu) {
  const may = giai(dk.p256dh), auth = giai(dk.auth), muoi = crypto.getRandomValues(new Uint8Array(16));
  const k = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), minh = new Uint8Array(await S.exportKey('raw', k.publicKey));
  const chung = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', may, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, k.privateKey, 256));
  const ikm = await hmac(await hmac(auth, chung), noi(te.encode('WebPush: info\0'), may, minh, new Uint8Array([1])));
  const prk = await hmac(muoi, ikm);
  const cek = (await hmac(prk, te.encode('Content-Encoding: aes128gcm\0\x01'))).slice(0, 16), nonce = (await hmac(prk, te.encode('Content-Encoding: nonce\0\x01'))).slice(0, 12);
  const ma = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv: nonce }, await S.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), noi(te.encode(chu), new Uint8Array([2]))));
  return noi(muoi, new Uint8Array([0, 0, 16, 0, 65]), minh, ma);
}
export async function chuKy(endpoint, khoa, lienHe) {
  const k = JSON.parse(khoa), dau = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64u(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: lienHe })));
  const ky = await S.sign({ name: 'ECDSA', hash: 'SHA-256' }, await S.importKey('jwk', k.rieng, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), te.encode(dau));
  return 'vapid t=' + dau + '.' + b64u(ky) + ', k=' + k.cong;
}
// Trả mã trả lời của máy chủ thông báo (201 là nhận; 404, 410 là máy đã tắt thông báo)
export async function guiDay(dk, noiDung, khoa, lienHe) {
  if (!diaChiDung(dk.endpoint)) return 400;
  try {
    const r = await fetch(dk.endpoint, { method: 'POST', redirect: 'error', headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high', Authorization: await chuKy(dk.endpoint, khoa, lienHe) }, body: await maHoa(dk, JSON.stringify(noiDung)) });
    if (r.status >= 300) console.log('thông báo đẩy', r.status, (await r.text()).slice(0, 200));
    return r.status;
  } catch (e) { console.log('thông báo đẩy lỗi', e.message); return 0; }
}
