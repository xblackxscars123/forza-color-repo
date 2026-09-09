'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import LazyImage from '@/components/ui/LazyImage'
import type { ForumTopic } from '@/types'

interface ForumTopicCardProps {
  topic: ForumTopic
  isDarkMode: boolean
  onClick: () => void
  onLike: () => void
  isLiking: boolean
}

export default function ForumTopicCard({ topic, isDarkMode, onClick, onLike, isLiking }: ForumTopicCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className={`group rounded-3xl overflow-hidden border shadow-2xl transition-all cursor-pointer ${
        isDarkMode
          ? 'bg-white/5 border-white/10 hover:border-blue-500/50'
          : 'bg-white border-gray-100 hover:border-blue-500'
      } ${topic.is_pinned ? 'ring-2 ring-yellow-500/30' : ''}`}
    >
      <div className="aspect-[16/10] relative overflow-hidden">
        {topic.image_url ? (
          <LazyImage
            src={topic.image_url}
            alt={topic.title}
            className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            wrapperClassName="w-full h-full"
            onLoad={() => setImageLoaded(true)}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-900/40 to-indigo-900/40 flex items-center justify-center">
            <span className="text-5xl opacity-40">💬</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm text-[9px] font-bold uppercase tracking-wider text-white border border-white/10">
            {topic.category}
          </span>
          {topic.is_pinned && (
            <span className="px-3 py-1.5 rounded-full bg-yellow-500/80 backdrop-blur-sm text-[9px] font-bold uppercase tracking-wider text-black">
              📌 Pinned
            </span>
          )}
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-sm font-black italic tracking-tight mb-2 line-clamp-2 leading-snug">
          {topic.title}
        </h3>
        <p className="text-xs opacity-60 line-clamp-2 mb-4 leading-relaxed">
          {topic.content}
        </p>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-[10px] text-white">
            {topic.username[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <div className="text-[11px] font-black italic tracking-tight">
              {topic.username}
            </div>
            <div className="text-[8px] opacity-40 uppercase font-bold">
              {new Date(topic.created_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <div className="flex items-center gap-4">
            <button
              onClick={(e) => { e.stopPropagation(); onLike() }}
              disabled={isLiking}
              className="flex items-center gap-1.5 text-xs font-bold opacity-60 hover:opacity-100 transition-all"
            >
              <span className="text-base">❤️</span>
              <span>{topic.likes}</span>
            </button>
            <span className="flex items-center gap-1.5 text-xs font-bold opacity-60">
              <span className="text-base">💬</span>
              <span>{topic.replies_count}</span>
            </span>
            <span className="flex items-center gap-1.5 text-xs font-bold opacity-40">
              <span className="text-base">👁</span>
              <span>{topic.view_count}</span>
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
