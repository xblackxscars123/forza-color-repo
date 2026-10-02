'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useTheme } from '@/hooks/useTheme'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import LazyImage from '@/components/ui/LazyImage'
import { motion } from 'framer-motion'
import ClientOnly from '@/components/system/ClientOnly'
import type { ForumTopic, ForumReply } from '@/types'

export default function TopicDetailPage() {
  return (
    <ClientOnly>
      <TopicDetailPageInner />
    </ClientOnly>
  )
}

function TopicDetailPageInner() {
  const { isDarkMode, toggleTheme } = useTheme()
  const params = useParams()
  const router = useRouter()
  const topicId = params.id as string

  const [topic, setTopic] = useState<ForumTopic | null>(null)
  const [replies, setReplies] = useState<ForumReply[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingReplies, setIsLoadingReplies] = useState(false)
  const [replyContent, setReplyContent] = useState('')
  const [replyImage, setReplyImage] = useState<File | null>(null)
  const [replyPreview, setReplyPreview] = useState<string | null>(null)
  const [posterName, setPosterName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [likeAnimations, setLikeAnimations] = useState<Record<string, boolean>>({})

  const fetchTopic = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/community/topics/${topicId}`)
      if (!res.ok) {
        router.push('/community')
        return
      }
      const data = await res.json()
      setTopic(data)
    } catch {
      console.error('Failed to fetch topic:')
    } finally {
      setIsLoading(false)
    }
  }, [topicId, router])

  const fetchReplies = useCallback(async () => {
    setIsLoadingReplies(true)
    try {
      const res = await fetch(`/api/community/topics/${topicId}/replies`)
      if (res.ok) {
        const data = await res.json()
        setReplies(data)
      }
    } catch (e) {
      console.error('Failed to fetch replies:', e)
    } finally {
      setIsLoadingReplies(false)
    }
  }, [topicId])

  useEffect(() => {
    fetchTopic()
    fetchReplies()
  }, [fetchTopic, fetchReplies])

  const handleLike = useCallback(async (topicId: string) => {
    setLikeAnimations(prev => ({ ...prev, [topicId]: true }))
    setTopic(prev => prev ? { ...prev, likes: prev.likes + 1 } : prev)
    setTimeout(() => {
      setLikeAnimations(prev => ({ ...prev, [topicId]: false }))
    }, 600)

    try {
      await fetch(`/api/community/topics/${topicId}/like`, { method: 'POST' })
    } catch {
      setTopic(prev => prev ? { ...prev, likes: Math.max(0, prev.likes - 1) } : prev)
    }
  }, [])

  const handleReplyLike = useCallback(async (replyId: string) => {
    setLikeAnimations(prev => ({ ...prev, [replyId]: true }))
    setReplies(prev => prev.map(r => (r.id === replyId ? { ...r, likes: r.likes + 1 } : r)))
    setTimeout(() => {
      setLikeAnimations(prev => ({ ...prev, [replyId]: false }))
    }, 600)
    // Note: reply likes would need a separate endpoint; for now just optimistic UI
  }, [])

  const handleReplyImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setReplyImage(selectedFile)
      setReplyPreview(URL.createObjectURL(selectedFile))
    }
  }

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyContent.trim() || isSubmitting) return

    setIsSubmitting(true)
    try {
      let imageUrl = ''
      if (replyImage) {
        const uploadRes = await fetch(`/api/community/upload?filename=${replyImage.name}`, {
          method: 'POST',
          body: replyImage,
        })
        if (uploadRes.ok) {
          const blob = await uploadRes.json()
          imageUrl = blob?.url ?? blob?.publicUrl ?? blob?.pathname ?? blob?.key ?? ''
        }
      }

      let guestId = localStorage.getItem('guest_user_id')
      if (!guestId) {
        guestId = 'guest-' + crypto.randomUUID()
        localStorage.setItem('guest_user_id', guestId)
      }

      const replyRes = await fetch(`/api/community/topics/${topicId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: guestId,
          username: posterName || 'Guest Driver',
          content: replyContent,
          image_url: imageUrl || null,
        }),
      })

      if (!replyRes.ok) {
        const errText = await replyRes.text().catch(() => '')
        throw new Error(errText || replyRes.statusText)
      }

      setReplyContent('')
      setReplyImage(null)
      setReplyPreview(null)
      fetchReplies()
      setTopic(prev => prev ? { ...prev, replies_count: prev.replies_count + 1 } : prev)
    } catch (error) {
      console.error('Reply failed:', error)
      alert('Failed to post reply. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const containerClasses = `min-h-screen flex flex-col font-sans transition-colors duration-500 ${
    isDarkMode ? 'bg-[#050a06] text-white' : 'bg-gray-50 text-gray-900'
  }`

  if (isLoading) {
    return (
      <div className={containerClasses}>
        <Header isDarkMode={isDarkMode} onToggleTheme={toggleTheme} />
        <main className="flex-1 max-w-4xl w-full mx-auto p-4 mt-6">
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-24 rounded-2xl animate-pulse ${isDarkMode ? 'bg-white/5' : 'bg-gray-200'}`} />
            ))}
          </div>
        </main>
        <Footer isDarkMode={isDarkMode} />
      </div>
    )
  }

  if (!topic) {
    return (
      <div className={containerClasses}>
        <Header isDarkMode={isDarkMode} onToggleTheme={toggleTheme} />
        <main className="flex-1 max-w-4xl w-full mx-auto p-4 mt-6 text-center">
          <h1 className="text-2xl font-black italic">Topic not found</h1>
        </main>
        <Footer isDarkMode={isDarkMode} />
      </div>
    )
  }

  return (
    <div className={containerClasses}>
      <Header isDarkMode={isDarkMode} onToggleTheme={toggleTheme} />

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 mt-6 relative z-10">
        <button
          onClick={() => router.push('/community')}
          className={`mb-6 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
            isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-black'
          }`}
        >
          ← Back to Forum
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-3xl overflow-hidden border shadow-2xl ${
            isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100'
          } ${topic.is_pinned ? 'ring-2 ring-yellow-500/30' : ''}`}
        >
          {topic.image_url && (
            <div className="aspect-video relative overflow-hidden">
              <LazyImage
                src={topic.image_url}
                alt={topic.title}
                className="w-full h-full object-cover"
                wrapperClassName="w-full h-full"
              />
            </div>
          )}

          <div className="p-6 md:p-8">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-wider border border-blue-500/20">
                  {topic.category}
                </span>
                {topic.is_pinned && (
                  <span className="px-3 py-1.5 rounded-full bg-yellow-500/10 text-yellow-400 text-[10px] font-bold uppercase tracking-wider border border-yellow-500/20">
                    📌 Pinned
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs opacity-40">
                <span>{new Date(topic.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <h1 className="text-2xl md:text-3xl font-black italic tracking-tighter mb-4 leading-tight">
              {topic.title}
            </h1>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-sm text-white">
                {topic.username[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <div className="text-sm font-black italic tracking-tight">
                  {topic.username}
                </div>
                <div className="text-[10px] opacity-40 uppercase font-bold">
                  {new Date(topic.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </div>
              </div>
            </div>

            <div className="prose prose-invert max-w-none mb-8">
              <p className="text-sm md:text-base leading-relaxed opacity-80 whitespace-pre-wrap">
                {topic.content}
              </p>
            </div>

            <div className="flex items-center gap-6 pt-6 border-t border-white/10">
              <button
                onClick={() => handleLike(topic.id)}
                disabled={likeAnimations[topic.id]}
                className="flex items-center gap-2 text-sm font-bold opacity-60 hover:opacity-100 transition-all group/like"
              >
                <span
                  className={`text-xl transition-all duration-300 ${
                    likeAnimations[topic.id] ? 'scale-150 text-red-500' : 'group-hover/like:scale-125'
                  }`}
                >
                  {likeAnimations[topic.id] ? '❤️' : '🤍'}
                </span>
                <span className={likeAnimations[topic.id] ? 'text-red-400' : ''}>
                  {topic.likes}
                </span>
              </button>
              <span className="flex items-center gap-2 text-sm font-bold opacity-60">
                <span className="text-xl">💬</span>
                {topic.replies_count} replies
              </span>
              <span className="flex items-center gap-2 text-sm font-bold opacity-40">
                <span className="text-xl">👁</span>
                {topic.view_count} views
              </span>
            </div>
          </div>
        </motion.div>

        {/* Replies Section */}
        <div className="mt-8">
          <h2 className="text-lg font-black italic tracking-tighter mb-6 flex items-center gap-3">
            <span className="text-blue-500">💬</span> REPLIES
            <span className="text-xs font-normal opacity-40">({replies.length})</span>
          </h2>

          {/* Reply Form */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-3xl p-6 border shadow-xl mb-8 ${
              isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
            }`}
          >
            <h3 className="text-sm font-black uppercase tracking-widest opacity-50 mb-4">
              Post a Reply
            </h3>
            <form onSubmit={handleReplySubmit} className="space-y-4">
              <div
                className={`aspect-video max-h-48 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden transition-colors ${
                  isDarkMode
                    ? 'border-white/10 bg-white/5'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                {replyPreview ? (
                  <img src={replyPreview} alt="Reply preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <span className="text-3xl mb-2 opacity-40">📸</span>
                    <span className="text-[10px] font-bold opacity-40">ADD IMAGE (OPTIONAL)</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleReplyImageChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                  Your Name
                </label>
                <input
                  value={posterName}
                  onChange={e => setPosterName(e.target.value)}
                  placeholder="e.g. stonyearth"
                  aria-label="Your name"
                  className={`w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                    isDarkMode
                      ? 'bg-white/5 border border-white/10 text-white'
                      : 'bg-gray-50 border border-gray-100'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                  Reply
                </label>
                <textarea
                  value={replyContent}
                  onChange={e => setReplyContent(e.target.value)}
                  placeholder="Write your reply..."
                  aria-label="Reply content"
                  rows={3}
                  className={`w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none ${
                    isDarkMode
                      ? 'bg-white/5 border border-white/10 text-white'
                      : 'bg-gray-50 border border-gray-100'
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !replyContent.trim()}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white py-3 rounded-2xl font-black italic tracking-tighter shadow-xl shadow-blue-600/20 disabled:opacity-30 transition-all"
              >
                {isSubmitting ? 'POSTING...' : 'POST REPLY →'}
              </button>
            </form>
          </motion.div>

          {/* Replies List */}
          <div className="space-y-4">
            {isLoadingReplies ? (
              [1, 2].map(i => (
                <div key={i} className={`h-32 rounded-2xl animate-pulse ${isDarkMode ? 'bg-white/5' : 'bg-gray-200'}`} />
              ))
            ) : replies.length > 0 ? (
              replies.map((reply, idx) => (
                <motion.div
                  key={reply.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`rounded-3xl p-6 border shadow-lg ${
                    isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100'
                  }`}
                >
                  {reply.image_url && (
                    <div className="aspect-video rounded-2xl overflow-hidden mb-4">
                      <LazyImage
                        src={reply.image_url}
                        alt="Reply image"
                        className="w-full h-full object-cover"
                        wrapperClassName="w-full h-full"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-xs text-white">
                      {reply.username[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <div className="text-xs font-black italic tracking-tight">{reply.username}</div>
                      <div className="text-[8px] opacity-40 uppercase font-bold">
                        {new Date(reply.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm opacity-80 leading-relaxed whitespace-pre-wrap">
                    {reply.content}
                  </p>
                  <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/10">
                    <button
                      onClick={() => handleReplyLike(reply.id)}
                      disabled={likeAnimations[reply.id]}
                      className="flex items-center gap-1.5 text-xs font-bold opacity-60 hover:opacity-100 transition-all"
                    >
                      <span
                        className={`text-base transition-all duration-300 ${
                          likeAnimations[reply.id] ? 'scale-150 text-red-500' : ''
                        }`}
                      >
                        {likeAnimations[reply.id] ? '❤️' : '🤍'}
                      </span>
                      <span>{reply.likes}</span>
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className={`text-center py-12 rounded-3xl ${
                isDarkMode ? 'bg-white/5 border border-white/10' : 'bg-white border-gray-200'
              }`}>
                <span className="text-4xl mb-3 block">💬</span>
                <p className="text-sm font-bold opacity-40">No replies yet. Start the conversation!</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer isDarkMode={isDarkMode} />
    </div>
  )
}
