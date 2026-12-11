'use client'

import Link from "next/link"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { getBookingById, cancelBooking } from "@/services/booking.service"
import { createProviderReview } from "@/services/reviews.service"
import type { BookingDetail, MyReview } from "@/types/booking"
import Stars from "@/components/UI/Stars"
import { useLocale, useTranslations } from "next-intl"
import Skeleton from "@/components/UI/Skeleton"
import ReportButton from "@/components/UI/ReportButton"
import JobPhotos from "@/components/UI/JobPhotos"

const cardClass = "bg-white border border-gray-200 rounded-2xl p-5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

const statusColors: Record<string, string> = {
    in_progress: 'bg-green-100 text-green-700',
    confirmed: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
    disputed: 'bg-orange-100 text-orange-700',
}

const LOCALES: Record<string, string> = { en: 'en-CA', mn: 'mn-MN' }

const formatDateTime = (iso: string | null | undefined, loc: string) =>
    iso
        ? new Date(iso).toLocaleString(loc, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
        : null

export default function CustomerBookingDetail() {
    const { token, isLoading } = useAuth()
    const { bookingId } = useParams<{ bookingId: string }>()
    const router = useRouter()
    const t = useTranslations('Customer')
    const tStatus = useTranslations('Status')
    const tCommon = useTranslations('Common')
    const loc = LOCALES[useLocale()] ?? 'en-CA'
    const ratingLabels = ['', t('ratingPoor'), t('ratingFair'), t('ratingGood'), t('ratingVeryGood'), t('ratingExcellent')]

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
    const [reloadKey, setReloadKey]     = useState(0)

    const load = async () => {
        if (!token) return
        const data = await getBookingById(String(bookingId), token)
        setBooking(data.booking)
        setMyReview(data.my_review)
    }

    useEffect(() => {
        if (isLoading || !token) return

        setLoading(true)
        setLoadError(null)
        load()
            .catch(err => setLoadError(err instanceof Error ? err.message : t('loadBookingFailed')))
            .finally(() => setLoading(false))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoading, token, bookingId, reloadKey])

    const handleCancel = async () => {
        if (!token) return
        if (!window.confirm(t('cancelBookingConfirm'))) return

        setActionError(null)
        setCancelling(true)

        try {
            await cancelBooking(String(bookingId), {}, token)
            await load()
        } catch (err) {
            setActionError(err instanceof Error ? err.message : t('actionFailed'))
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
            setActionError(err instanceof Error ? err.message : t('actionFailed'))
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return (
        <main className="h-full overflow-auto md:px-10 md:py-6 p-3">
            <Skeleton className="h-4 w-32 mb-3" />
            <Skeleton className="h-9 w-72 mb-4" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Skeleton className="h-64 lg:col-span-2" />
                <Skeleton className="h-64" />
            </div>
        </main>
    )
    if (loadError) return (
        <div className="text-center mt-20">
            <p className="text-red-500 mb-3">{loadError}</p>
            <div className="flex justify-center gap-4 text-sm">
                <button onClick={() => setReloadKey(k => k + 1)} className="text-blue-600 underline cursor-pointer">{tCommon('tryAgain')}</button>
                <button onClick={() => router.push('/dashboard/customer/booking')} className="text-blue-600 underline cursor-pointer">
                    {t('backToBookings')}
                </button>
            </div>
        </div>
    )
    if (!booking) return null

    // ---------- DERIVED ----------
    const price = Number(booking.price) || 0
    const hasProviderReviews = (booking.provider_total_reviews ?? 0) > 0
    const providerRating = Number(booking.provider_rating ?? 0)

    const timeline = [
        { label: t('tlBooked'),    when: formatDateTime(booking.created_at, loc) },
        { label: t('tlStarted'),   when: formatDateTime(booking.start_time, loc) },
        { label: t('tlCompleted'), when: formatDateTime(booking.completed_at, loc) },
        { label: booking.cancellation_reason ? t('tlCancelledReason', { reason: booking.cancellation_reason }) : t('tlCancelled'), when: formatDateTime(booking.cancelled_at, loc) },
    ].filter(row => row.when)

    return (
        <main className="h-full overflow-auto text-black bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3">

            {/* HEADER */}
            <Link href="/dashboard/customer/booking" className="text-sm text-blue-600 hover:underline">← {t('backToBookings')}</Link>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-2 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                    <h1 className="text-2xl font-bold truncate">{booking.title}</h1>
                    <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium ${statusColors[booking.status] ?? 'bg-gray-100 text-gray-700'}`}>
                        {tStatus(booking.status).toUpperCase()}
                    </span>
                </div>

                {booking.status === 'confirmed' && (
                    <button onClick={handleCancel} disabled={cancelling}
                        className="px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-red-500 text-sm font-semibold hover:bg-red-50 disabled:opacity-50">
                        {cancelling ? t('cancelling') : t('cancelBooking')}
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
                        <h2 className="font-bold mb-3">{t('jobDetails')}</h2>
                        <p className="text-sm text-gray-700 whitespace-pre-line mb-4">
                            {booking.description || t('noDescription')}
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">{t('agreedPrice')}</p>
                                <p className="font-bold text-lg">${price}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">{t('estimatedTime')}</p>
                                <p className="font-medium">{booking.estimated_time ?? t('notSpecified')}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3 col-span-2 md:col-span-1">
                                <p className="text-gray-400 text-xs mb-1">{t('location')}</p>
                                <p className="font-medium">{booking.city}{booking.district ? `, ${booking.district}` : ''}</p>
                            </div>
                        </div>

                        {booking.address && (
                            <p className="mt-3 text-sm">
                                <span className="text-gray-400">{t('address')}: </span>
                                <span className="font-medium">{booking.address}</span>
                            </p>
                        )}

                        {booking.message && (
                            <div className="mt-4 border-l-4 border-blue-200 bg-blue-50 rounded-r-lg px-3 py-2">
                                <p className="text-xs text-gray-500 mb-0.5">{t('messageFrom', { name: booking.provider_name })}</p>
                                <p className="text-sm text-gray-700">{booking.message}</p>
                            </div>
                        )}
                    </div>

                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">{t('timeline')}</h2>
                        <ol className="space-y-3">
                            {timeline.map(row => (
                                <li key={row.label} className="flex items-start gap-3">
                                    <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                                    <span className="text-sm">
                                        <span className="font-medium">{row.label}</span>
                                        <span className="text-gray-500"> · {row.when}</span>
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>

                     <JobPhotos
                        jobId={booking.job_request_id}
                        jobStatus={booking.job_status}
                        bookingStatus={booking.status}
                        canUpload
                    />

                    {/* REVIEW THE PROVIDER */}
                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">{t('reviewTitle', { name: booking.provider_name })}</h2>

                        {booking.status === 'completed' ? (
                            myReview ? (
                                <div>
                                    <Stars value={myReview.rating} size="text-2xl" />
                                    <p className="text-sm text-gray-700 mt-2">
                                        {myReview.comment || <span className="text-gray-400">{t('noComment')}</span>}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-2">
                                        {t('submitted', { date: formatDateTime(myReview.created_at, loc) ?? '' })}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <p className="text-sm text-gray-500">
                                        {t('reviewHint')}
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <Stars value={rating} onChange={setRating} />
                                        <span className="text-sm text-gray-500">{ratingLabels[rating]}</span>
                                    </div>
                                    <textarea
                                        value={comment}
                                        onChange={e => setComment(e.target.value)}
                                        placeholder={t('reviewPlaceholder')}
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
                                            {submitting ? t('submitting') : t('submitReview')}
                                        </button>
                                    </div>
                                </div>
                            )
                        ) : booking.status === 'cancelled' ? (
                            <p className="text-sm text-gray-400">{t('reviewCancelled')}</p>
                        ) : (
                            <p className="text-sm text-gray-400">{t('reviewLater')}</p>
                        )}
                    </div>
                </div>

                {/* RIGHT: PROVIDER */}
                <div className="flex flex-col gap-4">
                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">{t('yourProvider')}</h2>

                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 font-bold text-lg flex items-center justify-center">
                                {booking.provider_name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <p className="font-semibold truncate">{booking.provider_name}</p>
                                <p className="text-xs text-gray-500 truncate">
                                    {[booking.provider_district, booking.provider_city].filter(Boolean).join(', ') || t('locationNotSet')}
                                </p>
                            </div>
                            <span className={`ml-auto shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${
                                booking.is_verified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                            }`}>
                                {booking.is_verified ? t('verified') : t('unverified')}
                            </span>
                        </div>

                        {/* TRUST SUMMARY */}
                        <div className="grid grid-cols-3 gap-2 text-center mb-3">
                            <div className="bg-gray-100 rounded-xl py-2">
                                <p className="font-bold">{hasProviderReviews ? providerRating.toFixed(1) : t('ratingNew')}</p>
                                <p className="text-[11px] text-gray-500">{hasProviderReviews ? t('reviewsCount', { count: booking.provider_total_reviews ?? 0 }) : t('noReviews')}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl py-2">
                                <p className="font-bold">{booking.completed_jobs ?? 0}</p>
                                <p className="text-[11px] text-gray-500">{t('jobsDone')}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl py-2">
                                <p className="font-bold">{booking.experience_years ?? 0}</p>
                                <p className="text-[11px] text-gray-500">{t('yrsExp')}</p>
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
                                {t('messageProvider')}
                            </Link>
                        </div>

                        <div className="mt-3 text-center">
                            <ReportButton bookingId={String(bookingId)} />
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}