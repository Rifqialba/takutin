"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useUser, useLogout } from "@/hooks/useAuth";
import { useStoriesByAuthor } from "@/hooks/useStories";
import { useFollowers, useFollowing, useIsFollowing, useFollowUser, useUnfollowUser } from "@/hooks/useFollow";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { formatStoryDate } from "@/utils/date.utils";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// Daftar path yang bukan username
const RESERVED_PATHS = [
  "stories",
  "login",
  "register",
  "dashboard",
  "write",
  "trending",
  "stories/edit",
  "bookmarks",
  "settings",
  "(routes)",
  "favicon.ico",
];

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const logout = useLogout();

  // Ambil username dari URL
  const rawUsername = params.username as string;

  // Decode URL encoding (mengubah %40 menjadi @)
  const decodedUsername = decodeURIComponent(rawUsername);

  // Hapus @ jika ada di awal
  const username = decodedUsername.replace(/^@/, "");

  const tabParam = searchParams.get("tab");

  const { data: currentUser, isLoading: userLoading } = useUser();

  const { data: stories, isLoading: storiesLoading, refetch: refetchStories } = useStoriesByAuthor(username); // Kirim username tanpa @

  const { data: followers, isLoading: followersLoading, refetch: refetchFollowers } = useFollowers(username);

  const { data: following, isLoading: followingLoading, refetch: refetchFollowing } = useFollowing(username);

  const { data: isFollowing, isLoading: followStatusLoading, refetch: refetchStatus } = useIsFollowing(username);

  const followUser = useFollowUser(username);
  const unfollowUser = useUnfollowUser(username);

  const [activeTab, setActiveTab] = useState<"stories" | "followers" | "following">("stories");
  const [isClient, setIsClient] = useState(false);

  // Untuk menghindari hydration mismatch
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (tabParam === "followers") {
      setActiveTab("followers");
    } else if (tabParam === "following") {
      setActiveTab("following");
    } else {
      setActiveTab("stories");
    }
  }, [tabParam]);

  useEffect(() => {
    if (username && !RESERVED_PATHS.includes(username)) {
      refetchStories();
      refetchFollowers();
      refetchFollowing();
      refetchStatus();
    }
  }, [username, refetchStories, refetchFollowers, refetchFollowing, refetchStatus]);

  const handleFollowToggle = async () => {
    if (!currentUser) {
      window.location.href = "/login";
      return;
    }

    try {
      if (isFollowing) {
        await unfollowUser.mutateAsync();
      } else {
        await followUser.mutateAsync();
      }
      refetchStatus();
      refetchFollowers();
      refetchFollowing();
    } catch (error) {
      console.error("Failed to toggle follow:", error);
    }
  };

  const handleLogout = () => {
    logout();
  };

  // Cek apakah ini profil sendiri
  const isOwnProfile = currentUser?.username === username;

  // Debugging
  useEffect(() => {
    if (isClient) {
      console.log("=== PROFILE DEBUG ===");
      console.log("Raw Username:", rawUsername);
      console.log("Decoded Username:", decodedUsername);
      console.log("Final Username (clean):", username);
      console.log("Current User:", currentUser);
      console.log("Is Own Profile:", isOwnProfile);
    }
  }, [isClient, rawUsername, decodedUsername, username, currentUser, isOwnProfile]);

  // Jika ini reserved path, jangan render (akan redirect)
  if (RESERVED_PATHS.includes(username)) {
    router.push(`/${username}`);
    return null;
  }

  if (!username || userLoading) {
    return <LoadingSpinner />;
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300"
    >
      {/* Navbar */}
      <nav className="border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50 transition-colors duration-300">
        <div className="container-medium py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-gray-900 dark:text-white">
            Takutin
          </Link>

          {/* Bagian Kanan Navbar */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle - SELALU TAMPIL */}
            <ThemeToggle />

            {/* Tampilkan hanya setelah client siap */}
            {isClient && (
              <>
                {/* KASUS 1: User BELUM login */}
                {!currentUser && (
                  <Link
                    href="/login"
                    className="text-sm bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-2 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-all ml-2"
                  >
                    Follow
                  </Link>
                )}

                {/* KASUS 2: User SUDAH login */}
                {currentUser && (
                  <>
                    {/* SUBKASUS 2A: Ini profil SENDIRI */}
                    {isOwnProfile ? (
                      <div className="flex items-center gap-2">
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
                          href="/settings"
                          className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-2 transition-colors"
                        >
                          Settings
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="text-sm bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full transition-colors ml-2"
                        >
                          Logout
                        </button>
                      </div>
                    ) : (
                      /* SUBKASUS 2B: Ini profil ORANG LAIN */
                      <button
                        onClick={handleFollowToggle}
                        disabled={followStatusLoading || followUser.isPending || unfollowUser.isPending}
                        className={`text-sm px-4 py-2 rounded-full transition-all ml-2 ${
                          isFollowing
                            ? "border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                            : "bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100"
                        }`}
                      >
                        {followUser.isPending || unfollowUser.isPending
                          ? "Loading..."
                          : isFollowing
                            ? "Following"
                            : "Follow"}
                      </button>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Profile Header - SISANYA TETAP SAMA */}
      <section className="border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 transition-colors duration-300">
        <div className="container-medium py-12">
          <div className="flex items-start gap-8 flex-wrap">
            <div className="w-24 h-24 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 text-3xl">
              {username[0]?.toUpperCase() || "U"}
            </div>

            <div className="flex-1 min-w-[300px]">
              <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">{username}</h1>
              <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-2xl">
                {isOwnProfile && currentUser?.bio ? currentUser.bio : "Penulis cerita horror di Takutin"}
              </p>

              <div className="flex gap-6">
                <button onClick={() => setActiveTab("stories")} className="hover:underline focus:outline-none">
                  <span className="font-bold text-gray-900 dark:text-white">{stories?.length || 0}</span>
                  <span className="text-gray-500 dark:text-gray-500 ml-1">Cerita</span>
                </button>
                <button onClick={() => setActiveTab("followers")} className="hover:underline focus:outline-none">
                  <span className="font-bold text-gray-900 dark:text-white">{followers?.length || 0}</span>
                  <span className="text-gray-500 dark:text-gray-500 ml-1">Pengikut</span>
                </button>
                <button onClick={() => setActiveTab("following")} className="hover:underline focus:outline-none">
                  <span className="font-bold text-gray-900 dark:text-white">{following?.length || 0}</span>
                  <span className="text-gray-500 dark:text-gray-500 ml-1">Mengikuti</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="border-b border-gray-100 dark:border-gray-800">
        <div className="container-medium">
          <div className="flex gap-8">
            {(["stories", "followers", "following"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 capitalize transition-colors ${
                  activeTab === tab
                    ? "border-gray-900 dark:border-white text-gray-900 dark:text-white"
                    : "border-transparent text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Content - Stories Tab */}
      <section className="py-8">
        <div className="container-medium">
          {activeTab === "stories" && (
            <>
              {storiesLoading ? (
                <LoadingSpinner />
              ) : stories && stories.length > 0 ? (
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
                  className="grid gap-6 md:grid-cols-2"
                >
                  {stories.map((story: any) => (
                    <motion.div
                      key={story.id}
                      variants={{
                        hidden: { y: 20, opacity: 0 },
                        visible: { y: 0, opacity: 1 },
                      }}
                    >
                      <Link href={`/stories/${story.id}`}>
                        <article className="card-story h-full">
                          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-500 mb-3">
                            <span>{formatStoryDate(story.created_at)}</span>
                          </div>
                          <h3 className="text-xl font-serif font-bold mb-2 line-clamp-2 text-gray-900 dark:text-white">
                            {story.title}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                            {story.excerpt || story.content?.substring(0, 150) + "..."}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-500">
                            <span>❤️ {story.likes_count || 0}</span>
                            <span>💬 {story.comments_count || 0}</span>
                          </div>
                        </article>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-500 py-12">
                  {isOwnProfile
                    ? "Kamu belum menulis cerita. Mulai menulis sekarang!"
                    : `${username} belum memiliki cerita.`}
                </p>
              )}
            </>
          )}

          {/* Followers Tab */}
          {activeTab === "followers" && (
            <>
              {followersLoading ? (
                <LoadingSpinner />
              ) : followers && followers.length > 0 ? (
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
                  className="grid gap-4"
                >
                  {followers.map((follower: any) => (
                    <motion.div
                      key={follower.id}
                      variants={{
                        hidden: { y: 20, opacity: 0 },
                        visible: { y: 0, opacity: 1 },
                      }}
                    >
                      <Link
                        href={`/@${follower.username}`}
                        className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg transition-colors"
                      >
                        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 font-bold">
                          {follower.username[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">@{follower.username}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-500 line-clamp-1">
                            {follower.bio || "Penulis cerita horror"}
                          </p>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-500 py-12">Belum ada pengikut.</p>
              )}
            </>
          )}

          {/* Following Tab */}
          {activeTab === "following" && (
            <>
              {followingLoading ? (
                <LoadingSpinner />
              ) : following && following.length > 0 ? (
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
                  className="grid gap-4"
                >
                  {following.map((followed: any) => (
                    <motion.div
                      key={followed.id}
                      variants={{
                        hidden: { y: 20, opacity: 0 },
                        visible: { y: 0, opacity: 1 },
                      }}
                    >
                      <Link
                        href={`/@${followed.username}`}
                        className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg transition-colors"
                      >
                        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 font-bold">
                          {followed.username[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">@{followed.username}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-500 line-clamp-1">
                            {followed.bio || "Penulis cerita horror"}
                          </p>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-500 py-12">
                  {isOwnProfile ? "Kamu belum mengikuti siapapun." : `${username} belum mengikuti siapapun.`}
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </motion.main>
  );
}
