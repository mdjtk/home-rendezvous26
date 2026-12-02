import { getRegistrations } from '@/lib/mock-data';
import { jamiaFromRequest } from '@/lib/request-student';

export async function GET(request: Request) {
  const jamiaNo = jamiaFromRequest(request);
  return Response.json({ status: true, data: { eventIds: getRegistrations(jamiaNo) } });
}
