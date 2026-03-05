"use client";

import { QueryProvider } from "@/components/providers/QueryProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import SplashScreen from "@/components/SplashScreen";

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    // Cek apakah user sudah pernah mengunjungi web
    const hasVisited = localStorage.getItem("takutin-has-visited");

    if (!hasVisited) {
      // First time visitor
      setShowSplash(true);
      localStorage.setItem("takutin-has-visited", "true");

      // Auto hide splash setelah 2.5 detik
      const timer = setTimeout(() => {
        setShowSplash(false);
      }, 5100);

      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <ThemeProvider>
      <QueryProvider>
        <ToastProvider />

        {/* Splash Screen */}
        <AnimatePresence mode="wait">{showSplash && <SplashScreen />}</AnimatePresence>

        {/* Main Content - Muncul setelah splash selesai */}
        <AnimatePresence mode="wait">
          {!showSplash && (
            <motion.div
              key={pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="min-h-screen"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </QueryProvider>
    </ThemeProvider>
  );
}
