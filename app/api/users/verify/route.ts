import { findStudent, tokenForStudent } from '@/lib/mock-data';

export async function POST(request: Request) {
  let jamiaNo = '';
  try {
    const body: unknown = await request.json();
    if (typeof body === 'object' && body !== null) {
      const raw = (body as { jamiaNo?: unknown }).jamiaNo;
      if (typeof raw === 'string') jamiaNo = raw.trim().toUpperCase();
    }
  } catch {
    return Response.json({ status: false, message: 'Invalid request body.' }, { status: 400 });
  }

  const student = findStudent(jamiaNo);
  if (!student) {
    return Response.json(
      { status: false, message: 'Participant not found. Check the ID and try again.' },
      { status: 404 },
    );
  }

  return Response.json({
    status: true,
    message: `Welcome, ${student.name}`,
    token: tokenForStudent(student.jamiaNo),
    student,
  });
}
