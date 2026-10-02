'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface CreateTopicModalProps {
  isOpen: boolean
  onClose: () => void
  onTopicCreated: () => void
  isDarkMode: boolean
}

const FORUM_CATEGORIES = [
  'General',
  'Tuning',
  'Livery Design',
  'Color Matching',
  'Showcase',
  'Help & Support',
  'Events',
]

export default function CreateTopicModal({ isOpen, onClose, onTopicCreated, isDarkMode }: CreateTopicModalProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('General')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [posterName, setPosterName] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setPreview(URL.createObjectURL(selectedFile))
    }
  }

  const resetForm = () => {
    setTitle('')
    setContent('')
    setCategory('General')
    setFile(null)
    setPreview(null)
    setPosterName('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    setIsUploading(true)
    try {
      let imageUrl = ''
      if (file) {
        const uploadRes = await fetch(`/api/community/upload?filename=${file.name}`, {
          method: 'POST',
          body: file,
        })
        if (!uploadRes.ok) {
          const errText = await uploadRes.text().catch(() => '')
          throw new Error(`Upload failed: ${errText || uploadRes.statusText}`)
        }
        const blob = await uploadRes.json()
        imageUrl = blob?.url ?? blob?.publicUrl ?? blob?.pathname ?? blob?.key ?? ''
        if (!imageUrl) {
          throw new Error('Upload response did not include a usable public URL')
        }
      }

      let guestId = localStorage.getItem('guest_user_id')
      if (!guestId) {
        guestId = 'guest-' + crypto.randomUUID()
        localStorage.setItem('guest_user_id', guestId)
      }

      const topicRes = await fetch('/api/community/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          category,
          user_id: guestId,
          username: posterName || 'Guest Driver',
          image_url: imageUrl || null,
        }),
      })

      if (!topicRes.ok) {
        const errText = await topicRes.text().catch(() => '')
        throw new Error(`Database error: ${errText || topicRes.statusText}`)
      }

      resetForm()
      onTopicCreated()
      onClose()
    } catch (error) {
      console.error('Topic creation failed:', error)
      alert('Failed to create topic. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className={`relative w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden border ${
              isDarkMode ? 'bg-[#0a0a0a] border-white/10' : 'bg-white border-gray-200'
            }`}
          >
            <div
              className={`p-6 border-b flex justify-between items-center ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`}
            >
              <h2 className="text-xl font-black italic tracking-tighter uppercase">
                New <span className="text-blue-500">Topic</span>
              </h2>
              <button
                onClick={onClose}
                className="text-2xl opacity-50 hover:opacity-100 transition-opacity"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                  Title
                </label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="What's your topic?"
                  aria-label="Topic title"
                  className={`w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                    isDarkMode
                      ? 'bg-white/5 border border-white/10 text-white'
                      : 'bg-gray-50 border border-gray-100'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {FORUM_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border transition-all ${
                        category === cat
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : isDarkMode
                            ? 'border-white/10 text-gray-400 hover:text-white'
                            : 'border-gray-200 text-gray-600 hover:text-black'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                  Content
                </label>
                <textarea
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="Write your post..."
                  aria-label="Topic content"
                  rows={5}
                  className={`w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none ${
                    isDarkMode
                      ? 'bg-white/5 border border-white/10 text-white'
                      : 'bg-gray-50 border border-gray-100'
                  }`}
                />
              </div>

              <div
                className={`aspect-video rounded-2xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden transition-colors ${
                  isDarkMode
                    ? 'border-white/10 bg-white/5 hover:bg-white/10'
                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                }`}
              >
                {preview ? (
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <span className="text-4xl mb-2">📸</span>
                    <span className="text-xs font-bold opacity-50">ADD IMAGE (OPTIONAL)</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  aria-label="Upload image for topic"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                  Your Name (credits)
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

              <button
                type="submit"
                disabled={isUploading || !title.trim() || !content.trim()}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white py-4 rounded-2xl font-black italic tracking-tighter shadow-xl shadow-blue-600/20 disabled:opacity-30 transition-all"
              >
                {isUploading ? 'CREATING...' : 'CREATE TOPIC →'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
