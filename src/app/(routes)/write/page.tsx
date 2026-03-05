"use client";

import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useAuth";
import { useCreateStory } from "@/hooks/useStories";
import { SimpleEditor } from "@/components/editor/SimpleEditor";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import Navbar from "@/components/layout/Navbar";
import { useEffect } from "react";

export default function WritePage() {
  const router = useRouter();
  const { data: user, isLoading: userLoading } = useUser();
  const createStory = useCreateStory();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  const handleSave = async (data: {
    title: string;
    content: string;
    excerpt: string;
    status: "draft" | "published";
  }) => {
    try {
      const result = await createStory.mutateAsync(data);
      router.push(`/stories/${result.data.id}`);
    } catch (error) {
      console.error("Failed to create story:", error);
      alert("Gagal menyimpan cerita. Silakan coba lagi.");
    }
  };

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
    <main className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />
      <section className="py-8">
        <SimpleEditor onSave={handleSave} isSaving={createStory.isPending} />
      </section>
    </main>
  );
}
