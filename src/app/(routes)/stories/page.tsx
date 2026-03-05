"use client";

import { useStories } from "@/hooks/useStories";
import { useUser } from "@/hooks/useAuth";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import StoryCard from "@/components/ui/StoryCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function StoriesPage() {
  const [page, setPage] = useState(1);
  const { data: storiesData, isLoading, refetch } = useStories(page, 9);
  const { data: user } = useUser();

  useEffect(() => {
    refetch();
  }, [page, refetch]);

  const stories = storiesData?.data || [];
  const meta = storiesData?.meta;

  const totalPages = meta?.totalPages || 1;
  const currentPage = meta?.page || 1;

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* HEADER */}
      <section className="border-b border-gray-100 dark:border-gray-800">
        <div className="container-medium py-12">
          <h1 className="text-3xl sm:text-4xl font-serif mb-4">Semua Cerita</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Menampilkan {stories.length} dari {meta?.total || 0} cerita
          </p>
        </div>
      </section>

      {/* STORIES GRID */}
      <section className="py-12">
        <div className="container-medium">
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                <div key={i} className="card-story animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div>
                  <div className="h-6 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              ))}
            </div>
          ) : stories.length > 0 ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {stories.map((story, index) => (
                  <StoryCard key={story.id} story={story} index={index} />
                ))}
              </div>

              {/* PAGINATION */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-12">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="p-2 rounded-full border border-gray-300 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <ChevronLeft size={20} />
                  </button>

                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Halaman {currentPage} dari {totalPages}
                  </span>

                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-full border border-gray-300 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-500 py-12">
              Belum ada cerita. Jadilah yang pertama menulis!
            </p>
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
