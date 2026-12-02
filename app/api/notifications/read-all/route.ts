import { markAllNotificationsRead } from '@/lib/mock-data';

export async function POST() {
  markAllNotificationsRead();
  return Response.json({ status: true, message: 'All notifications marked as read.' });
}
