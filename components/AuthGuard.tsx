'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';
import { isOnboardingCompleted } from '@/lib/storage';

type AuthGuardProps = {
  children: ReactNode;
  /** Redirect to /login when there is no saved participant session. */
  requireAuth?: boolean;
  /** Redirect to /onboarding when the participant has not completed it. */
  requireOnboarding?: boolean;
};

/**
 * Route guard matching the Expo app's root-navigation rules.
 * Opt-in so the public/guest prototype screens stay reachable.
 */
export function AuthGuard({
  children,
  requireAuth = false,
  requireOnboarding = false,
}: AuthGuardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, loading, student } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (requireAuth && !isAuthenticated) {
      router.replace('/login');
      return;
    }

    if (requireOnboarding && isAuthenticated && !isOnboardingCompleted(student)) {
      if (pathname !== '/onboarding') router.replace('/onboarding');
    }
  }, [
    loading,
    isAuthenticated,
    requireAuth,
    requireOnboarding,
    student,
    pathname,
    router,
  ]);

  return <>{children}</>;
}
