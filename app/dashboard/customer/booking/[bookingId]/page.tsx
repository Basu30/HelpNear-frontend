// 'use client'

// import { useEffect, useState } from 'react'
// import { useParams, useRouter } from 'next/navigation'
// import { useAuth } from '@/lib/auth-context'
// import { getBookingById } from '@/services/booking.service'
// import { createProviderReview } from '@/services/reviews.service'
// import type { GetBookingDetailResponse } from '@/types/booking'

// const statusColors: Record<string, string> = {
//   in_progress: 'bg-green-100 text-green-700',
//   confirmed:   'bg-yellow-100 text-yellow-700',
//   completed:   'bg-gray-100 text-gray-700',
//   cancelled:   'bg-red-100 text-red-700',
// }

// // Reusable: the provider side can use the same component later
// function StarRating({ value, onChange }: { value: number; onChange: (n: number) => void }) {
//   const [hover, setHover] = useState(0)

//   return (
//     <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
//       {[1, 2, 3, 4, 5].map(n => (
//         <button
//           key={n}
//           type="button"
//           aria-label={`${n} star${n > 1 ? 's' : ''}`}
//           onMouseEnter={() => setHover(n)}
//           onClick={() => onChange(n)}
//           className={`text-4xl transition ${n <= (hover || value) ? 'text-yellow-400' : 'text-gray-300'}`}
//         >
//           ★
//         </button>
//       ))}
//     </div>
//   )
// }

// function StarDisplay({ value }: { value: number }) {
//   return (
//     <span className="text-xl text-yellow-400" aria-label={`${value} out of 5 stars`}>
//       {'★'.repeat(value)}
//       <span className="text-gray-300">{'★'.repeat(5 - value)}</span>
//     </span>
//   )
// }

// const formatDate = (d: string | null) =>
//   d ? new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'

// export default function CustomerBookingDetail() {
//   const { bookingId } = useParams()
//   const router = useRouter()
//   const { token, isLoading } = useAuth()

//   const [data, setData] = useState<GetBookingDetailResponse | null>(null)
//   const [loading, setLoading] = useState(true)
//   const [loadError, setLoadError] = useState<string | null>(null)

//   const [rating, setRating] = useState(0)
//   const [comment, setComment] = useState('')
//   const [submitting, setSubmitting] = useState(false)
//   const [formError, setFormError] = useState<string | null>(null)

//   useEffect(() => {
//     if (isLoading || !token) return

//     getBookingById(String(bookingId), token)
//       .then(setData)
//       .catch(err => setLoadError(err.message))
//       .finally(() => setLoading(false))
//   }, [isLoading, token, bookingId])

//   if (loading) {
//     return (
//       <main className="flex justify-center items-center min-h-[60vh] text-black">
//         <p className="text-lg font-medium">Loading booking...</p>
//       </main>
//     )
//   }

//   if (loadError || !data) {
//     return (
//       <main className="flex flex-col justify-center items-center min-h-[60vh] gap-4">
//         <p className="text-red-500">{loadError ?? 'Booking not found'}</p>
//         <button
//           onClick={() => router.push('/dashboard/customer/booking')}
//           className="px-4 py-2 rounded-xl border border-gray-300 text-black hover:bg-gray-50"
//         >
//           Back to bookings
//         </button>
//       </main>
//     )
//   }

//   const { booking, my_review } = data
//   const canReview = booking.status === 'completed' && !my_review
//   const providerRating = booking.provider_rating != null ? Number(booking.provider_rating) : null
//   const showContact = booking.status !== 'cancelled'

//   const handleSubmit = async () => {
//     if (!token) return
//     if (rating < 1) {
//       setFormError('Please choose a star rating')
//       return
//     }

//     setSubmitting(true)
//     setFormError(null)

//     try {
//       const res = await createProviderReview(
//         String(bookingId),
//         { rating, comment: comment.trim() || undefined },
//         token
//       )
//       // The form turns into "Your review" without a reload
//       setData({ ...data, my_review: res.review })
//     } catch (err) {
//       if (err instanceof Error) setFormError(err.message)
//     } finally {
//       setSubmitting(false)
//     }
//   }

//   return (
//     <main className="text-black min-h-screen bg-gray-100 p-4 md:p-6">
//       <div className="max-w-6xl mx-auto">

//         <button
//           onClick={() => router.push('/dashboard/customer/booking')}
//           className="mb-4 text-sm font-medium text-gray-600 hover:text-black"
//         >
//           ← Back to bookings
//         </button>

//         <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 items-start">

//           {/* Left: the job and the agreement */}
//           <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
//             <div className="flex items-start justify-between gap-3">
//               <div>
//                 <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{booking.title}</h1>
//                 <p className="text-sm text-gray-500 mt-1">
//                   Booked on {formatDate(booking.created_at)}
//                 </p>
//               </div>
//               <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[booking.status] ?? 'bg-gray-100 text-gray-700'}`}>
//                 {booking.status.toUpperCase()}
//               </span>
//             </div>

//             <div>
//               <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
//               <p className="text-gray-600 leading-7 whitespace-pre-line">{booking.description}</p>
//             </div>

//             <div className="grid grid-cols-2 gap-3 text-sm">
//               <div className="bg-gray-100 rounded-xl p-3">
//                 <p className="text-gray-400 text-xs mb-1">Agreed price</p>
//                 <p className="font-medium text-gray-800">${booking.price}</p>
//               </div>
//               <div className="bg-gray-100 rounded-xl p-3">
//                 <p className="text-gray-400 text-xs mb-1">Estimated time</p>
//                 <p className="font-medium text-gray-800">{booking.estimated_time ?? 'Not specified'}</p>
//               </div>
//               <div className="bg-gray-100 rounded-xl p-3">
//                 <p className="text-gray-400 text-xs mb-1">Location</p>
//                 <p className="font-medium text-gray-800">
//                   {booking.city}{booking.district ? `, ${booking.district}` : ''}
//                 </p>
//               </div>
//               <div className="bg-gray-100 rounded-xl p-3">
//                 <p className="text-gray-400 text-xs mb-1">
//                   {booking.status === 'cancelled' ? 'Cancelled on' : 'Completed on'}
//                 </p>
//                 <p className="font-medium text-gray-800">
//                   {formatDate(booking.status === 'cancelled' ? booking.cancelled_at : booking.completed_at)}
//                 </p>
//               </div>
//             </div>

//             {booking.status === 'cancelled' && booking.cancellation_reason && (
//               <div className="rounded-xl border border-red-200 bg-red-50 p-4">
//                 <p className="text-xs text-red-400 mb-1">Cancellation reason</p>
//                 <p className="text-sm text-red-700">{booking.cancellation_reason}</p>
//               </div>
//             )}

//             {booking.message && (
//               <div className="bg-gray-100 rounded-xl p-4">
//                 <p className="text-gray-400 text-xs mb-1">Provider&apos;s message with the quote</p>
//                 <p className="text-gray-800 text-sm">{booking.message}</p>
//               </div>
//             )}
//           </section>

//           {/* Right: provider + review */}
//           <aside className="space-y-6">

//             <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
//               <h2 className="font-semibold text-gray-900 mb-4">Your provider</h2>

//               <div className="flex items-center gap-3 mb-4">
//                 <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-xl font-bold text-blue-500">
//                   {booking.provider_name?.[0] ?? 'P'}
//                 </div>
//                 <div>
//                   <p className="font-bold text-gray-900">{booking.provider_name}</p>
//                   <p className="text-xs text-gray-500">
//                     {booking.is_verified ? '✓ Verified provider' : 'Unverified'}
//                   </p>
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 gap-3 text-sm">
//                 <div className="bg-gray-100 rounded-xl p-3">
//                   <p className="text-gray-400 text-xs mb-1">Rating</p>
//                   <p className="font-medium text-gray-800">
//                     {providerRating != null && providerRating > 0
//                       ? `⭐ ${providerRating.toFixed(1)} (${booking.provider_total_reviews ?? 0})`
//                       : 'No ratings yet'}
//                   </p>
//                 </div>
//                 <div className="bg-gray-100 rounded-xl p-3">
//                   <p className="text-gray-400 text-xs mb-1">Jobs done</p>
//                   <p className="font-medium text-gray-800">{booking.completed_jobs ?? 0}</p>
//                 </div>
//               </div>

//               {showContact && (
//                 <div className="mt-4 text-sm space-y-1">
//                   <p className="text-gray-400 text-xs">Contact</p>
//                   <p className="text-gray-800">{booking.provider_email}</p>
//                   {booking.provider_phone && <p className="text-gray-800">{booking.provider_phone}</p>}
//                 </div>
//               )}
//             </div>

//             <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
//               <h2 className="font-semibold text-gray-900 mb-4">
//                 {my_review ? 'Your review' : 'Rate your provider'}
//               </h2>

//               {/* Case 1: already reviewed */}
//               {my_review && (
//                 <div className="space-y-3">
//                   <StarDisplay value={my_review.rating} />
//                   <p className="text-sm text-gray-700">{my_review.comment ?? 'No comment'}</p>
//                   <p className="text-xs text-gray-400">Posted {formatDate(my_review.created_at)}</p>
//                 </div>
//               )}

//               {/* Case 2: can review now */}
//               {canReview && (
//                 <div className="space-y-4">
//                   <StarRating value={rating} onChange={setRating} />

//                   <textarea
//                     rows={4}
//                     maxLength={1000}
//                     value={comment}
//                     onChange={e => setComment(e.target.value)}
//                     placeholder="How was the work? (optional)"
//                     className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 outline-none resize-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
//                   />

//                   {formError && (
//                     <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2">
//                       <p className="text-sm text-red-600">{formError}</p>
//                     </div>
//                   )}

//                   <button
//                     onClick={handleSubmit}
//                     disabled={submitting}
//                     className="w-full px-4 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 active:scale-98 transition disabled:opacity-50 disabled:cursor-not-allowed"
//                   >
//                     {submitting ? 'Submitting...' : 'Submit review'}
//                   </button>
//                 </div>
//               )}

//               {/* Case 3: not reviewable yet */}
//               {!my_review && !canReview && (
//                 <p className="text-sm text-gray-500 text-center py-4">
//                   {booking.status === 'cancelled'
//                     ? 'Cancelled bookings can’t be reviewed.'
//                     : 'You can review once the work is completed.'}
//                 </p>
//               )}
//             </div>
//           </aside>
//         </div>
//       </div>
//     </main>
//   )
// }

'use client'

import Link from "next/link"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { getBookingById, cancelBooking } from "@/services/booking.service"
import { createProviderReview } from "@/services/reviews.service"
import type { BookingDetail, MyReview } from "@/types/booking"
import Stars from "@/components/UI/Stars"

const cardClass = "bg-white border border-gray-200 rounded-2xl p-5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

const statusColors: Record<string, string> = {
    in_progress: 'bg-green-100 text-green-700',
    confirmed: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
    disputed: 'bg-orange-100 text-orange-700',
}

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

const formatDateTime = (iso?: string | null) =>
    iso
        ? new Date(iso).toLocaleString('en-CA', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
        : null

export default function CustomerBookingDetail() {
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
    const [loading, setLoading]         = useState(true)
    const [loadError, setLoadError]     = useState<string | null>(null)   // page failed to load
    const [actionError, setActionError] = useState<string | null>(null)   // cancel / review failed
    const [cancelling, setCancelling]   = useState(false)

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

    const handleCancel = async () => {
        if (!token) return
        if (!window.confirm('Cancel this booking? Your job will reopen so other providers can quote.')) return

        setActionError(null)
        setCancelling(true)

        try {
            await cancelBooking(String(bookingId), {}, token)
            await load()
        } catch (err) {
            if (err instanceof Error) setActionError(err.message)
        } finally {
            setCancelling(false)
        }
    }

    const handleSubmitReview = async () => {
        if (!token || rating === 0) return

        setActionError(null)
        setSubmitting(true)

        try {
            await createProviderReview(String(bookingId), { rating, comment: comment.trim() || undefined }, token)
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
            <button onClick={() => router.push('/dashboard/customer/booking')} className="text-blue-600 underline text-sm">
                Back to bookings
            </button>
        </div>
    )
    if (!booking) return null

    // ---------- DERIVED ----------
    const price = Number(booking.price) || 0
    const hasProviderReviews = (booking.provider_total_reviews ?? 0) > 0
    const providerRating = Number(booking.provider_rating ?? 0)

    const timeline = [
        { label: 'Booked',    when: formatDateTime(booking.created_at) },
        { label: 'Started',   when: formatDateTime(booking.start_time) },
        { label: 'Completed', when: formatDateTime(booking.completed_at) },
        { label: booking.cancellation_reason ? `Cancelled (${booking.cancellation_reason})` : 'Cancelled', when: formatDateTime(booking.cancelled_at) },
    ].filter(t => t.when)

    return (
        <main className="h-[100vh] overflow-auto text-black bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3">

            {/* HEADER */}
            <Link href="/dashboard/customer/booking" className="text-sm text-blue-600 hover:underline">← Back to bookings</Link>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-2 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                    <h1 className="text-2xl font-bold truncate">{booking.title}</h1>
                    <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium ${statusColors[booking.status] ?? 'bg-gray-100 text-gray-700'}`}>
                        {booking.status.replace('_', ' ').toUpperCase()}
                    </span>
                </div>

                {booking.status === 'confirmed' && (
                    <button onClick={handleCancel} disabled={cancelling}
                        className="px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-red-500 text-sm font-semibold hover:bg-red-50 disabled:opacity-50">
                        {cancelling ? 'Cancelling...' : 'Cancel booking'}
                    </button>
                )}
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

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Agreed price</p>
                                <p className="font-bold text-lg">${price}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Estimated time</p>
                                <p className="font-medium">{booking.estimated_time ?? 'Not specified'}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3 col-span-2 md:col-span-1">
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
                                <p className="text-xs text-gray-500 mb-0.5">Message from {booking.provider_name}</p>
                                <p className="text-sm text-gray-700">{booking.message}</p>
                            </div>
                        )}
                    </div>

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

                    {/* REVIEW THE PROVIDER */}
                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Review {booking.provider_name}</h2>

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
                                        Your review helps other customers choose the right provider.
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <Stars value={rating} onChange={setRating} />
                                        <span className="text-sm text-gray-500">{RATING_LABELS[rating]}</span>
                                    </div>
                                    <textarea
                                        value={comment}
                                        onChange={e => setComment(e.target.value)}
                                        placeholder="How was the work? (optional)"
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
                            <p className="text-sm text-gray-400">You can review the provider once the job is completed.</p>
                        )}
                    </div>
                </div>

                {/* RIGHT: PROVIDER */}
                <div className="flex flex-col gap-4">
                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Your provider</h2>

                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 font-bold text-lg flex items-center justify-center">
                                {booking.provider_name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <p className="font-semibold truncate">{booking.provider_name}</p>
                                <p className="text-xs text-gray-500 truncate">
                                    {[booking.provider_district, booking.provider_city].filter(Boolean).join(', ') || 'Location not set'}
                                </p>
                            </div>
                            <span className={`ml-auto shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${
                                booking.is_verified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                            }`}>
                                {booking.is_verified ? '✓ Verified' : 'Unverified'}
                            </span>
                        </div>

                        {/* TRUST SUMMARY */}
                        <div className="grid grid-cols-3 gap-2 text-center mb-3">
                            <div className="bg-gray-100 rounded-xl py-2">
                                <p className="font-bold">{hasProviderReviews ? providerRating.toFixed(1) : 'New'}</p>
                                <p className="text-[11px] text-gray-500">{hasProviderReviews ? `${booking.provider_total_reviews} reviews` : 'no reviews'}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl py-2">
                                <p className="font-bold">{booking.completed_jobs ?? 0}</p>
                                <p className="text-[11px] text-gray-500">jobs done</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl py-2">
                                <p className="font-bold">{booking.experience_years ?? 0}</p>
                                <p className="text-[11px] text-gray-500">yrs exp.</p>
                            </div>
                        </div>

                        {booking.bio && (
                            <p className="text-sm text-gray-600 line-clamp-4 mb-3">{booking.bio}</p>
                        )}

                        {/* CONTACT (shared because you accepted this provider's quote) */}
                        <div className="space-y-2 text-sm">
                            {booking.provider_phone && (
                                <a href={`tel:${booking.provider_phone}`} className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 hover:bg-blue-50">
                                    📞 <span className="truncate">{booking.provider_phone}</span>
                                </a>
                            )}
                            {booking.provider_email && (
                                <a href={`mailto:${booking.provider_email}`} className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 hover:bg-blue-50">
                                    ✉️ <span className="truncate">{booking.provider_email}</span>
                                </a>
                            )}
                            <Link href="/dashboard/customer/c_messages"
                                className="flex items-center justify-center gap-2 rounded-lg bg-blue-500 text-white font-semibold px-3 py-2 hover:bg-blue-600">
                                💬 Message provider
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}