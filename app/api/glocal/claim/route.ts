import { claimPointActivity } from '@/lib/mock-data';
import { jamiaFromRequest } from '@/lib/request-student';

export async function POST(request: Request) {
  const jamiaNo = jamiaFromRequest(request);
  let activityId = '';
  try {
    const body: unknown = await request.json();
    if (typeof body === 'object' && body !== null) {
      const raw = (body as { activityId?: unknown }).activityId;
      if (typeof raw === 'string') activityId = raw;
    }
  } catch {
    return Response.json({ status: false, message: 'Invalid request body.' }, { status: 400 });
  }

  const result = claimPointActivity(jamiaNo, activityId);
  if (!result.ok) {
    return Response.json({ status: false, message: result.message }, { status: 400 });
  }
  return Response.json({ status: true, message: result.message, data: { points: result.points } });
}
