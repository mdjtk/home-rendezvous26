import { getLeaderboard } from '@/lib/mock-data';

export async function GET() {
  return Response.json({ status: true, data: getLeaderboard() });
}
