'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getBookingById } from '@/services/booking.service'
import { createProviderReview } from '@/services/reviews.service'
import type { GetBookingDetailResponse } from '@/types/booking'

const statusColors: Record<string, string> = {
  in_progress: 'bg-green-100 text-green-700',
  confirmed:   'bg-yellow-100 text-yellow-700',
  completed:   'bg-gray-100 text-gray-700',
  cancelled:   'bg-red-100 text-red-700',
}

// Reusable: the provider side can use the same component later
function StarRating({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          className={`text-4xl transition ${n <= (hover || value) ? 'text-yellow-400' : 'text-gray-300'}`}
        >
          ★
        </button>
      ))}
    </div>
  )
}

function StarDisplay({ value }: { value: number }) {
  return (
    <span className="text-xl text-yellow-400" aria-label={`${value} out of 5 stars`}>
      {'★'.repeat(value)}
      <span className="text-gray-300">{'★'.repeat(5 - value)}</span>
    </span>
  )
}

const formatDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'

export default function CustomerBookingDetail() {
  const { bookingId } = useParams()
  const router = useRouter()
  const { token, isLoading } = useAuth()

  const [data, setData] = useState<GetBookingDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (isLoading || !token) return

    getBookingById(String(bookingId), token)
      .then(setData)
      .catch(err => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [isLoading, token, bookingId])

  if (loading) {
    return (
      <main className="flex justify-center items-center min-h-[60vh] text-black">
        <p className="text-lg font-medium">Loading booking...</p>
      </main>
    )
  }

  if (loadError || !data) {
    return (
      <main className="flex flex-col justify-center items-center min-h-[60vh] gap-4">
        <p className="text-red-500">{loadError ?? 'Booking not found'}</p>
        <button
          onClick={() => router.push('/dashboard/customer/booking')}
          className="px-4 py-2 rounded-xl border border-gray-300 text-black hover:bg-gray-50"
        >
          Back to bookings
        </button>
      </main>
    )
  }

  const { booking, my_review } = data
  const canReview = booking.status === 'completed' && !my_review
  const providerRating = booking.provider_rating != null ? Number(booking.provider_rating) : null
  const showContact = booking.status !== 'cancelled'

  const handleSubmit = async () => {
    if (!token) return
    if (rating < 1) {
      setFormError('Please choose a star rating')
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      const res = await createProviderReview(
        String(bookingId),
        { rating, comment: comment.trim() || undefined },
        token
      )
      // The form turns into "Your review" without a reload
      setData({ ...data, my_review: res.review })
    } catch (err) {
      if (err instanceof Error) setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="text-black min-h-screen bg-gray-100 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">

        <button
          onClick={() => router.push('/dashboard/customer/booking')}
          className="mb-4 text-sm font-medium text-gray-600 hover:text-black"
        >
          ← Back to bookings
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 items-start">

          {/* Left: the job and the agreement */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{booking.title}</h1>
                <p className="text-sm text-gray-500 mt-1">
                  Booked on {formatDate(booking.created_at)}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[booking.status] ?? 'bg-gray-100 text-gray-700'}`}>
                {booking.status.toUpperCase()}
              </span>
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
              <p className="text-gray-600 leading-7 whitespace-pre-line">{booking.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Agreed price</p>
                <p className="font-medium text-gray-800">${booking.price}</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Estimated time</p>
                <p className="font-medium text-gray-800">{booking.estimated_time ?? 'Not specified'}</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Location</p>
                <p className="font-medium text-gray-800">
                  {booking.city}{booking.district ? `, ${booking.district}` : ''}
                </p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">
                  {booking.status === 'cancelled' ? 'Cancelled on' : 'Completed on'}
                </p>
                <p className="font-medium text-gray-800">
                  {formatDate(booking.status === 'cancelled' ? booking.cancelled_at : booking.completed_at)}
                </p>
              </div>
            </div>

            {booking.status === 'cancelled' && booking.cancellation_reason && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-xs text-red-400 mb-1">Cancellation reason</p>
                <p className="text-sm text-red-700">{booking.cancellation_reason}</p>
              </div>
            )}

            {booking.message && (
              <div className="bg-gray-100 rounded-xl p-4">
                <p className="text-gray-400 text-xs mb-1">Provider&apos;s message with the quote</p>
                <p className="text-gray-800 text-sm">{booking.message}</p>
              </div>
            )}
          </section>

          {/* Right: provider + review */}
          <aside className="space-y-6">

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Your provider</h2>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-xl font-bold text-blue-500">
                  {booking.provider_name?.[0] ?? 'P'}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{booking.provider_name}</p>
                  <p className="text-xs text-gray-500">
                    {booking.is_verified ? '✓ Verified provider' : 'Unverified'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-100 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">Rating</p>
                  <p className="font-medium text-gray-800">
                    {providerRating != null && providerRating > 0
                      ? `⭐ ${providerRating.toFixed(1)} (${booking.provider_total_reviews ?? 0})`
                      : 'No ratings yet'}
                  </p>
                </div>
                <div className="bg-gray-100 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">Jobs done</p>
                  <p className="font-medium text-gray-800">{booking.completed_jobs ?? 0}</p>
                </div>
              </div>

              {showContact && (
                <div className="mt-4 text-sm space-y-1">
                  <p className="text-gray-400 text-xs">Contact</p>
                  <p className="text-gray-800">{booking.provider_email}</p>
                  {booking.provider_phone && <p className="text-gray-800">{booking.provider_phone}</p>}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">
                {my_review ? 'Your review' : 'Rate your provider'}
              </h2>

              {/* Case 1: already reviewed */}
              {my_review && (
                <div className="space-y-3">
                  <StarDisplay value={my_review.rating} />
                  <p className="text-sm text-gray-700">{my_review.comment ?? 'No comment'}</p>
                  <p className="text-xs text-gray-400">Posted {formatDate(my_review.created_at)}</p>
                </div>
              )}

              {/* Case 2: can review now */}
              {canReview && (
                <div className="space-y-4">
                  <StarRating value={rating} onChange={setRating} />

                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="How was the work? (optional)"
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 outline-none resize-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />

                  {formError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2">
                      <p className="text-sm text-red-600">{formError}</p>
                    </div>
                  )}

                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full px-4 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 active:scale-98 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Submitting...' : 'Submit review'}
                  </button>
                </div>
              )}

              {/* Case 3: not reviewable yet */}
              {!my_review && !canReview && (
                <p className="text-sm text-gray-500 text-center py-4">
                  {booking.status === 'cancelled'
                    ? 'Cancelled bookings can’t be reviewed.'
                    : 'You can review once the work is completed.'}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}