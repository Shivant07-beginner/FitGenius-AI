
import React, { ReactNode } from 'react';
import { AuthProvider } from '@/context/AuthContext';

export default function RootProvider({
  children,
}: {
  children: ReactNode;
}) {
  return <AuthProvider>{children}</AuthProvider>;
}
