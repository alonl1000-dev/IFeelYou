// Agora AccessToken2 ("007…") for RTC, built with Web Crypto so it runs on Workers.
const enc = new TextEncoder();

class Buf {
  constructor() { this.parts = []; }
  u16(v) { const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, v, true); this.parts.push(b); return this; }
  u32(v) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, v >>> 0, true); this.parts.push(b); return this; }
  bytes(b) { this.u16(b.length); this.parts.push(b); return this; }
  str(s) { return this.bytes(enc.encode(s)); }
  raw(b) { this.parts.push(b); return this; }
  pack() {
    const out = new Uint8Array(this.parts.reduce((n, p) => n + p.length, 0));
    let o = 0;
    for (const p of this.parts) { out.set(p, o); o += p.length; }
    return out;
  }
}

async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, msg));
}

async function deflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function toBase64(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

// Publisher token (join + publish audio/video/data) for one uid in one channel, valid for `ttl` seconds.
export async function buildRtcToken(appId, appCert, channel, uid, ttl) {
  const issueTs = Math.floor(Date.now() / 1000);
  const salt = Math.floor(Math.random() * 99999999) + 1;
  const privileges = new Buf().u16(4);
  for (const p of [1, 2, 3, 4]) privileges.u16(p).u32(ttl);
  const service = new Buf().u16(1).raw(privileges.pack()).str(channel).str(String(uid)).pack();
  const data = new Buf().str(appId).u32(issueTs).u32(ttl).u32(salt).u16(1).raw(service).pack();

  const hh = await hmac(new Buf().u32(issueTs).pack(), enc.encode(appCert));
  const signing = await hmac(new Buf().u32(salt).pack(), hh);
  const signature = await hmac(signing, data);
  const content = new Buf().bytes(signature).raw(data).pack();
  return "007" + toBase64(await deflate(content));
}