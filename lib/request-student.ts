import { DEFAULT_JAMIA_NO, studentFromToken } from './mock-data';

/** Resolve the acting participant from the Bearer token, with a demo fallback. */
export function jamiaFromRequest(request: Request): string {
  const header = request.headers.get('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7).trim() : null;
  return studentFromToken(token)?.jamiaNo ?? DEFAULT_JAMIA_NO;
}
