'use client';

import { ThemeProvider as NextThemes } from 'next-themes';
import type { ReactNode } from 'react';

// Follows the OS by default. A visitor's own pick is kept in localStorage on their device only; the server never
// sees it. next-themes writes a small inline script that sets the class before paint (no white flash); the docs
// build hashes it into the CSP like every other inline script.
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem storageKey="envpreflight-theme" disableTransitionOnChange>
      {children}
    </NextThemes>
  );
}
