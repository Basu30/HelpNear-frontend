'use client'

import Link from "next/link"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { getBookingById, startBooking, completeBooking, cancelBooking } from "@/services/booking.service"
import { createCustomerReview } from "@/services/reviews.service"
import type { BookingDetail, MyReview } from "@/types/booking"
import JobPhotos from "@/components/UI/JobPhotos"

const cardClass = "bg-white border border-gray-200 rounded-2xl p-5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

const statusColors: Record<string, string> = {
    in_progress: 'bg-green-100 text-green-700',
    confirmed: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
    disputed: 'bg-orange-100 text-orange-700',
}

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

// SMALL LOCAL STAR HELPERS (swap for your StarRating / StarDisplay if you prefer)
function Stars({ value, onChange, size = 'text-3xl' }: { value: number; onChange?: (n: number) => void; size?: string }) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(n => (
                <button
                    key={n}
                    type="button"
                    disabled={!onChange}
                    onClick={() => onChange?.(n)}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                    className={`${size} leading-none ${n <= value ? 'text-yellow-400' : 'text-gray-300'} ${onChange ? 'hover:scale-110 transition cursor-pointer' : 'cursor-default'}`}
                >
                    ★
                </button>
            ))}
        </div>
    )
}

const formatDateTime = (iso?: string | null) =>
    iso
        ? new Date(iso).toLocaleString('en-CA', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
        : null

export default function ProviderBookingDetail() {
    const { token, isLoading } = useAuth()
    const { bookingId } = useParams<{ bookingId: string }>()
    const router = useRouter()

    const [booking, setBooking]   = useState<BookingDetail | null>(null)
    const [myReview, setMyReview] = useState<MyReview | null>(null)

    // REVIEW FORM
    const [rating, setRating]   = useState(0)
    const [comment, setComment] = useState('')
    const [submitting, setSubmitting] = useState(false)

    // UI
    const [loading, setLoading]       = useState(true)
    const [loadError, setLoadError]   = useState<string | null>(null)     // page failed to load
    const [actionError, setActionError] = useState<string | null>(null)   // start / complete / cancel / review failed
    const [acting, setActing]         = useState(false)

    const load = async () => {
        if (!token) return
        const data = await getBookingById(String(bookingId), token)
        setBooking(data.booking)
        setMyReview(data.my_review)
    }

    useEffect(() => {
        if (isLoading || !token) return

        load()
            .catch(err => setLoadError(err instanceof Error ? err.message : 'Failed to load booking.'))
            .finally(() => setLoading(false))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoading, token, bookingId])

    // ONE HELPER FOR START / COMPLETE / CANCEL: run the request, then reload so every field is fresh
    const runAction = async (action: () => Promise<unknown>) => {
        setActionError(null)
        setActing(true)
        try {
            await action()
            await load()
        } catch (err) {
            if (err instanceof Error) setActionError(err.message)
        } finally {
            setActing(false)
        }
    }

    const handleStart = () => token && runAction(() => startBooking(String(bookingId), token))

    const handleComplete = () => {
        if (!token || !window.confirm('Mark this job as complete?')) return
        runAction(() => completeBooking(String(bookingId), token))
    }

    const handleCancel = () => {
        if (!token || !window.confirm('Cancel this booking? The job will reopen for other quotes.')) return
        runAction(() => cancelBooking(String(bookingId), {}, token))
    }

    const handleSubmitReview = async () => {
        if (!token || rating === 0) return
        setActionError(null)
        setSubmitting(true)

        try {
            await createCustomerReview(String(bookingId), { rating, comment: comment.trim() || undefined }, token)
            await load()   // brings back my_review from the server
        } catch (err) {
            if (err instanceof Error) setActionError(err.message)
        } finally {
            setSubmitting(false)
        }
    }

    if (loading)   return <p className="text-gray-400 text-center mt-20">Loading booking...</p>
    if (loadError) return (
        <div className="text-center mt-20">
            <p className="text-red-500 mb-3">{loadError}</p>
            <button onClick={() => router.push('/dashboard/provider/accepted')} className="text-blue-600 underline text-sm">
                Back to bookings
            </button>
        </div>
    )
    if (!booking) return null

    // ---------- DERIVED ----------
    const price = Number(booking.price) || 0
    const hasCustomerReviews = (booking.customer_total_reviews ?? 0) > 0
    const customerRating = Number(booking.customer_rating ?? 0)

    const done      = booking.customer_completed_bookings ?? 0
    const cancelled = booking.customer_cancelled_bookings ?? 0
    const reliability = done + cancelled > 0 ? Math.round((done / (done + cancelled)) * 100) : null

    const timeline = [
        { label: 'Booked',    when: formatDateTime(booking.created_at) },
        { label: 'Started',   when: formatDateTime(booking.start_time) },
        { label: 'Completed', when: formatDateTime(booking.completed_at) },
        { label: booking.cancellation_reason ? `Cancelled (${booking.cancellation_reason})` : 'Cancelled', when: formatDateTime(booking.cancelled_at) },
    ].filter(t => t.when)

    const budget = booking.budget_min != null && booking.budget_max != null
        ? `$${booking.budget_min} - $${booking.budget_max}`
        : 'Not set'

    return (
        <main className="h-[100vh] overflow-auto text-black bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3">

            {/* HEADER */}
            <Link href="/dashboard/provider/accepted" className="text-sm text-blue-600 hover:underline">← Back to bookings</Link>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-2 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                    <h1 className="text-2xl font-bold truncate">{booking.title}</h1>
                    <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium ${statusColors[booking.status] ?? 'bg-gray-100 text-gray-700'}`}>
                        {booking.status.replace('_', ' ').toUpperCase()}
                    </span>
                </div>

                <div className="flex gap-2">
                    {booking.status === 'confirmed' && (
                        <>
                            <button onClick={handleStart} disabled={acting}
                                className="px-4 py-1.5 rounded-lg bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-50 active:scale-98">
                                {acting ? 'Working...' : 'Start job'}
                            </button>
                            <button onClick={handleCancel} disabled={acting}
                                className="px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-red-500 text-sm font-semibold hover:bg-red-50 disabled:opacity-50">
                                Cancel
                            </button>
                        </>
                    )}
                    {booking.status === 'in_progress' && (
                        <button onClick={handleComplete} disabled={acting}
                            className="px-4 py-1.5 rounded-lg bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-50 active:scale-98">
                            {acting ? 'Working...' : 'Complete job'}
                        </button>
                    )}
                </div>
            </div>

            {actionError && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2">
                    <p className="text-sm text-red-600">{actionError}</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* LEFT: JOB + TIMELINE + REVIEW */}
                <div className="lg:col-span-2 flex flex-col gap-4">

                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Job details</h2>
                        <p className="text-sm text-gray-700 whitespace-pre-line mb-4">
                            {booking.description || 'No description provided.'}
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Agreed price</p>
                                <p className="font-bold text-lg">${price}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Customer budget</p>
                                <p className="font-medium">{budget}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Estimated time</p>
                                <p className="font-medium">{booking.estimated_time ?? 'Not specified'}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Location</p>
                                <p className="font-medium">{booking.city}{booking.district ? `, ${booking.district}` : ''}</p>
                            </div>
                        </div>

                        {booking.address && (
                            <p className="mt-3 text-sm">
                                <span className="text-gray-400">Address: </span>
                                <span className="font-medium">{booking.address}</span>
                            </p>
                        )}

                        {booking.message && (
                            <div className="mt-4 border-l-4 border-blue-200 bg-blue-50 rounded-r-lg px-3 py-2">
                                <p className="text-xs text-gray-500 mb-0.5">Your quote message</p>
                                <p className="text-sm text-gray-700">{booking.message}</p>
                            </div>
                        )}
                    </div>

                     <JobPhotos
                        jobId={booking.job_request_id}
                        jobStatus={booking.job_status}
                        bookingStatus={booking.status}
                        canUpload
                    />

                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Timeline</h2>
                        <ol className="space-y-3">
                            {timeline.map(t => (
                                <li key={t.label} className="flex items-start gap-3">
                                    <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                                    <span className="text-sm">
                                        <span className="font-medium">{t.label}</span>
                                        <span className="text-gray-500"> · {t.when}</span>
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>

                    {/* REVIEW THE CUSTOMER */}
                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Review the customer</h2>

                        {booking.status === 'completed' ? (
                            myReview ? (
                                <div>
                                    <Stars value={myReview.rating} size="text-2xl" />
                                    <p className="text-sm text-gray-700 mt-2">
                                        {myReview.comment || <span className="text-gray-400">No comment.</span>}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-2">
                                        Submitted {formatDateTime(myReview.created_at)}. Reviews cannot be edited.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <p className="text-sm text-gray-500">
                                        Your review helps other providers know what to expect.
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <Stars value={rating} onChange={setRating} />
                                        <span className="text-sm text-gray-500">{RATING_LABELS[rating]}</span>
                                    </div>
                                    <textarea
                                        value={comment}
                                        onChange={e => setComment(e.target.value)}
                                        placeholder="How was working with this customer? (optional)"
                                        rows={3}
                                        maxLength={500}
                                        className="w-full rounded-xl border border-gray-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                    />
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-gray-400">{comment.length}/500</span>
                                        <button
                                            onClick={handleSubmitReview}
                                            disabled={rating === 0 || submitting}
                                            className="px-5 py-2 rounded-xl bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-50 active:scale-98">
                                            {submitting ? 'Submitting...' : 'Submit review'}
                                        </button>
                                    </div>
                                </div>
                            )
                        ) : booking.status === 'cancelled' ? (
                            <p className="text-sm text-gray-400">Cancelled bookings cannot be reviewed.</p>
                        ) : (
                            <p className="text-sm text-gray-400">You can review the customer once the job is completed.</p>
                        )}
                    </div>
                </div>

                {/* RIGHT: CUSTOMER */}
                <div className="flex flex-col gap-4">
                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Customer</h2>

                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 font-bold text-lg flex items-center justify-center">
                                {booking.customer_name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <p className="font-semibold truncate">{booking.customer_name}</p>
                                <p className="text-xs text-gray-500 truncate">
                                    {[booking.customer_district, booking.customer_city].filter(Boolean).join(', ') || 'Location not set'}
                                </p>
                            </div>
                        </div>

                        {/* TRUST SUMMARY */}
                        <div className="grid grid-cols-3 gap-2 text-center mb-4">
                            <div className="bg-gray-100 rounded-xl py-2">
                                <p className="font-bold">{hasCustomerReviews ? customerRating.toFixed(1) : 'New'}</p>
                                <p className="text-[11px] text-gray-500">{hasCustomerReviews ? `${booking.customer_total_reviews} reviews` : 'no reviews'}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl py-2">
                                <p className="font-bold">{done}</p>
                                <p className="text-[11px] text-gray-500">completed</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl py-2">
                                <p className="font-bold">{reliability !== null ? `${reliability}%` : '-'}</p>
                                <p className="text-[11px] text-gray-500">reliability</p>
                            </div>
                        </div>

                        {/* CONTACT (shared because the customer accepted your quote) */}
                        <div className="space-y-2 text-sm">
                            {booking.customer_phone && (
                                <a href={`tel:${booking.customer_phone}`} className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 hover:bg-blue-50">
                                    📞 <span className="truncate">{booking.customer_phone}</span>
                                </a>
                            )}
                            {booking.customer_email && (
                                <a href={`mailto:${booking.customer_email}`} className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 hover:bg-blue-50">
                                    ✉️ <span className="truncate">{booking.customer_email}</span>
                                </a>
                            )}
                            <Link href="/dashboard/provider/p_messages"
                                className="flex items-center justify-center gap-2 rounded-lg bg-blue-500 text-white font-semibold px-3 py-2 hover:bg-blue-600">
                                💬 Message customer
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}