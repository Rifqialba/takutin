import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-serif font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-4">Halaman Tidak Ditemukan</h2>
        <p className="text-gray-600 mb-8">
          Maaf, halaman yang kamu cari tidak ada atau telah dipindahkan.
        </p>
        <Link 
          href="/" 
          className="bg-gray-900 text-white px-6 py-3 rounded-full hover:bg-gray-800 transition-colors"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}