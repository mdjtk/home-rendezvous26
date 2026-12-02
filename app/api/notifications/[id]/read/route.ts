import { markNotificationRead } from '@/lib/mock-data';

type Context = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, context: Context) {
  const { id } = await context.params;
  if (!markNotificationRead(id)) {
    return Response.json({ status: false, message: 'Notification not found.' }, { status: 404 });
  }
  return Response.json({ status: true, message: 'Marked as read.' });
}
