"use client";

import { useState } from "react";
import { useRegister } from "@/hooks/useAuth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function RegisterPage() {
  const router = useRouter();
  const register = useRegister();

  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    bio: "", 
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Password tidak cocok");
      return;
    }

    const loadingToast = toast.loading("Mendaftarkan akun...");

    try {
      await register.mutateAsync({
        email: formData.email,
        username: formData.username,
        password: formData.password,
        bio: formData.bio, 
      });

      toast.dismiss(loadingToast);
      toast.success("Registrasi berhasil! Silakan login.", {
        duration: 3000,
        icon: "🎉",
      });

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: any) {
      toast.dismiss(loadingToast);
      toast.error(err.response?.data?.message || "Registrasi gagal");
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
            <h1 className="text-2xl font-bold mt-6 text-gray-900 dark:text-white">Daftar akun baru</h1>
            <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">Mulai menulis dan membaca cerita horror.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 transition-colors text-gray-900 dark:text-white"
                placeholder="contoh@email.com"
              />
            </motion.div>

            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.25 }}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                minLength={3}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 transition-colors text-gray-900 dark:text-white"
                placeholder="penulis_horror"
              />
            </motion.div>

            {/* TAMBAHKAN BIO */}
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.27 }}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Bio <span className="text-gray-400 text-xs">(opsional)</span>
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows={2}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 transition-colors text-gray-900 dark:text-white resize-none"
                placeholder="Ceritakan sedikit tentang dirimu..."
              />
            </motion.div>

            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 transition-colors text-gray-900 dark:text-white"
                placeholder="••••••••"
              />
            </motion.div>

            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Konfirmasi Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 transition-colors text-gray-900 dark:text-white"
                placeholder="••••••••"
              />
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={register.isPending}
              className="w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-3 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {register.isPending ? "Memproses..." : "Daftar"}
            </motion.button>
          </form>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center text-sm text-gray-500 dark:text-gray-500 mt-6"
          >
            Sudah punya akun?{" "}
            <Link href="/login" className="text-gray-900 dark:text-white font-medium hover:underline">
              Masuk
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </motion.main>
  );
}
