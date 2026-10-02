const VERSION = 'v1';

function base64urlEncode(str: string): string {
  return btoa(str)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64urlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = base64.length % 4;
  if (pad) base64 += '='.repeat(4 - pad);
  return atob(base64);
}

export function encodeShareCode(appState: unknown, tunePages: unknown): string {
  try {
    const payload = { v: VERSION, a: appState, t: tunePages };
    const json = JSON.stringify(payload);
    return VERSION + '.' + base64urlEncode(json);
  } catch (e) {
    throw new Error('Failed to encode share code');
  }
}

export function decodeShareCode(code: string): { appState: unknown; tunePages: unknown } {
  try {
    const [version, encoded] = code.split('.', 2);
    if (!version || !encoded) throw new Error('Invalid format');
    if (version !== VERSION) throw new Error('Unsupported version: ' + version);
    const json = base64urlDecode(encoded);
    const payload = JSON.parse(json);
    if (!payload || payload.v !== VERSION) throw new Error('Version mismatch');
    return { appState: payload.a, tunePages: payload.t };
  } catch (e) {
    throw new Error('Failed to decode share code');
  }
}
