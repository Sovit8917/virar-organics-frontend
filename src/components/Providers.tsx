'use client';

import type { ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3500,
            style: { background: '#14301f', color: '#f6f8f1', fontSize: '14px', borderRadius: '10px' },
            success: { iconTheme: { primary: '#e8a317', secondary: '#14301f' } },
          }}
        />
      </CartProvider>
    </AuthProvider>
  );
}
