"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser, useLogout } from "@/hooks/useAuth";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Home, BookOpen, PenSquare, Bookmark, User, LogOut, Settings, LayoutDashboard } from "lucide-react";

interface NavbarProps {
  showBackButton?: boolean;
  backUrl?: string;
  backTitle?: string;
}

export default function Navbar({ showBackButton = false, backUrl = "/", backTitle = "Kembali" }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: user } = useUser();
  const logout = useLogout();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  const navLinks = [
    { href: "/stories", label: "Cerita", icon: BookOpen },
    ...(user
      ? [
          { href: "/write", label: "Tulis", icon: PenSquare },
          { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { href: "/bookmarks", label: "Favorit", icon: Bookmark },
          { href: `/@${user.username}`, label: "Profile", icon: User },
          { href: "/settings", label: "Settings", icon: Settings },
        ]
      : [
          { href: "/login", label: "Masuk", icon: User },
          { href: "/register", label: "Daftar", icon: User },
        ]),
  ];

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="border-b border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-gray-950/90 backdrop-blur sticky top-0 z-50">
        <div className="container-medium py-3 flex justify-between items-center">
          {/* Logo dan Back Button */}
          <div className="flex items-center gap-4">
            {showBackButton ? (
              <Link
                href={backUrl}
                className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <span className="text-lg">←</span>
                <span className="hidden sm:inline">{backTitle}</span>
              </Link>
            ) : (
              <h1 className="text-xl sm:text-2xl font-bold">
                <Link href="/" className="hover:opacity-80 transition-opacity">
                  Takutin
                </Link>
              </h1>
            )}
          </div>

          {/* Desktop Menu - Tengah */}
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
            <Link href="/stories" className="hover:text-gray-900 dark:hover:text-white transition-colors">
              Cerita
            </Link>
          </div>

          {/* Desktop Right */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/write"
                  className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-2 rounded-full text-sm hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
                >
                  ✍️ Tulis
                </Link>
                <Link
                  href="/dashboard"
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-2 transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/bookmarks"
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-2 transition-colors"
                >
                  Favorit
                </Link>
                <Link
                  href={`/@${user.username}`}
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-2 transition-colors"
                >
                  Profile
                </Link>
                <Link
                  href="/settings"
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-2 transition-colors"
                >
                  Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-2 transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-2 rounded-full text-sm hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button onClick={() => setIsOpen(true)} className="md:hidden">
            <Menu size={26} className="text-gray-900 dark:text-white" />
          </button>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 bg-black/40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ x: 300 }}
              animate={{ x: 0 }}
              exit={{ x: 300 }}
              transition={{ type: "tween" }}
              className="w-80 bg-white dark:bg-gray-950 p-6 shadow-xl flex flex-col"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Menu</h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                >
                  <X size={24} className="text-gray-900 dark:text-white" />
                </button>
              </div>

              {/* User Info (if logged in) */}
              {user && (
                <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-700 dark:text-gray-300 font-bold">
                      {user.username[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{user.username}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 truncate">{user.email}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div className="flex-1 space-y-2">
                <Link
                  href="/stories"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <BookOpen className="w-5 h-5" />
                  <span>Cerita</span>
                </Link>

                {user ? (
                  <>
                    <Link
                      href="/write"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <PenSquare className="w-5 h-5" />
                      <span>Tulis Cerita</span>
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <LayoutDashboard className="w-5 h-5" />
                      <span>Dashboard</span>
                    </Link>
                    <Link
                      href="/bookmarks"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <Bookmark className="w-5 h-5" />
                      <span>Favorit</span>
                    </Link>
                    <Link
                      href={`/@${user.username}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <User className="w-5 h-5" />
                      <span>Profile</span>
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <Settings className="w-5 h-5" />
                      <span>Settings</span>
                    </Link>

                    <hr className="my-2 border-gray-200 dark:border-gray-800" />

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 p-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <User className="w-5 h-5" />
                      <span>Masuk</span>
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
                    >
                      <User className="w-5 h-5" />
                      <span>Daftar</span>
                    </Link>
                  </>
                )}

                <hr className="my-2 border-gray-200 dark:border-gray-800" />

                <div className="p-3">
                  <ThemeToggle />
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
