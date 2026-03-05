"use client";

import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useAuth";
import { useStoriesByAuthor } from "@/hooks/useStories";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { formatDashboardDate } from "@/utils/date.utils";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import { Edit, Eye, Heart, MessageCircle, Trash2 } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { data: user, isLoading: userLoading } = useUser();
  const { data: stories, isLoading: storiesLoading, refetch } = useStoriesByAuthor(user?.username || "");

  const [activeTab, setActiveTab] = useState<"all" | "published" | "draft">("all");

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    if (user) {
      refetch();
    }
  }, [user, refetch]);

  const storiesList = Array.isArray(stories) ? stories : [];

  const filteredStories = storiesList.filter((story) => {
    if (activeTab === "all") return true;
    return story?.status === activeTab;
  });

  const publishedCount = storiesList.filter((s) => s?.status === "published").length || 0;
  const draftCount = storiesList.filter((s) => s?.status === "draft").length || 0;
  const totalViews = storiesList.reduce((acc, s) => acc + (s?.view_count || 0), 0) || 0;
  const totalLikes = storiesList.reduce((acc, s) => acc + (s?.likes_count || 0), 0) || 0;

  if (userLoading) {
    return (
      <main className="min-h-screen bg-white dark:bg-gray-950">
        <div className="container-medium py-12">
          <LoadingSpinner />
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-white dark:bg-gray-950"
    >
      <Navbar />

      {/* Dashboard Header */}
      <section className="border-b border-gray-100 dark:border-gray-800">
        <div className="container-medium py-8">
          <h1 className="text-3xl font-serif font-bold mb-2">Dashboard Penulis</h1>
          <p className="text-gray-600 dark:text-gray-400">Kelola cerita dan lihat statistik tulisanmu</p>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="py-8 border-b border-gray-100 dark:border-gray-800">
        <div className="container-medium">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg"
            >
              <p className="text-sm text-gray-500 dark:text-gray-500 mb-1">Total Cerita</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{storiesList.length}</p>
            </motion.div>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg"
            >
              <p className="text-sm text-gray-500 dark:text-gray-500 mb-1">Published</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{publishedCount}</p>
            </motion.div>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg"
            >
              <p className="text-sm text-gray-500 dark:text-gray-500 mb-1">Draft</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{draftCount}</p>
            </motion.div>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg"
            >
              <p className="text-sm text-gray-500 dark:text-gray-500 mb-1">Total Views</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalViews}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="border-b border-gray-100 dark:border-gray-800">
        <div className="container-medium">
          <div className="flex gap-8">
            {(["all", "published", "draft"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 capitalize transition-colors ${
                  activeTab === tab
                    ? "border-gray-900 dark:border-white text-gray-900 dark:text-white"
                    : "border-transparent text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                {tab}{" "}
                {tab === "all"
                  ? `(${storiesList.length})`
                  : tab === "published"
                    ? `(${publishedCount})`
                    : `(${draftCount})`}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stories List */}
      <section className="py-8">
        <div className="container-medium">
          {storiesLoading ? (
            <LoadingSpinner />
          ) : filteredStories.length > 0 ? (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.1 },
                },
              }}
              className="space-y-4"
            >
              {filteredStories.map((story: any, index: number) => (
                <motion.div
                  key={story?.id || index}
                  variants={{
                    hidden: { y: 20, opacity: 0 },
                    visible: { y: 0, opacity: 1 },
                  }}
                  className="border border-gray-100 dark:border-gray-800 rounded-lg p-6 hover:border-gray-200 dark:hover:border-gray-700 transition-all"
                >
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div className="flex-1 min-w-[250px]">
                      <div className="flex items-center gap-3 mb-2">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            story?.status === "published"
                              ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                              : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400"
                          }`}
                        >
                          {story?.status === "published" ? "Published" : "Draft"}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-600">
                          {formatDashboardDate(story?.updated_at || "")}
                        </span>
                      </div>

                      <Link href={`/stories/${story?.id}`}>
                        <h3 className="text-xl font-serif font-bold mb-2 hover:text-gray-600 dark:hover:text-gray-300">
                          {story?.title || "Untitled"}
                        </h3>
                      </Link>

                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                        {story?.excerpt || story?.content?.substring(0, 150) + "..." || ""}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-500">
                        <span className="flex items-center gap-1">
                          <Heart className="w-4 h-4" /> {story?.likes_count || 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" /> {story?.comments_count || 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-4 h-4" /> {story?.view_count || 0}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        href={`/stories/${story?.id}/edit`}
                        className="p-2 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/stories/${story?.id}`}
                        className="p-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
                        title="Lihat"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-500 mb-4">
                {activeTab === "all"
                  ? "Kamu belum memiliki cerita."
                  : activeTab === "published"
                    ? "Belum ada cerita yang dipublikasikan."
                    : "Tidak ada draft."}
              </p>
              <Link
                href="/write"
                className="inline-block bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
              >
                ✍️ Tulis Cerita Pertama
              </Link>
            </motion.div>
          )}
        </div>
      </section>
    </motion.main>
  );
}
