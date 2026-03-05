"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import Blockquote from "@tiptap/extension-blockquote";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ListItem from "@tiptap/extension-list-item";
import { uploadImage, validateImage } from "@/lib/supabase";
import ImageUpload from "./ImageUpload";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Minus,
  Undo,
  Redo,
  X,
} from "lucide-react";

interface SimpleEditorProps {
  initialTitle?: string;
  initialContent?: string;
  initialExcerpt?: string;
  onSave: (data: { title: string; content: string; excerpt: string; status: "draft" | "published" }) => void;
  isSaving?: boolean;
}

export function SimpleEditor({
  initialTitle = "",
  initialContent = "",
  initialExcerpt = "",
  onSave,
  isSaving = false,
}: SimpleEditorProps) {
  // ========== SEMUA HOOK DIPANGGIL DI TINGKAT ATAS ==========

  // useState hooks
  const [title, setTitle] = useState(initialTitle);
  const [excerpt, setExcerpt] = useState(initialExcerpt);
  const [wordCount, setWordCount] = useState(0);
  const [readTime, setReadTime] = useState(0);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");

  // useRef hooks
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Editor hook - DIPANGGIL SEBELUM KONDISI
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      Blockquote,
      BulletList,
      OrderedList,
      ListItem,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer nofollow",
          class: "text-blue-600 dark:text-blue-400 underline underline-offset-2 cursor-pointer",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-lg max-w-full h-auto my-4 mx-auto shadow-lg",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder: "Tulis cerita horror-mu di sini...",
        emptyEditorClass: "is-editor-empty",
      }),
    ],
    content: initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-lg max-w-none dark:prose-invert focus:outline-none min-h-[500px] p-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg border border-gray-200 dark:border-gray-700",
      },
    },
    onUpdate({ editor }) {
      const text = editor.getText();
      const words = text
        .trim()
        .split(/\s+/)
        .filter((w) => w.length > 0);
      const count = words.length;
      setWordCount(count);
      setReadTime(Math.max(1, Math.ceil(count / 200)));
    },
  });

  // useCallback hooks - SEMUA DIPANGGIL SEBELUM KONDISI
  const handleImageUpload = useCallback(
    (url: string) => {
      if (editor) {
        editor.chain().focus().setImage({ src: url }).run();
        setShowImageUpload(false);
        toast.success("Gambar berhasil disisipkan");
      }
    },
    [editor],
  );

  const handleImageUploadStart = useCallback(() => {
    setIsUploading(true);
  }, []);

  const handleImageUploadError = useCallback(() => {
    setIsUploading(false);
  }, []);

  const handleAddLink = useCallback(() => {
    if (!editor) return;

    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to, " ");

    if (selectedText) {
      setLinkText(selectedText);
      setShowLinkModal(true);
    } else {
      toast.error("Pilih teks terlebih dahulu");
    }
  }, [editor]);

  const handleLinkSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (linkUrl && editor) {
        editor.chain().focus().extendMarkRange("link").setLink({ href: linkUrl }).run();
        setShowLinkModal(false);
        setLinkUrl("");
        setLinkText("");
        toast.success("Link ditambahkan");
      }
    },
    [editor, linkUrl],
  );

  const handleRemoveLink = useCallback(() => {
    if (editor) {
      editor.chain().focus().unsetLink().run();
      setShowLinkModal(false);
      toast.success("Link dihapus");
    }
  }, [editor]);

  const handleSave = useCallback(
    (publish: boolean) => {
      if (!editor) return;

      const html = editor.getHTML();

      onSave({
        title,
        content: html,
        excerpt: excerpt || editor.getText().substring(0, 150) + "...",
        status: publish ? "published" : "draft",
      });
    },
    [title, excerpt, editor, onSave],
  );

  // useEffect hooks
  useEffect(() => {
    if (editor && initialContent && editor.getHTML() !== initialContent) {
      editor.commands.setContent(initialContent);
    }
  }, [editor, initialContent]);

  // ========== SETELAH SEMUA HOOK, BARU CEK KONDISI ==========
  if (!editor) {
    return null;
  }

  // Toolbar button styling
  const toolbarButtonClass = (isActive: boolean = false) => {
    return `p-2 text-sm font-medium rounded-md border transition-all ${
      isActive
        ? "bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
        : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
    } disabled:opacity-50 disabled:cursor-not-allowed`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header dengan judul dan statistik */}
      <div className="mb-8">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Judul cerita..."
          className="w-full text-4xl font-serif font-bold outline-none bg-transparent text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 border-b-2 border-gray-200 dark:border-gray-700 focus:border-gray-400 dark:focus:border-gray-500 pb-2 transition-colors"
        />
        <div className="mt-2 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-4">
          <span>📝 {wordCount} kata</span>
          <span>⏱️ {readTime} menit membaca</span>
        </div>
      </div>

      {/* Excerpt */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Ringkasan (opsional)</label>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Tulis ringkasan singkat cerita..."
          rows={3}
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 transition-all resize-none"
        />
      </div>

      {/* TOOLBAR - LENGKAP DENGAN SEMUA FITUR */}
      <div className="sticky top-20 z-40 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-2 flex flex-wrap gap-1 mb-4 shadow-lg transition-colors">
        {/* Text formatting */}
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={toolbarButtonClass(editor.isActive("bold"))}
          title="Tebal (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={toolbarButtonClass(editor.isActive("italic"))}
          title="Miring (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={toolbarButtonClass(editor.isActive("underline"))}
          title="Garis Bawah (Ctrl+U)"
        >
          <UnderlineIcon className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={toolbarButtonClass(editor.isActive("strike"))}
          title="Coret"
        >
          <Strikethrough className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1 self-center" />

        {/* Headings */}
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={toolbarButtonClass(editor.isActive("heading", { level: 1 }))}
          title="Heading 1"
        >
          <Heading1 className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={toolbarButtonClass(editor.isActive("heading", { level: 2 }))}
          title="Heading 2"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={toolbarButtonClass(editor.isActive("heading", { level: 3 }))}
          title="Heading 3"
        >
          <Heading3 className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1 self-center" />

        {/* Lists */}
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={toolbarButtonClass(editor.isActive("bulletList"))}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={toolbarButtonClass(editor.isActive("orderedList"))}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1 self-center" />

        {/* Alignment */}
        <button
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          className={toolbarButtonClass(editor.isActive({ textAlign: "left" }))}
          title="Rata Kiri"
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          className={toolbarButtonClass(editor.isActive({ textAlign: "center" }))}
          title="Rata Tengah"
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          className={toolbarButtonClass(editor.isActive({ textAlign: "right" }))}
          title="Rata Kanan"
        >
          <AlignRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
          className={toolbarButtonClass(editor.isActive({ textAlign: "justify" }))}
          title="Rata Kiri-Kanan"
        >
          <AlignJustify className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1 self-center" />

        {/* Block elements */}
        <button
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={toolbarButtonClass(editor.isActive("blockquote"))}
          title="Quote"
        >
          <Quote className="w-4 h-4" />
        </button>
        <button onClick={handleAddLink} className={toolbarButtonClass(editor.isActive("link"))} title="Tambah Link">
          <LinkIcon className="w-4 h-4" />
        </button>
        <button
          onClick={() => setShowImageUpload(!showImageUpload)}
          className={toolbarButtonClass(showImageUpload)}
          title="Sisipkan Gambar"
          disabled={isUploading}
        >
          <ImageIcon className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className={toolbarButtonClass()}
          title="Garis Horizontal"
        >
          <Minus className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1 self-center" />

        {/* Undo/Redo */}
        <button
          onClick={() => editor.chain().focus().undo().run()}
          className={toolbarButtonClass()}
          title="Undo (Ctrl+Z)"
          disabled={!editor.can().undo()}
        >
          <Undo className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().redo().run()}
          className={toolbarButtonClass()}
          title="Redo (Ctrl+Y)"
          disabled={!editor.can().redo()}
        >
          <Redo className="w-4 h-4" />
        </button>
      </div>

      {/* Image Upload Panel */}
      <AnimatePresence>
        {showImageUpload && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6"
          >
            <ImageUpload
              onUploadComplete={handleImageUpload}
              onUploadStart={handleImageUploadStart}
              onUploadError={handleImageUploadError}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Link Modal */}
      <AnimatePresence>
        {showLinkModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setShowLinkModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-gray-900 rounded-lg p-6 max-w-md w-full shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Tambah Link</h3>
                <button
                  onClick={() => setShowLinkModal(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleLinkSubmit} className="space-y-4">
                {linkText && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Teks</label>
                    <input
                      type="text"
                      value={linkText}
                      readOnly
                      className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL</label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 text-gray-900 dark:text-white"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
                  >
                    Tambah
                  </button>
                  {editor.isActive("link") && (
                    <button
                      type="button"
                      onClick={handleRemoveLink}
                      className="px-4 py-2 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      Hapus Link
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowLinkModal(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Area */}
      <div className="mb-2 flex justify-between items-center">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Cerita</label>
        {!editor.getText() && (
          <span className="text-xs text-gray-400 dark:text-gray-600">Mulai menulis cerita horror...</span>
        )}
      </div>

      <div className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-900 mb-6">
        <EditorContent editor={editor} />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 mb-8">
        <button
          onClick={() => handleSave(false)}
          disabled={isSaving || !title}
          className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-full text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-all bg-white dark:bg-transparent"
        >
          Simpan Draft
        </button>
        <button
          onClick={() => handleSave(true)}
          disabled={isSaving || !title}
          className="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full text-sm hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 transition-all"
        >
          {isSaving ? "Menyimpan..." : "Publikasikan"}
        </button>
      </div>

      {/* Tips Menulis */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors">
        <p className="font-medium mb-3 text-gray-900 dark:text-white flex items-center gap-2">
          <span className="text-2xl">👻</span> Tips menulis cerita horror:
        </p>
        <ul className="space-y-2 text-gray-700 dark:text-gray-300">
          <li className="flex items-start gap-2">
            <span className="text-red-500 dark:text-red-400 mt-1">•</span>
            <span>Bangun atmosfer yang mencekam dari awal</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-red-500 dark:text-red-400 mt-1">•</span>
            <span>Gunakan detail sensorik (suara, bau, perasaan)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-red-500 dark:text-red-400 mt-1">•</span>
            <span>Jangan terburu-buru reveal monster/horornya</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-red-500 dark:text-red-400 mt-1">•</span>
            <span>Akhiran yang tidak terduga membuat cerita lebih berkesan</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-red-500 dark:text-red-400 mt-1">•</span>
            <span>Gunakan gambar untuk memperkuat suasana</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
