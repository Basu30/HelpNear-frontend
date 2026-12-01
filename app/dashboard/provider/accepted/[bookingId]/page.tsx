'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getBookingById, startBooking, completeBooking, cancelBooking } from '@/services/booking.service'
import { createCustomerReview } from '@/services/reviews.service'
import { StarRating, StarDisplay } from '@/components/UI/StarRating'
import type { GetBookingDetailResponse } from '@/types/booking'

const statusColors: Record<string, string> = {
  in_progress: 'bg-green-100 text-green-700',
  confirmed:   'bg-yellow-100 text-yellow-700',
  completed:   'bg-gray-100 text-gray-700',
  cancelled:   'bg-red-100 text-red-700',
}

const formatDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'

export default function ProviderBookingDetail() {
  const { bookingId } = useParams()
  const router = useRouter()
  const { token, isLoading } = useAuth()

  const [data, setData] = useState<GetBookingDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Booking actions (start / complete / cancel)
  const [acting, setActing] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  // Review form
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
          onClick={() => router.push('/dashboard/provider/accepted')}
          className="px-4 py-2 rounded-xl border border-gray-300 text-black hover:bg-gray-50"
        >
          Back to accepted jobs
        </button>
      </main>
    )
  }

  const { booking, my_review } = data
  const canReview = booking.status === 'completed' && !my_review
  const customerRating = booking.customer_rating != null ? Number(booking.customer_rating) : null
  const showContact = booking.status !== 'cancelled'

  // One helper for the three actions, so the busy/error handling isn't copied three times
  const runAction = async (
    confirmText: string | null,
    action: () => Promise<void>
  ) => {
    if (!token) return
    if (confirmText && !window.confirm(confirmText)) return

    setActing(true)
    setActionError(null)
    try {
      await action()
    } catch (err) {
      if (err instanceof Error) setActionError(err.message)
    } finally {
      setActing(false)
    }
  }

  const handleStart = () =>
    runAction(null, async () => {
      const res = await startBooking(booking.id, token!)
      setData({ ...data, booking: { ...booking, status: 'in_progress', start_time: res.booking.updated_at } })
    })

  const handleComplete = () =>
    runAction('Mark this job as complete?', async () => {
      await completeBooking(booking.id, token!)
      setData({
        ...data,
        booking: { ...booking, status: 'completed', completed_at: new Date().toISOString() },
      })
    })

  const handleCancel = () =>
    runAction('Cancel this booking? The customer will be notified in their bookings.', async () => {
      await cancelBooking(booking.id, {}, token!)
      setData({
        ...data,
        booking: { ...booking, status: 'cancelled', cancelled_at: new Date().toISOString() },
      })
    })

  const handleSubmitReview = async () => {
    if (!token) return
    if (rating < 1) {
      setFormError('Please choose a star rating')
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      const res = await createCustomerReview(
        String(bookingId),
        { rating, comment: comment.trim() || undefined },
        token
      )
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
          onClick={() => router.push('/dashboard/provider/accepted')}
          className="mb-4 text-sm font-medium text-gray-600 hover:text-black"
        >
          ← Back to accepted jobs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 items-start">

          {/* Left: the job and the agreement */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{booking.title}</h1>
                <p className="text-sm text-gray-500 mt-1">Accepted on {formatDate(booking.created_at)}</p>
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
                <p className="text-gray-400 text-xs mb-1">Your price</p>
                <p className="font-medium text-gray-800">${booking.price}</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Estimated time</p>
                <p className="font-medium text-gray-800">{booking.estimated_time ?? 'Not specified'}</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3 col-span-2">
                <p className="text-gray-400 text-xs mb-1">Location</p>
                <p className="font-medium text-gray-800">
                  {booking.city}{booking.district ? `, ${booking.district}` : ''}
                </p>
                {showContact && booking.address && (
                  <p className="text-gray-600 mt-1">{booking.address}</p>
                )}
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Started</p>
                <p className="font-medium text-gray-800">{formatDate(booking.start_time)}</p>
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

            {/* Job actions */}
            {actionError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2">
                <p className="text-sm text-red-600">{actionError}</p>
              </div>
            )}

            {(booking.status === 'confirmed' || booking.status === 'in_progress') && (
              <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-200">
                {booking.status === 'confirmed' && (
                  <button
                    onClick={handleStart}
                    disabled={acting}
                    className="px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 active:scale-98 transition disabled:opacity-50"
                  >
                    {acting ? 'Working...' : 'Start job'}
                  </button>
                )}
                {booking.status === 'in_progress' && (
                  <button
                    onClick={handleComplete}
                    disabled={acting}
                    className="px-5 py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 active:scale-98 transition disabled:opacity-50"
                  >
                    {acting ? 'Working...' : 'Mark complete'}
                  </button>
                )}
                <button
                  onClick={handleCancel}
                  disabled={acting}
                  className="px-5 py-3 rounded-xl border border-red-300 text-red-500 font-medium hover:bg-red-50 transition disabled:opacity-50"
                >
                  Cancel booking
                </button>
              </div>
            )}
          </section>

          {/* Right: customer + review */}
          <aside className="space-y-6">

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Your customer</h2>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-xl font-bold text-blue-500">
                  {booking.customer_name?.[0] ?? 'C'}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{booking.customer_name}</p>
                  <p className="text-xs text-gray-500">{booking.customer_city ?? 'Location not set'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-100 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">Rating</p>
                  <p className="font-medium text-gray-800">
                    {customerRating != null && customerRating > 0
                      ? `⭐ ${customerRating.toFixed(1)} (${booking.customer_total_reviews ?? 0})`
                      : 'No ratings yet'}
                  </p>
                </div>
                <div className="bg-gray-100 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">Completed</p>
                  <p className="font-medium text-gray-800">{booking.customer_completed_bookings ?? 0}</p>
                </div>
                <div className="bg-gray-100 rounded-xl p-3 col-span-2">
                  <p className="text-gray-400 text-xs mb-1">Cancelled</p>
                  <p className="font-medium text-gray-800">{booking.customer_cancelled_bookings ?? 0}</p>
                </div>
              </div>

              {showContact && (
                <div className="mt-4 text-sm space-y-1">
                  <p className="text-gray-400 text-xs">Contact</p>
                  <p className="text-gray-800">{booking.customer_email}</p>
                  {booking.customer_phone && <p className="text-gray-800">{booking.customer_phone}</p>}
                  <button
                    onClick={() => router.push('/dashboard/provider/p_messages')}
                    className="mt-3 w-full px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium hover:bg-gray-50"
                  >
                    Open chat
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">
                {my_review ? 'Your review' : 'Rate your customer'}
              </h2>

              {my_review && (
                <div className="space-y-3">
                  <StarDisplay value={my_review.rating} />
                  <p className="text-sm text-gray-700">{my_review.comment ?? 'No comment'}</p>
                  <p className="text-xs text-gray-400">Posted {formatDate(my_review.created_at)}</p>
                </div>
              )}

              {canReview && (
                <div className="space-y-4">
                  <StarRating value={rating} onChange={setRating} />

                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="How was working with this customer? (optional)"
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 outline-none resize-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />

                  {formError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2">
                      <p className="text-sm text-red-600">{formError}</p>
                    </div>
                  )}

                  <button
                    onClick={handleSubmitReview}
                    disabled={submitting}
                    className="w-full px-4 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 active:scale-98 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Submitting...' : 'Submit review'}
                  </button>
                </div>
              )}

              {!my_review && !canReview && (
                <p className="text-sm text-gray-500 text-center py-4">
                  {booking.status === 'cancelled'
                    ? 'Cancelled bookings can’t be reviewed.'
                    : 'You can review once the job is completed.'}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}