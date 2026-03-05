'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { formatStoryDate } from '@/utils/date.utils';
import { Bookmark, Heart, MessageCircle, Eye } from 'lucide-react';

interface StoryCardProps {
  story: any;
  index?: number;
  showAuthor?: boolean;
}

export default function StoryCard({ story, index = 0, showAuthor = true }: StoryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Link href={`/stories/${story.id}`} className="block h-full">
        <article className="card-story h-full flex flex-col group">
          {/* Author Info */}
          {showAuthor && (
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-500 mb-3">
              <div className="w-6 h-6 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center text-xs font-medium">
                {story.author?.username?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="font-medium">{story.author?.username}</span>
              <span className="text-gray-400 dark:text-gray-600">·</span>
              <span>{formatStoryDate(story.created_at)}</span>
            </div>
          )}

          {/* Cover Image (if any) */}
          {story.cover_image && (
            <div className="relative w-full h-40 mb-3 overflow-hidden rounded-lg">
              <img
                src={story.cover_image}
                alt={story.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          )}

          {/* Title */}
          <h3 className="font-serif font-bold text-xl mb-2 line-clamp-2 text-gray-900 dark:text-white group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors">
            {story.title}
          </h3>

          {/* Excerpt */}
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3 flex-1">
            {story.excerpt || story.content?.substring(0, 150) + '...'}
          </p>

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-500 mt-auto pt-2 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-1">
              <Heart className={`w-4 h-4 ${story.liked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{story.likes_count || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" />
              <span>{story.comments_count || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              <span>{story.view_count || 0}</span>
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}