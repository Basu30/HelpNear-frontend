'use client'

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useLocale, useTranslations } from "next-intl"
import Skeleton from "@/components/UI/Skeleton"
import JobThumbs from "@/components/UI/JobThumbs"
import { getCustomerJobs, cancelJob } from "@/services/jobs.service"
import type { CustomerJob } from "@/types/job"
import ScrollPage from "@/components/UI/ScrollPage"
import StatusTabs, { type StatusTab } from "@/components/UI/StatusTabs"

type Tab = "all" | "open" | "in_progress" | "completed" | "cancelled"

// Labels come from the message files (see TAB_LABEL), so they are not stored here
const TABS: Omit<StatusTab<Tab>, "label">[] = [
    { key: "all",         badge: "bg-blue-300" },
    { key: "open",        badge: "bg-green-200 text-green-700" },
    { key: "in_progress", badge: "bg-yellow-300 text-yellow-700" },
    { key: "completed",   badge: "bg-gray-300 text-gray-700" },
    { key: "cancelled",   badge: "bg-red-300 text-red-700" },
]

const TAB_LABEL: Record<Tab, string> = {
    all: 'tabAll', open: 'tabOpen', in_progress: 'tabInProgress', completed: 'tabCompleted', cancelled: 'tabCancelled',
}

// WHICH JOB STATUSES BELONG TO WHICH TAB
const TAB_STATUSES: Record<Exclude<Tab, "all">, string[]> = {
    open:        ['open', 'quoted'],
    in_progress: ['booked', 'in_progress'],
    completed:   ['completed'],
    cancelled:   ['cancelled'],
}

const statusColors: Record<string, string> = {
    open:        'bg-green-100 text-green-700',
    quoted:      'bg-blue-100 text-blue-700',
    booked:      'bg-purple-100 text-purple-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed:   'bg-gray-100 text-gray-700',
    cancelled:   'bg-red-100 text-red-700',
}

const LOCALES: Record<string, string> = { en: 'en-CA', mn: 'mn-MN' }

const formatDate = (iso: string, loc: string) =>
    new Date(iso).toLocaleDateString(loc, { year: 'numeric', month: 'short', day: 'numeric' })

export default function CustomerJobs() {
    const { token, isLoading } = useAuth()
    const router = useRouter()
    const t = useTranslations('Customer')
    const tStatus = useTranslations('Status')
    const tCommon = useTranslations('Common')
    const loc = LOCALES[useLocale()] ?? 'en-CA'

    const formatBudget = (min?: number | null, max?: number | null) => {
        if (min != null && max != null) return `$${min} - $${max}`
        if (min != null) return t('budgetFrom', { min })
        if (max != null) return t('budgetUpTo', { max })
        return t('budgetNotSet')
    }

    const [jobs, setJobs] = useState<CustomerJob[]>([])
    const [navDisplay, setNavDisplay] = useState<Tab>("all")

    // UI
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [actionError, setActionError] = useState<string | null>(null)
    const [busyId, setBusyId] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        if (isLoading || !token) return

        setLoading(true)
        setLoadError(null)
        getCustomerJobs(token)
            .then(data => setJobs(data.jobs))
            .catch(err => setLoadError(err instanceof Error ? err.message : t('loadJobsFailed')))
            .finally(() => setLoading(false))
    }, [isLoading, token, reloadKey])

    // CANCEL A JOB (only open / quoted jobs; the server enforces it too)
    const handleCancel = async (job: CustomerJob) => {
        if (!token) return

        const warning = job.quote_count > 0
            ? t('cancelWarning', { count: job.quote_count })
            : t('cancelWarningNone')

        if (!window.confirm(warning)) return

        setActionError(null)
        setBusyId(job.id)

        try {
            await cancelJob(job.id, token)
            setJobs(prev => prev.map(j =>
                j.id === job.id ? { ...j, status: 'cancelled', pending_count: 0 } : j
            ))
        } catch (err) {
            setActionError(err instanceof Error ? err.message : t('cancelFailed'))
        } finally {
            setBusyId(null)
        }
    }

    const countFor = (tab: Tab) =>
        tab === "all" ? jobs.length : jobs.filter(j => TAB_STATUSES[tab].includes(j.status)).length

    const counts: Record<Tab, number> = {
        all: countFor("all"), open: countFor("open"), in_progress: countFor("in_progress"),
        completed: countFor("completed"), cancelled: countFor("cancelled"),
    }

    const filteredJobs = navDisplay === "all"
        ? jobs
        : jobs.filter(j => TAB_STATUSES[navDisplay].includes(j.status))

    const newQuotes = jobs.reduce((sum, j) => sum + (j.pending_count ?? 0), 0)

    const tabs: StatusTab<Tab>[] = TABS.map(tab => ({ ...tab, label: t(TAB_LABEL[tab.key]) }))

    const btnBase = "font-semibold rounded-md px-3 py-1 text-sm shadow-sm active:scale-98 disabled:opacity-50 whitespace-nowrap"

    if (loading) return (
        <div className="md:px-10 md:py-6 p-3 flex flex-col gap-3">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-10 w-full" />
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
    )
    if (loadError) return (
        <div className="text-center mt-10">
            <p className="text-red-500">{loadError}</p>
            <button onClick={() => setReloadKey(k => k + 1)} className="mt-2 text-sm underline text-blue-600 cursor-pointer">
                {tCommon('tryAgain')}
            </button>
        </div>
    )

    return (
        <ScrollPage
            title={t('jobsTitle')}
            toolbar={<StatusTabs tabs={tabs} active={navDisplay} counts={counts} onChange={setNavDisplay} />}
            notice={
                <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="bg-[#d5dbf7] text-[#2d80fa] text-sm items-center flex font-medium rounded-lg px-3 py-1 w-max max-w-full">
                            <span className="text-lg mr-2">ⓘ</span>
                            {newQuotes > 0 ? t('quotesWaiting', { count: newQuotes }) : t('postedInfo')}
                        </div>
                        <Link href="/dashboard/customer/create_job"
                            className="px-4 py-1.5 rounded-lg bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 active:scale-98">
                            {t('postJob')}
                        </Link>
                    </div>
                    {actionError && (
                        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2">
                            <p className="text-sm text-red-600">{actionError}</p>
                        </div>
                    )}
                </>
            }
        >
            {jobs.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border">
                    <p className="text-gray-500 text-lg mb-3">{t('noJobs')}</p>
                    <Link href="/dashboard/customer/create_job" className="text-blue-600 font-medium hover:underline">
                        {t('postFirst')}
                    </Link>
                </div>
            ) : filteredJobs.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border">
                    <p className="text-gray-500 text-lg">{t('emptyTab', { tab: tabs.find(x => x.key === navDisplay)?.label.toLowerCase() ?? '' })}</p>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {filteredJobs.map(job => {
                        const busy = busyId === job.id
                        const canCancel = job.status === 'open' || job.status === 'quoted'
                        const hasBooking = ['booked', 'in_progress', 'completed'].includes(job.status) && job.booking_id

                        return (
                            <div
                                key={job.id}
                                className="md:flex items-center gap-4 border border-gray-300 rounded-xl p-3 shadow-sm hover:shadow-lg transition-all duration-300 bg-white"
                            >
                                {/* JOB INFO */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className="bg-gray-400 rounded-full px-2 py-0.5 text-xs text-white truncate">{job.category_name}</span>
                                        <span className="text-xs text-gray-400">{t('posted', { date: formatDate(job.created_at, loc) })}</span>
                                    </div>
                                    <p className="font-bold md:text-lg truncate">{job.title}</p>
                                    <p className="text-sm text-gray-600 truncate">
                                        📍 {job.city}{job.district ? `, ${job.district}` : ''}
                                        <span className="text-gray-400"> · </span>
                                        💰 {formatBudget(job.budget_min, job.budget_max)}
                                    </p>

                                    <div className="mt-1"><JobThumbs images={job.images}/></div>

                                </div>

                                {/* QUOTES SUMMARY */}
                                <div className="md:w-40 shrink-0 mt-2 md:mt-0 text-center">
                                    {canCancel ? (
                                        job.quote_count > 0 ? (
                                            <>
                                                <p className="text-xl font-bold">{job.quote_count} <span className="text-sm font-medium text-gray-500">{t('quoteWord', { count: job.quote_count })}</span></p>
                                                {job.lowest_price != null && (
                                                    <p className="text-xs text-gray-500">{t('lowest', { price: job.lowest_price })}</p>
                                                )}
                                            </>
                                        ) : (
                                            <p className="text-sm text-gray-400 italic">{t('waitingQuotes')}</p>
                                        )
                                    ) : (
                                        <p className="text-sm text-gray-400 italic">&nbsp;</p>
                                    )}
                                </div>

                                {/* STATUS + ACTIONS */}
                                <div className="flex flex-wrap md:flex-nowrap items-center gap-2 md:border-l md:border-gray-300 md:pl-4 mt-2 md:mt-0 shrink-0">
                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[job.status]}`}>
                                        {tStatus(job.status).toUpperCase()}
                                    </span>

                                    {canCancel && (
                                        <>
                                            <button
                                                onClick={() => router.push(`/dashboard/customer/c_quotes/${job.id}?title=${encodeURIComponent(job.title)}`)}
                                                disabled={job.quote_count === 0}
                                                className={`${btnBase} ${job.pending_count > 0
                                                    ? 'bg-blue-400 text-white hover:bg-blue-600'
                                                    : 'border border-gray-200 hover:bg-gray-200'}`}>
                                                {t('viewQuotes')}
                                            </button>
                                            <button
                                                onClick={() => handleCancel(job)}
                                                disabled={busy}
                                                className={`${btnBase} border border-gray-200 text-red-500 hover:bg-red-50`}>
                                                {busy ? t('working') : t('cancel')}
                                            </button>
                                        </>
                                    )}

                                    {hasBooking && (
                                        <button
                                            onClick={() => router.push(`/dashboard/customer/booking/${job.booking_id}`)}
                                            className={`${btnBase} bg-blue-400 text-white hover:bg-blue-600`}>
                                            {t('viewBooking')}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </ScrollPage>
    )
}