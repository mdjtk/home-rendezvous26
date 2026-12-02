/**
 * What a scanned pass can contain.
 *
 * The printed cards carry a bare Jamia number (`2025JM122`), but QR scanners
 * happily return whatever is encoded — a card URL
 * (`https://rendezvous26.in/card?jamiaNo=2025JM122`), a JSON blob
 * (`{"jamiaNo":"2025JM122"}`) or the same value with stray whitespace.
 *
 * The dummy `/api/users/verify` handler only accepts the bare number, so the
 * scanned text is reduced to the number here before the request is made.
 * Extraction only unwraps; whether the number is allowed in is still decided
 * by the endpoint.
 */

const ID_KEYS = ['jamiaNo', 'jamia_no', 'jamia', 'id', 'studentId', 'student_id'];

/** Looks like a Jamia number: digits, letters and dashes. */
const ID_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,31}$/i;

function fromJson(raw: string): string | null {
  const text = raw.trim();
  if (!text.startsWith('{')) return null;

  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object') return null;

    for (const key of ID_KEYS) {
      const value = (parsed as Record<string, unknown>)[key];
      if (typeof value === 'string' && ID_PATTERN.test(value.trim())) {
        return value.trim();
      }
    }
  } catch {
    return null;
  }

  return null;
}

function fromUrl(raw: string): string | null {
  const text = raw.trim();
  if (!text.includes('?') && !/^[a-z]+:\/\//i.test(text)) return null;

  for (const key of ID_KEYS) {
    const match = new RegExp(`[?&]${key}=([^&#]+)`, 'i').exec(text);
    if (!match) continue;

    let value = match[1];

    try {
      value = decodeURIComponent(value);
    } catch {
      // Keep the raw value; the endpoint will reject it if it is garbage.
    }

    if (ID_PATTERN.test(value.trim())) return value.trim();
  }

  return null;
}

/**
 * The Jamia number inside a scanned pass, or the trimmed text when it cannot be
 * unwrapped (so the endpoint can reject it with a real message).
 */
export function extractJamiaNo(raw: unknown): string {
  const text = String(raw ?? '').trim();

  if (!text) return '';

  const unwrapped = fromJson(text) ?? fromUrl(text);

  return (unwrapped ?? text).trim();
}
