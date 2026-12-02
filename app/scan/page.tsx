'use client';

import { useRouter } from 'next/navigation';
import { QrScanner } from '@/components/QrScanner';
import { dataAPI } from '@/lib/data-api';
import { useAuth } from '@/lib/auth';
import { extractJamiaNo } from '@/lib/qr';
import { usePrototype } from '@/lib/prototype-store';
import { saveStudent } from '@/lib/storage';

export default function ScanPage() {
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const { setGuestMode, updateProfile } = usePrototype();

  async function handleResult(raw: string) {
    const id = extractJamiaNo(raw);
    if (!id) throw new Error('No participant ID found in this code.');

    try {
      const result = await dataAPI.verifyParticipant(id);
      if (result.status && result.token && result.student) {
        saveStudent(result.token, result.student);
        refreshAuth();
        updateProfile({
          jamiaId: result.student.jamiaNo ?? id,
          name: result.student.name,
          campus: result.student.campus,
        });
        setGuestMode(false);
        router.push('/onboarding');
        return;
      }
      throw new Error('Could not verify this card.');
    } catch {
      throw new Error('Could not verify this card. Try again or sign in manually.');
    }
  }

  return (
    <QrScanner
      mapResult={extractJamiaNo}
      demoValue="2025JM122"
      onClose={() => router.push('/welcome')}
      onResult={handleResult}
    />
  );
}
