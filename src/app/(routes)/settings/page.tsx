"use client";

import { useState, useEffect, useRef } from "react";
import { useUser, useUpdateProfile } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { uploadImage, validateImage } from "@/lib/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import { Camera, Save, X, User as UserIcon } from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const { data: user, isLoading: userLoading, refetch } = useUser();
  const updateProfile = useUpdateProfile();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    username: "",
    bio: "",
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || "",
        bio: user.bio || "",
      });
      setAvatarPreview(user.avatar_url || null);
    }
  }, [user]);

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImage(file);
    if (!validation.valid) {
      toast.error(validation.error || "File tidak valid");
      return;
    }

    setAvatarFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadAvatar = async () => {
    if (!avatarFile) return;

    setIsUploading(true);
    const loadingToast = toast.loading("Mengupload avatar...");

    try {
      const avatarUrl = await uploadImage(avatarFile, "avatars", `user-${user?.id}`);

      await updateProfile.mutateAsync({
        ...formData,
        avatar_url: avatarUrl,
      });

      toast.dismiss(loadingToast);
      toast.success("Avatar berhasil diupdate!");
      refetch();
      setAvatarFile(null);
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error("Gagal upload avatar");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const loadingToast = toast.loading("Menyimpan perubahan...");

    try {
      await updateProfile.mutateAsync(formData);

      toast.dismiss(loadingToast);
      toast.success("Profil berhasil diperbarui!");
      refetch();
    } catch (error: any) {
      toast.dismiss(loadingToast);
      toast.error(error.response?.data?.message || "Gagal memperbarui profil");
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
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* Settings Content */}
      <div className="container-medium py-12">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-serif font-bold mb-8">Pengaturan Profil</h1>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Avatar */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Foto Profil</label>
              <div className="flex items-start gap-6">
                <div className="relative">
                  <div className="w-24 h-24 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden border-2 border-gray-300 dark:border-gray-700">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl text-gray-600 dark:text-gray-400">
                        <UserIcon className="w-12 h-12" />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-gray-900 dark:bg-white text-white dark:text-gray-900 p-2 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
                    disabled={isUploading}
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                <div className="flex-1">
                  {avatarFile && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleUploadAvatar}
                        disabled={isUploading}
                        className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full text-sm hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        {isUploading ? "Uploading..." : "Simpan Avatar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarFile(null);
                          setAvatarPreview(user.avatar_url || null);
                        }}
                        className="px-4 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                    Format: JPG, PNG, GIF, WEBP (Maks. 5MB)
                  </p>
                </div>
              </div>
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                minLength={3}
                className="w-full px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 transition-colors"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-600 transition-colors resize-none"
                placeholder="Ceritakan tentang dirimu..."
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={updateProfile.isPending}
                className="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-all disabled:opacity-50"
              >
                {updateProfile.isPending ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
              <Link
                href={`/@${user.username}`}
                className="px-6 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
              >
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </motion.main>
  );
}
