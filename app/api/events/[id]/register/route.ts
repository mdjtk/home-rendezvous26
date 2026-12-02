import { registerForEvent, unregisterFromEvent } from '@/lib/mock-data';
import { jamiaFromRequest } from '@/lib/request-student';

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const { id } = await context.params;
  const jamiaNo = jamiaFromRequest(request);
  if (!registerForEvent(jamiaNo, id)) {
    return Response.json({ status: false, message: 'Event not found.' }, { status: 404 });
  }
  return Response.json({ status: true, message: 'Registered successfully.' });
}

export async function DELETE(request: Request, context: Context) {
  const { id } = await context.params;
  const jamiaNo = jamiaFromRequest(request);
  unregisterFromEvent(jamiaNo, id);
  return Response.json({ status: true, message: 'Registration cancelled.' });
}
