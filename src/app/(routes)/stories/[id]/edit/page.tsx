"use client";

import { useParams, useRouter } from "next/navigation";
import { useUser } from "@/hooks/useAuth";
import { useStory, useUpdateStory } from "@/hooks/useStories";
import { SimpleEditor } from "@/components/editor/SimpleEditor";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import Link from "next/link";
import { useEffect } from "react";

export default function EditStoryPage() {
  const params = useParams();
  const router = useRouter();
  const storyId = params.id as string;

  const { data: user, isLoading: userLoading } = useUser();
  const { data: story, isLoading: storyLoading, error: storyError } = useStory(storyId);
  const updateStory = useUpdateStory(storyId);

  // Redirect if not logged in
  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  // Check if user is the author
  useEffect(() => {
    if (!storyLoading && story && user && story.author_id !== user.id) {
      router.push(`/stories/${storyId}`);
    }
  }, [story, storyLoading, user, storyId, router]);

  const handleSave = async (data: {
    title: string;
    content: string;
    excerpt: string;
    status: "draft" | "published";
  }) => {
    try {
      await updateStory.mutateAsync(data);
      router.push(`/stories/${storyId}`);
    } catch (error) {
      console.error("Failed to update story:", error);
      alert("Gagal menyimpan perubahan. Silakan coba lagi.");
    }
  };

  if (userLoading || storyLoading) {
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

  if (storyError || !story) {
    return (
      <main className="min-h-screen bg-white dark:bg-gray-950">
        <div className="container-medium py-12">
          <ErrorMessage message="Cerita tidak ditemukan" />
          <div className="text-center mt-8">
            <Link href="/" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (story.author_id !== user.id) {
    router.push(`/stories/${storyId}`);
    return null;
  }

  return (
    <main className="min-h-screen bg-white dark:bg-gray-950">
      {/* Navbar dengan ThemeToggle */}
      <nav className="border-b border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-gray-950/90 backdrop-blur sticky top-0 z-50">
        <div className="container-medium py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-gray-900 dark:text-white">
            Takutin
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              href={`/stories/${storyId}`}
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-full hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
            >
              Batal
            </Link>
            <Link
              href={`/@${user.username}`}
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-4 py-2"
            >
              Profile
            </Link>
          </div>
        </div>
      </nav>

      {/* Editor Section */}
      <section className="py-8">
        <div className="container-medium">
          <SimpleEditor
            initialTitle={story.title}
            initialContent={story.content}
            initialExcerpt={story.excerpt || ""}
            onSave={handleSave}
            isSaving={updateStory.isPending}
          />
        </div>
      </section>
    </main>
  );
}
