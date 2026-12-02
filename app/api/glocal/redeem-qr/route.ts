import { createRedeemToken } from '@/lib/mock-data';
import { jamiaFromRequest } from '@/lib/request-student';

export async function POST(request: Request) {
  const jamiaNo = jamiaFromRequest(request);
  return Response.json({
    status: true,
    message: 'Secure QR generated.',
    data: createRedeemToken(jamiaNo),
  });
}
