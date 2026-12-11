'use client'

import Image from "next/image"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { useAuth } from "@/lib/auth-context"
import { getJobById } from "@/services/jobs.service"
import { getJobQuotes, acceptQuote } from "@/services/quotes.service"
import type { QuoteWithProvider } from "@/services/quotes.service"
import type { JobDetail } from "@/types/job"
import Skeleton from "@/components/UI/Skeleton"
import JobPhotos from "@/components/UI/JobPhotos"

const LOCALES: Record<string, string> = { en: 'en-CA', mn: 'mn-MN' }

export default function CustomerQuote() {
    const { isLoading, token } = useAuth()
    const { jobId } = useParams()
    const router = useRouter()
    const t = useTranslations('CustomerQuoteDetail')
    const tCommon = useTranslations('Common')
    const loc = LOCALES[useLocale()] ?? 'en-CA'

    const [job, setJob] = useState<JobDetail | null>(null)
    const [quotes, setQuotes] = useState<QuoteWithProvider[]>([])
    const [accepting, setAccepting] = useState<string | null>(null)

    // UI
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)     // initial load failed
    const [actionError, setActionError] = useState<string | null>(null) // accept failed
    const [reloadKey, setReloadKey] = useState(0)

    // FETCH JOB + QUOTES
    useEffect(() => {
        if (isLoading || !token) return

        let cancelled = false
        setLoading(true)
        setLoadError(null)

        Promise.all([
            getJobById(String(jobId), token),
            getJobQuotes(String(jobId), token),
        ])
            .then(([jobData, quoteData]) => {
                if (cancelled) return
                setJob(jobData.job)
                setQuotes(quoteData.quotes)
            })
            .catch(err => { if (!cancelled) setLoadError(err instanceof Error ? err.message : t('loadFailed')) })
            .finally(() => { if (!cancelled) setLoading(false) })

        return () => { cancelled = true }
    }, [isLoading, token, jobId, reloadKey])

    // HANDLE ACCEPT
    const handleAccept = async (quoteId: string) => {
        if (!token) return

        if (!window.confirm(t('acceptConfirm'))) return

        setAccepting(quoteId)
        setActionError(null)

        try {
            await acceptQuote(quoteId, token)
            router.push('/dashboard/customer/booking')
        } catch (err) {
            setActionError(err instanceof Error ? err.message : t('acceptFailed'))
        } finally {
            setAccepting(null)
        }
    }

    // Withdrawn quotes are the provider's choice, so the customer never sees them
    const visibleQuotes = quotes.filter(q => q.status !== 'withdrawn')

    if (loading) return (
        <main className="h-full overflow-auto px-4 md:px-8 py-8">
            <div className="max-w-6xl mx-auto flex flex-col gap-4">
                <Skeleton className="h-10 w-72" />
                <Skeleton className="h-20" />
                {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
            </div>
        </main>
    )

    if (loadError) return (
        <main className="flex flex-col justify-center items-center h-full gap-2">
            <p className="text-red-500">{loadError}</p>
            <button onClick={() => setReloadKey(k => k + 1)} className="text-sm underline text-blue-600 cursor-pointer">
                {tCommon('tryAgain')}
            </button>
        </main>
    )

    return (
        <main className="h-full overflow-auto bg-slate-50 text-black px-4 md:px-8 py-8">
            <div className="max-w-6xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl md:text-4xl font-bold text-slate-900">
                        {t('title', { title: job?.title ?? '' })}
                    </h1>
                    <p className="text-slate-500 text-sm md:text-base mt-2">
                        {job && (
                            <>
                                {t('postedOn', {
                                    date: new Date(job.created_at).toLocaleDateString(loc, {
                                        year: 'numeric', month: 'long', day: 'numeric',
                                    }),
                                    id: String(jobId).slice(0, 8),
                                })}
                            </>
                        )}
                    </p>
                </div>

                {/* The job's photos: the context the customer needs while comparing offers */}
                <div className="mb-6">
                    <JobPhotos jobId={String(jobId)} jobStatus={job?.status} canUpload />
                </div>

                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 md:p-5 mb-8">
                    <h2 className="font-semibold text-green-800 text-lg md:text-xl">
                        {t('received', { count: visibleQuotes.length })}
                    </h2>
                    <p className="text-green-700 text-sm md:text-base mt-1">
                        {t('chooseBest')}
                    </p>
                </div>

                {/* ACTION ERROR: a banner, so the list stays on screen */}
                {actionError && (
                    <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
                        <p className="text-sm text-red-600">{actionError}</p>
                    </div>
                )}

                {/* EMPTY STATE */}
                {visibleQuotes.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border">
                        <p className="text-gray-500 text-lg">
                            {t('empty')}
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">

                        {visibleQuotes.map((quote) => (
                            <div key={quote.id} className="bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-md transition p-4 md:p-6">

                                <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr_0.7fr] gap-6 items-start">

                                    {/* PROVIDER INFO */}
                                    <div className="flex gap-4">
                                        <Image
                                            src="/images/Basu3.JPEG"
                                            alt={t('providerAlt')}
                                            width={80}
                                            height={80}
                                            className="w-20 h-20 rounded-full object-cover border border-slate-200"
                                        />

                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                                                    {quote.provider_name}
                                                </h2>
                                                {quote.is_verified && (
                                                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                                                        {t('verified')}
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-sm text-slate-500 mt-1">
                                                ⭐ {Number(quote.average_rating).toFixed(1)} - ({t('reviews', { count: quote.provider_reviews ?? 0 })})
                                            </p>
                                            <p className="text-sm text-slate-500">
                                                {quote.provider_city ?? t('locationNotSet')}
                                            </p>
                                            <p className="text-sm text-slate-500 mt-3">
                                                {t('jobsCompleted', { count: quote.completed_jobs ?? 0 })}
                                            </p>
                                        </div>
                                    </div>

                                    {/* MESSAGE */}
                                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                                        <p className="text-sm font-semibold text-slate-700 mb-2">
                                            {t('message')}
                                        </p>
                                        <p className="text-sm md:text-base text-slate-600 leading-7">
                                            {quote.message ?? t('noMessage')}
                                        </p>
                                    </div>

                                    {/* PRICE AND TIME */}
                                    <div className="flex flex-col lg:items-end gap-2">
                                        <h3 className="text-3xl font-bold text-slate-900">${quote.price}</h3>
                                        <p className="text-sm text-slate-500">{t('estimatedTime')}</p>
                                        <p className="text-sm md:text-base font-medium text-slate-700">
                                            {quote.estimated_time ?? t('notSpecified')}
                                        </p>
                                    </div>
                                </div>

                                {/* ACTIONS */}
                                <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3">
                                    {quote.status === 'pending' && (
                                        <button
                                            onClick={() => handleAccept(quote.id)}
                                            disabled={accepting !== null}
                                            className="px-5 py-3 rounded-2xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition shadow-sm active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {accepting === quote.id ? t('accepting') : t('accept')}
                                        </button>
                                    )}

                                    {quote.status === 'accepted' && (
                                        <span className="px-5 py-3 rounded-2xl bg-green-100 text-green-700 font-medium">
                                            {t('accepted')}
                                        </span>
                                    )}

                                    {quote.status === 'rejected' && (
                                        <span className="px-5 py-3 rounded-2xl bg-red-100 text-red-700 font-medium">
                                            {t('declined')}
                                        </span>
                                    )}
                                </div>

                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    )
}