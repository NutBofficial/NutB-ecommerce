'use client'

import { useState, type FormEvent } from 'react'
import { MessageSquarePlus, Star } from 'lucide-react'
import { display, eyebrow, goldButton } from '@/components/common/FigmaArtwork'

export interface ProductReviewItem {
  id: number
  product_id: number
  author_name: string
  rating: number
  title: string | null
  comment: string | null
  is_verified_purchase: number
  created_at: string
}

export function ProductReviews({
  productId,
  productName,
  initialReviews,
}: {
  productId: number
  productName: string
  initialReviews: ProductReviewItem[]
}) {
  const [reviews, setReviews] = useState<ProductReviewItem[]>(initialReviews)
  const [showForm, setShowForm] = useState(false)
  const [authorName, setAuthorName] = useState('')
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null)

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
      : null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmittedMsg(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/store/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          authorName,
          rating,
          title,
          comment,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not submit review')
        return
      }
      if (data.review) {
        setReviews((prev) => [data.review, ...prev])
      }
      setAuthorName('')
      setTitle('')
      setComment('')
      setRating(5)
      setShowForm(false)
      setSubmittedMsg('Thank you! Your review has been posted.')
    } catch {
      setError('Network error while submitting review.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mt-16 border-t border-white/20 pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={eyebrow}>Customer reviews</p>
          <h2 className={`${display} mt-2 text-3xl text-white sm:text-4xl`}>
            Reviews for {productName}.
          </h2>
          {avgRating ? (
            <div className="mt-2 flex items-center gap-2 text-sm font-bold text-[#eef1ff]">
              <span className="inline-flex items-center gap-1 rounded-full bg-honey px-2.5 py-0.5 text-xs font-extrabold text-ink">
                <Star size={12} className="fill-ink" /> {avgRating}
              </span>
              <span>
                Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[#eef1ff]">
              Be the first to share your thoughts on {productName}.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((s) => !s)
            setSubmittedMsg(null)
          }}
          className={goldButton}
        >
          <MessageSquarePlus size={17} />
          {showForm ? 'Close form' : 'Write a review'}
        </button>
      </div>

      {submittedMsg && (
        <div className="mt-4 rounded-xl bg-emerald-500/20 px-4 py-3 text-sm font-bold text-white ring-1 ring-emerald-300/40">
          {submittedMsg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl bg-white p-5 text-ink shadow-xl sm:p-7"
        >
          <h3 className="text-lg font-extrabold text-ink">Share your review</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-ink/70">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Ananya R."
                className="min-h-11 w-full rounded-xl border border-ink/15 bg-cream px-3.5 text-sm font-medium text-ink focus:border-cobalt focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-ink/70">
                Rating *
              </label>
              <div className="flex min-h-11 items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                    className="rounded-lg p-1 transition hover:scale-110"
                  >
                    <Star
                      size={24}
                      className={
                        star <= rating ? 'fill-honey text-honey' : 'text-ink/20'
                      }
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-bold text-ink/70">{rating} / 5</span>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-ink/70">
              Headline (optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Super crunchy and naturally sweet!"
              className="min-h-11 w-full rounded-xl border border-ink/15 bg-cream px-3.5 text-sm font-medium text-ink focus:border-cobalt focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-ink/70">
              Your Review *
            </label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell others how you enjoy NUTB..."
              className="w-full rounded-xl border border-ink/15 bg-cream p-3.5 text-sm font-medium text-ink focus:border-cobalt focus:outline-none"
            />
          </div>

          {error && <p className="mt-3 text-sm font-bold text-red-600">{error}</p>}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-cobalt px-6 text-sm font-extrabold text-white transition hover:bg-ink disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-ink/20 px-5 text-sm font-bold text-ink hover:bg-cream"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {reviews.length > 0 && (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <article
              key={r.id}
              className="flex flex-col justify-between rounded-2xl bg-white p-5 text-ink shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={14}
                        className={s <= r.rating ? 'fill-honey text-honey' : 'text-ink/15'}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-ink/50">
                    {new Date(r.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                {r.title && <h4 className="mt-2.5 text-sm font-extrabold text-ink">{r.title}</h4>}
                {r.comment && <p className="mt-1.5 text-sm leading-relaxed text-[#514d67]">{r.comment}</p>}
              </div>
              <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-cobalt">
                — {r.author_name}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
