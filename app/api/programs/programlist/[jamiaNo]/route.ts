import { getMyPrograms } from '@/lib/mock-data';

type Context = { params: Promise<{ jamiaNo: string }> };

export async function GET(_request: Request, context: Context) {
  const { jamiaNo } = await context.params;
  return Response.json({ success: true, data: getMyPrograms(jamiaNo) });
}
