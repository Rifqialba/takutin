"use client";

import { useBookmarks } from "@/hooks/useBookmarks";
import { useUser } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import StoryCard from "@/components/ui/StoryCard";
import { Bookmark } from "lucide-react";

export default function BookmarksPage() {
  const router = useRouter();
  const { data: user, isLoading: userLoading } = useUser();
  const { data: bookmarks, isLoading: bookmarksLoading } = useBookmarks();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  if (userLoading || bookmarksLoading) {
    return (
      <main className="min-h-screen bg-white dark:bg-gray-950">
        <div className="container-medium py-12">
          <LoadingSpinner />
        </div>
      </main>
    );
  }

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* Header */}
      <section className="border-b border-gray-100 dark:border-gray-800">
        <div className="container-medium py-12">
          <h1 className="text-3xl sm:text-4xl font-serif mb-4 flex items-center gap-2">
            <Bookmark className="w-8 h-8" />
            Cerita Tersimpan
          </h1>
          <p className="text-gray-600 dark:text-gray-400">{bookmarks?.length || 0} cerita yang kamu simpan</p>
        </div>
      </section>

      {/* Bookmarks List */}
      <section className="py-12">
        <div className="container-medium">
          {bookmarks && bookmarks.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {bookmarks.map((story, index) => (
                <StoryCard key={story.id} story={story} index={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-gray-500 dark:text-gray-500 mb-4">Belum ada cerita yang disimpan</p>
              <Link
                href="/stories"
                className="inline-block bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
              >
                Jelajahi Cerita
              </Link>
            </div>
          )}
        </div>
      </section>
    </motion.main>
  );
}
