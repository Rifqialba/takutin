"use client";

import { useParams } from "next/navigation";
import { useStory, useLikeStory } from "@/hooks/useStories";
import { useComments, useAddComment, useDeleteComment } from "@/hooks/useComments";
import { useUser } from "@/hooks/useAuth";
import { useIsBookmarked, useAddBookmark, useRemoveBookmark } from "@/hooks/useBookmarks";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { formatStoryDate, formatCommentDate } from "@/utils/date.utils";
import Navbar from "@/components/layout/Navbar";
import { Heart, Bookmark, MessageCircle, Eye } from "lucide-react";

export default function StoryDetailPage() {
  const params = useParams();
  const storyId = params.id as string;
  const queryClient = useQueryClient();

  const { data: story, isLoading: storyLoading, error: storyError, refetch: refetchStory } = useStory(storyId);
  const { data: comments, isLoading: commentsLoading, refetch: refetchComments } = useComments(storyId);
  const { data: user } = useUser(); // Ini bisa undefined (tidak login)

  // Hooks ini hanya akan aktif jika user login
  const { data: isBookmarked, refetch: refetchBookmark } = useIsBookmarked(storyId);
  const likeStory = useLikeStory();
  const addComment = useAddComment(storyId);
  const deleteComment = useDeleteComment(storyId);
  const addBookmark = useAddBookmark();
  const removeBookmark = useRemoveBookmark();

  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    refetchStory();
    refetchComments();
    if (user) {
      refetchBookmark();
    }
  }, [refetchStory, refetchComments, refetchBookmark, storyId, user]);

  const handleLike = async () => {
    if (!user) {
      window.location.href = "/login?redirect=" + encodeURIComponent(`/stories/${storyId}`);
      return;
    }

    try {
      await likeStory.mutateAsync(storyId);
      refetchStory();
    } catch (error) {
      console.error("Failed to like story:", error);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      window.location.href = "/login?redirect=" + encodeURIComponent(`/stories/${storyId}`);
      return;
    }

    try {
      if (isBookmarked) {
        await removeBookmark.mutateAsync(storyId);
      } else {
        await addBookmark.mutateAsync(storyId);
      }
      refetchBookmark();
    } catch (error) {
      console.error("Failed to toggle bookmark:", error);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      window.location.href = "/login?redirect=" + encodeURIComponent(`/stories/${storyId}`);
      return;
    }

    if (!commentText.trim()) return;

    setIsSubmitting(true);
    try {
      await addComment.mutateAsync(commentText);
      setCommentText("");
      refetchComments();
      refetchStory();
    } catch (error) {
      console.error("Failed to add comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Hapus komentar ini?")) return;

    try {
      await deleteComment.mutateAsync(commentId);
      refetchComments();
      refetchStory();
    } catch (error) {
      console.error("Failed to delete comment:", error);
    }
  };

  if (storyLoading) {
    return (
      <main className="min-h-screen bg-white dark:bg-gray-950">
        <Navbar />
        <div className="container-medium py-12">
          <LoadingSpinner />
        </div>
      </main>
    );
  }

  if (storyError || !story) {
    return (
      <main className="min-h-screen bg-white dark:bg-gray-950">
        <Navbar />
        <div className="container-medium py-12">
          <ErrorMessage message="Cerita tidak ditemukan" />
          <div className="text-center mt-8">
            <Link href="/" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200">
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-white dark:bg-gray-950"
    >
      <Navbar />

      {/* Story Content */}
      <article className="py-12">
        <div className="container-medium">
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900 dark:text-white break-words">
              {story.title}
            </h1>

            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <Link href={`/@${story.author.username}`} className="flex items-center gap-3 group">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 group-hover:bg-gray-300 dark:group-hover:bg-gray-700 transition-colors flex-shrink-0">
                    {story.author.username[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white group-hover:text-gray-600 dark:group-hover:text-gray-300">
                      {story.author.username}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-500">{formatStoryDate(story.created_at)}</p>
                  </div>
                </Link>
              </div>

              <div className="flex items-center gap-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLike}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                  title={story.liked ? "Batal like" : "Like"}
                >
                  <Heart className={`w-6 h-6 ${story.liked ? "fill-red-500 text-red-500" : ""}`} />
                  <span>{story.likes_count || 0}</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleBookmark}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-yellow-500 dark:hover:text-yellow-400 transition-colors"
                  title={isBookmarked ? "Hapus dari favorit" : "Simpan ke favorit"}
                >
                  <Bookmark className={`w-6 h-6 ${isBookmarked ? "fill-yellow-500 text-yellow-500" : ""}`} />
                </motion.button>

                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <MessageCircle className="w-6 h-6" />
                  <span>{story.comments_count || 0}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Eye className="w-6 h-6" />
                  <span>{story.view_count}</span>
                </div>
              </div>
            </div>
          </header>

          {/* Cover Image */}
          {story.cover_image && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="mb-8 rounded-lg overflow-hidden"
            >
              <img
                src={story.cover_image}
                alt={story.title}
                className="w-full h-auto max-h-96 object-cover"
                onError={(e) => {
                  console.error("Image failed to load:", story.cover_image);
                  e.currentTarget.style.display = "none";
                }}
              />
            </motion.div>
          )}

          {/* Content */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="prose prose-lg dark:prose-invert max-w-none w-full overflow-hidden story-content"
            style={{
              wordWrap: "break-word",
              overflowWrap: "break-word",
              wordBreak: "break-word",
            }}
          >
            <div dangerouslySetInnerHTML={{ __html: story.content }} className="story-content-inner" />
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800"
          >
            <div className="flex items-center justify-between">
              <Link
                href={`/@${story.author.username}`}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                ← Cerita lain dari {story.author.username}
              </Link>

              {user?.id === story.author_id && (
                <div className="flex gap-3">
                  <Link
                    href={`/stories/${storyId}/edit`}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-4 py-2 border border-gray-200 dark:border-gray-800 rounded-full"
                  >
                    Edit
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </article>

      {/* Comments Section */}
      <section className="bg-gray-50/50 dark:bg-gray-900/50 py-12 border-t border-gray-100 dark:border-gray-800">
        <div className="container-medium">
          <h2 className="text-2xl font-serif font-bold mb-8 text-gray-900 dark:text-white">
            Komentar ({story.comments_count || 0})
          </h2>

          {/* Add Comment Form */}
          {user ? (
            <motion.form
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              onSubmit={handleCommentSubmit}
              className="mb-12"
            >
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 flex-shrink-0">
                  {user.username[0].toUpperCase()}
                </div>
                <div className="flex-1">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Tulis komentar..."
                    className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 resize-none transition-colors"
                    rows={3}
                  />
                  <div className="flex justify-end mt-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isSubmitting || !commentText.trim()}
                      className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-2 rounded-full text-sm hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? "Mengirim..." : "Kirim"}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.form>
          ) : (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-white dark:bg-gray-900 p-8 text-center rounded-lg mb-12"
            >
              <p className="text-gray-600 dark:text-gray-400 mb-4">Ingin berkomentar atau like?</p>
              <Link
                href={`/login?redirect=${encodeURIComponent(`/stories/${storyId}`)}`}
                className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-all"
              >
                Masuk untuk berinteraksi
              </Link>
            </motion.div>
          )}

          {/* Comments List - TETAP BISA DILIHAT WALAU TIDAK LOGIN */}
          {commentsLoading ? (
            <LoadingSpinner />
          ) : comments && comments.length > 0 ? (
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
              className="space-y-6"
            >
              {comments.map((comment) => (
                <motion.div
                  key={comment.id}
                  variants={{
                    hidden: { y: 20, opacity: 0 },
                    visible: { y: 0, opacity: 1 },
                  }}
                  className="bg-white dark:bg-gray-900 p-6 rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <Link href={`/@${comment.user.username}`}>
                        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 text-sm flex-shrink-0">
                          {comment.user.username[0].toUpperCase()}
                        </div>
                      </Link>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Link
                            href={`/@${comment.user.username}`}
                            className="font-medium text-gray-900 dark:text-white hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            {comment.user.username}
                          </Link>
                          <span className="text-xs text-gray-400 dark:text-gray-600">
                            {formatCommentDate(comment.created_at)}
                          </span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 break-words">{comment.content}</p>
                      </div>
                    </div>

                    {user?.id === comment.user_id && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-gray-400 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 text-sm flex-shrink-0"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-500 py-12">
              Belum ada komentar. Jadilah yang pertama!
            </p>
          )}
        </div>
      </section>
    </motion.main>
  );
}
