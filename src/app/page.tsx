"use client";

import { useStories, useTrendingStories } from "@/hooks/useStories";
import { useUser } from "@/hooks/useAuth";
import { formatStoryDate } from "@/utils/date.utils";
import Link from "next/link";
import { useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import StoryCard from "@/components/ui/StoryCard";
import { StorySkeleton, TrendingSkeleton } from "@/components/ui/StorySkeleton";

export default function Home() {
  const { data: storiesData, isLoading: storiesLoading, refetch: refetchStories } = useStories(1, 6);
  const { data: trendingStories, isLoading: trendingLoading } = useTrendingStories(3);
  const { data: user, refetch: refetchUser } = useUser();

  useEffect(() => {
    refetchUser();
    refetchStories();
  }, [refetchUser, refetchStories]);

  const stories = storiesData?.data || [];
  const trending = trendingStories || [];

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100"
    >
      <Navbar />

      {/* HERO */}
      <section className="border-b border-gray-100 dark:border-gray-800">
        <div className="container-medium py-14 sm:py-20">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif mb-6">
            Cerita horror dari
            <br />
            berbagai penulis
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mb-8">
            Temukan kisah-kisah 'seram' yang ditulis berdasarkan pengalaman nyata, imajinasi liar, atau bahkan mimpi
            buruk penulisnya. Setiap cerita adalah pintu menuju dunia yang penuh misteri dan ketegangan.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/stories"
              className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-full text-center hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
            >
              Baca Cerita
            </Link>
            <Link
              href={user ? "/write" : "/register"}
              className="border border-gray-300 dark:border-gray-700 px-6 py-3 rounded-full text-center hover:border-gray-400 dark:hover:border-gray-600 transition-all"
            >
              Mulai Menulis
            </Link>
          </div>
        </div>
      </section>

      {/* TRENDING */}
      {trending.length > 0 && (
        <section className="py-12 sm:py-16 bg-gray-50 dark:bg-gray-900">
          <div className="container-medium">
            <h2 className="text-2xl sm:text-3xl font-serif mb-8">🔥 Trending Minggu Ini</h2>

            {trendingLoading ? (
              <TrendingSkeleton />
            ) : (
              <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {trending.map((story, index) => (
                  <StoryCard key={story.id} story={story} index={index} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* CERITA TERBARU */}
      <section className="py-12 sm:py-16">
        <div className="container-medium">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-serif">📖 Cerita Terbaru</h2>
            <Link
              href="/stories"
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Lihat Semua →
            </Link>
          </div>

          {storiesLoading ? (
            <StorySkeleton />
          ) : (
            <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((story, index) => (
                <StoryCard key={story.id} story={story} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-100 dark:border-gray-800 py-8">
        <div className="container-medium text-sm text-gray-500">© 2026 Takutin. Cerita horror untuk semua.</div>
      </footer>
    </motion.main>
  );
}
