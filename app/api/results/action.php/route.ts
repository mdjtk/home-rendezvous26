import { getProgramWinners } from '@/lib/mock-data';

export async function GET(request: Request) {
  const program = new URL(request.url).searchParams.get('program') ?? '';
  return Response.json({ success: true, data: getProgramWinners(program) });
}
