import { registerDeviceToken } from '@/lib/mock-data';

export async function POST() {
  registerDeviceToken();
  return Response.json({ success: true, message: 'Device token registered (demo).' });
}
