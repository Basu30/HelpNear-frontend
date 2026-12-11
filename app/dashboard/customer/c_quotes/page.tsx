'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { getCustomerJobsWithQuotes } from '@/services/quotes.service'
import type { JobWithQuotes } from '@/services/quotes.service'
import JobThumbs from '@/components/UI/JobThumbs'
import Skeleton from '@/components/UI/Skeleton'

const jobStatusColors: Record<string, string> = {
    open:        'bg-green-100 text-green-700',
    quoted:      'bg-blue-100 text-blue-700',
    booked:      'bg-purple-100 text-purple-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed:   'bg-gray-100 text-gray-700',
    cancelled:   'bg-red-100 text-red-700',
}

const LOCALES: Record<string, string> = { en: 'en-CA', mn: 'mn-MN' }

export default function AllJobQuotes() {
    const { token, isLoading } = useAuth()
    const router = useRouter()
    const t = useTranslations('CustomerQuotes')
    const tStatus = useTranslations('Status')
    const tCommon = useTranslations('Common')
    const loc = LOCALES[useLocale()] ?? 'en-CA'

    const [jobs, setJobs] = useState<JobWithQuotes[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        if (isLoading || !token) return

        let cancelled = false
        setLoading(true)
        setError(null)

        getCustomerJobsWithQuotes(token)
            .then(data => { if (!cancelled) setJobs(data.jobs) })
            .catch(err => { if (!cancelled) setError(err instanceof Error ? err.message : t('loadFailed')) })
            .finally(() => { if (!cancelled) setLoading(false) })

        return () => { cancelled = true }
    }, [isLoading, token, reloadKey])

    if (loading) return (
        <main className="h-full overflow-auto p-4 md:p-6">
            <div className="max-w-5xl mx-auto flex flex-col gap-4">
                <Skeleton className="h-9 w-40" />
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
            </div>
        </main>
    )

    if (error) return (
        <main className="flex flex-col justify-center items-center h-full gap-2">
            <p className="text-red-500">{error}</p>
            <button onClick={() => setReloadKey(k => k + 1)} className="text-sm underline text-blue-600 cursor-pointer">
                {tCommon('tryAgain')}
            </button>
        </main>
    )

    // Derived on render: jobs with quotes waiting for a decision go first.
    // Array.sort is stable, so each group keeps the "latest quote first" order from the backend.
    const sortedJobs = [...jobs].sort(
        (a, b) => Number(b.pending_count > 0) - Number(a.pending_count > 0)
    )
    const waitingTotal = jobs.reduce((sum, j) => sum + j.pending_count, 0)

    return (
        <main className="text-black h-full overflow-auto bg-gray-100 p-4 md:p-6">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{t('title')}</h1>
                <p className="text-sm text-gray-500 mt-1 mb-6">
                    {t('subtitle')}
                </p>

                {waitingTotal > 0 && (
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6">
                        <p className="font-semibold text-green-800">
                            {t('waiting', { count: waitingTotal })}
                        </p>
                    </div>
                )}

                {sortedJobs.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border">
                        <p className="text-gray-500 text-lg mb-4">
                            {t('empty')}
                        </p>
                        <Link
                            href="/dashboard/customer/create_job"
                            className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700"
                        >
                            {t('postJob')}
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4">
                        {sortedJobs.map((job) => {
                            const lowest = job.lowest_price != null ? Number(job.lowest_price) : null

                            return (
                                <div
                                    key={job.id}
                                    className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 p-5 md:flex md:items-center md:justify-between gap-6"
                                >
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <h2 className="text-xl font-semibold text-gray-900">{job.title}</h2>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${jobStatusColors[job.status] ?? 'bg-gray-100 text-gray-700'}`}>
                                                {tStatus(job.status)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            {job.city}{job.district ? `, ${job.district}` : ''}
                                        </p>
                                        <JobThumbs images={job.images} />
                                        <p className="text-sm text-gray-500">
                                            {t('budget')}:{' '}
                                            {job.budget_min != null || job.budget_max != null
                                                ? t('budgetRange', {
                                                    min: job.budget_min != null ? '$' + job.budget_min : '—',
                                                    max: job.budget_max != null ? '$' + job.budget_max : '—',
                                                })
                                                : t('budgetNotSet')}
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            {t('latestQuote', {
                                                date: new Date(job.latest_quote_at).toLocaleDateString(loc, {
                                                    year: 'numeric', month: 'short', day: 'numeric',
                                                }),
                                            })}
                                        </p>
                                    </div>

                                    <div className="flex flex-col items-start md:items-center gap-1 mt-4 md:mt-0">
                                        <p className="text-3xl font-bold text-gray-900">{job.quote_count}</p>
                                        <p className="text-sm text-gray-500">{t('quoteWord', { count: job.quote_count })}</p>
                                        {lowest != null && (
                                            <p className="text-sm text-gray-600">{t('lowestOffer', { price: lowest })}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-col items-start md:items-end gap-2 mt-4 md:mt-0">
                                        {job.pending_count > 0 && (
                                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                                                {t('awaiting', { count: job.pending_count })}
                                            </span>
                                        )}
                                        <button
                                            onClick={() => router.push(`/dashboard/customer/c_quotes/${job.id}`)}
                                            className="px-5 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 active:scale-98 transition"
                                        >
                                            {job.pending_count > 0 ? t('review') : t('view')}
                                        </button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </main>
    )
}