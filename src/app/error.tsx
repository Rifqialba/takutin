'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error ke service monitoring (opsional)
    console.error('Application error:', error);
  }, [error]);

  return (
    <main className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center max-w-md px-4">
        <h1 className="text-6xl font-serif font-bold text-gray-900 mb-4">⚠️</h1>
        <h2 className="text-2xl font-semibold mb-4">Ada yang Tidak Beres</h2>
        <p className="text-gray-600 mb-8">
          Maaf, terjadi kesalahan. Tim kami sudah mendapat notifikasi dan akan segera memperbaikinya.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={reset}
            className="bg-gray-900 text-white px-6 py-3 rounded-full hover:bg-gray-800 transition-colors"
          >
            Coba Lagi
          </button>
          <Link 
            href="/" 
            className="border border-gray-300 px-6 py-3 rounded-full hover:border-gray-400 transition-colors"
          >
            Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}