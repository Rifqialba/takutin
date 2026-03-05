"use client";

import { useState, useRef } from "react";
import { uploadImage, validateImage } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Image as ImageIcon, Loader } from "lucide-react";
import toast from "react-hot-toast";

interface ImageUploadProps {
  onUploadComplete: (url: string) => void;
  onUploadStart?: () => void;
  onUploadError?: (error: Error) => void;
}

export default function ImageUpload({ onUploadComplete, onUploadStart, onUploadError }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const validation = validateImage(file);
    if (!validation.valid) {
      toast.error(validation.error || "File tidak valid");
      return;
    }

    // Create preview URL
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setProgress(0);
    onUploadStart?.();

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 10, 90));
    }, 200);

    try {
      const imageUrl = await uploadImage(selectedFile, "story-images", "stories");

      clearInterval(progressInterval);
      setProgress(100);

      toast.success("Gambar berhasil diupload!");
      onUploadComplete(imageUrl);

      // Reset after 1 second
      setTimeout(() => {
        setPreviewUrl(null);
        setSelectedFile(null);
        setProgress(0);
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }, 1000);
    } catch (error) {
      clearInterval(progressInterval);
      toast.error("Gagal upload gambar");
      onUploadError?.(error as Error);
      setIsUploading(false);
      setProgress(0);
    }
  };

  const handleCancel = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-900">
      <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300 flex items-center gap-2">
        <ImageIcon className="w-4 h-4" />
        Upload Gambar
      </h3>

      {/* File Input (hidden) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        id="image-upload"
        disabled={isUploading}
      />

      {/* Preview Area */}
      <AnimatePresence mode="wait">
        {!previewUrl ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 cursor-pointer hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImageIcon className="w-12 h-12 text-gray-400 mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">Klik untuk memilih gambar</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">JPG, PNG, GIF, WEBP (Maks. 5MB)</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative"
          >
            {/* Preview Image */}
            <div className="relative rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
              <img src={previewUrl} alt="Preview" className="w-full h-48 object-cover" />

              {/* Progress Overlay */}
              {isUploading && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-white text-center">
                    <Loader className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <p className="text-sm">{progress}%</p>
                  </div>
                </div>
              )}

              {/* Cancel Button */}
              {!isUploading && (
                <button
                  onClick={handleCancel}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* File Info */}
            <div className="mt-3 flex items-center justify-between">
              <div className="text-sm text-gray-600 dark:text-gray-400 truncate flex-1">{selectedFile?.name}</div>
              {!isUploading && (
                <button
                  onClick={handleUpload}
                  className="ml-3 px-4 py-1.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors flex items-center gap-1"
                >
                  <Upload className="w-3 h-3" />
                  Upload
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
