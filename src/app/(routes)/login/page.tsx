'use client';

import { useState } from 'react';
import { useLogin } from '@/hooks/useAuth';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const loadingToast = toast.loading('Memproses login...');

    try {
      await login.mutateAsync({ email, password });
      
      toast.dismiss(loadingToast);
      toast.success('Login berhasil! Selamat datang kembali.', {
        icon: '👋',
      });
      
      setTimeout(() => {
        router.push('/');
        router.refresh();
      }, 1000);
      
    } catch (err: any) {
      toast.dismiss(loadingToast);
      toast.error(err.response?.data?.message || 'Login gagal');
    }
  };

  return (
    <motion.main 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center py-12 transition-colors duration-300"
    >
      <div className="container-medium max-w-md">
        {/* Navbar Sederhana */}
        <nav className="absolute top-0 left-0 right-0 p-4">
          <div className="container-medium flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-gray-900 dark:text-white">
              Takutin
            </Link>
            <ThemeToggle />
          </div>
        </nav>

        <motion.div 
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, duration: 0.2 }}
          className="bg-white dark:bg-gray-900 p-8 rounded-lg border border-gray-100 dark:border-gray-800 shadow-sm"
        >
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold mt-6 text-gray-900 dark:text-white">Masuk ke akunmu</h1>
            <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
              Selamat datang kembali! Lanjutkan membaca cerita horror.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 transition-colors text-gray-900 dark:text-white"
                placeholder="contoh@email.com"
              />
            </motion.div>

            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.25 }}
            >
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 transition-colors text-gray-900 dark:text-white"
                placeholder="••••••••"
              />
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={login.isPending}
              className="w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-3 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {login.isPending ? 'Memproses...' : 'Masuk'}
            </motion.button>
          </form>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center text-sm text-gray-500 dark:text-gray-500 mt-6"
          >
            Belum punya akun?{' '}
            <Link href="/register" className="text-gray-900 dark:text-white font-medium hover:underline">
              Daftar
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </motion.main>
  );
}