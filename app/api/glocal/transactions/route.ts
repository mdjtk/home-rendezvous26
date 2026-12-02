import { getTransactions } from '@/lib/mock-data';
import { jamiaFromRequest } from '@/lib/request-student';

export async function GET(request: Request) {
  return Response.json({ status: true, data: getTransactions(jamiaFromRequest(request)) });
}
