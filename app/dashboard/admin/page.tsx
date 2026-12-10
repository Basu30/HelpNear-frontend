'use client'

import Link from "next/link"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import Skeleton from "@/components/UI/Skeleton"
import { getAdminOverview, type AdminOverview } from "@/services/admin.service"

const cardClass = "bg-white border border-gray-200 rounded-2xl p-5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

const statusBar: Record<string, string> = {
    open: 'bg-green-400',
    quoted: 'bg-blue-400',
    booked: 'bg-purple-400',
    in_progress: 'bg-yellow-400',
    completed: 'bg-gray-400',
    cancelled: 'bg-red-400',
}

// "2026-12-06" -> "Dec 6" (parsed by hand so the timezone can never shift the day)
const shortDay = (ymd: string) => {
    const [y, m, d] = ymd.split('-').map(Number)
    return new Date(y, m - 1, d).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })
}

export default function AdminOverviewPage() {
    const { token, isLoading } = useAuth()

    const [data, setData] = useState<AdminOverview | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        if (isLoading || !token) return

        setLoading(true)
        setError(null)
        getAdminOverview(token)
            .then(setData)
            .catch(err => setError(err instanceof Error ? err.message : 'Failed to load overview.'))
            .finally(() => setLoading(false))
    }, [isLoading, token, reloadKey])

    const shell = "h-full overflow-auto bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3"

    if (loading) return (
        <main className={shell}>
            <Skeleton className="h-8 w-56 mb-2" />
            <Skeleton className="h-4 w-72 mb-5" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Skeleton className="h-64 lg:col-span-2" />
                <Skeleton className="h-64" />
            </div>
        </main>
    )
    if (error) return (
        <main className={`${shell} flex flex-col items-center justify-center`}>
            <p className="text-red-500">{error}</p>
            <button onClick={() => setReloadKey(k => k + 1)} className="mt-2 text-sm underline text-blue-600 cursor-pointer">
                Try again
            </button>
        </main>
    )
    if (!data)   return null

    // ---------- DERIVED ----------
    const totalUsers = data.users.customers + data.users.providers
    const jobStatuses = Object.entries(data.jobs_by_status)
    const totalJobs = jobStatuses.reduce((sum, [, n]) => sum + n, 0)
    const maxSignup = Math.max(...data.signups_last_14_days.map(s => s.count), 0)
    const signupsTotal = data.signups_last_14_days.reduce((sum, s) => sum + s.count, 0)

    const tiles = [
        { label: 'Customers',    value: data.users.customers,     sub: `${totalUsers} users total`, icon: '👥' },
        { label: 'Providers',    value: data.users.providers,     sub: `${data.providers_pending_verification} not verified`, icon: '🛠️' },
        { label: 'New this week', value: data.users.new_this_week, sub: 'sign-ups, last 7 days', icon: '🆕' },
        { label: 'Suspended',    value: data.users.suspended,     sub: 'accounts', icon: '⛔' },
    ]

    // THINGS THAT NEED AN ADMIN (only lines above zero)
    const attention = [
        { count: data.open_reports, text: 'open reports to review', href: '/dashboard/admin/reports' },
        { count: data.providers_pending_verification, text: 'providers not verified yet', href: '/dashboard/admin/providers' },
    ].filter(a => a.count > 0)

    return (
        <main className={shell}>
            <h1 className="text-2xl font-bold">Platform overview</h1>
            <p className="text-sm text-gray-500 mb-5">How HelpNear is doing right now.</p>

            {/* KPI TILES */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                {tiles.map(t => (
                    <div key={t.label} className={cardClass}>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">{t.label}</span>
                            <span className="text-xl">{t.icon}</span>
                        </div>
                        <p className="text-3xl font-bold mt-1">{t.value}</p>
                        <p className="text-xs text-gray-400">{t.sub}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* LEFT: signups + jobs */}
                <div className="lg:col-span-2 flex flex-col gap-4">

                    {/* SIGN-UPS, LAST 14 DAYS */}
                    <div className={cardClass}>
                        <div className="flex items-end justify-between mb-4">
                            <div>
                                <h2 className="font-bold">New sign-ups</h2>
                                <p className="text-xs text-gray-400">Last 14 days</p>
                            </div>
                            <p className="text-xl font-bold">{signupsTotal}</p>
                        </div>

                        {signupsTotal === 0 ? (
                            <p className="text-sm text-gray-400 py-6 text-center">No sign-ups in the last 14 days.</p>
                        ) : (
                            <div className="flex items-end gap-1.5 h-32">
                                {data.signups_last_14_days.map(s => (
                                    <div key={s.day} className="flex-1 flex flex-col items-center justify-end h-full gap-1" title={`${shortDay(s.day)}: ${s.count}`}>
                                        <span className="text-[10px] text-gray-500">{s.count > 0 ? s.count : ''}</span>
                                        <div
                                            className="w-full rounded-t-md bg-blue-400"
                                            style={{ height: `${Math.max((s.count / maxSignup) * 100, s.count > 0 ? 6 : 2)}%`, opacity: s.count > 0 ? 1 : 0.25 }}
                                        />
                                        <span className="text-[10px] text-gray-400">{shortDay(s.day).split(' ')[1]}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* JOBS BY STATUS */}
                    <div className={cardClass}>
                        <div className="flex items-end justify-between mb-4">
                            <h2 className="font-bold">Jobs by status</h2>
                            <p className="text-xl font-bold">{totalJobs} <span className="text-sm font-medium text-gray-400">total</span></p>
                        </div>

                        {jobStatuses.length === 0 ? (
                            <p className="text-sm text-gray-400">No jobs posted yet.</p>
                        ) : (
                            <ul className="space-y-3">
                                {jobStatuses.map(([status, count]) => (
                                    <li key={status}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="capitalize">{status.replace('_', ' ')}</span>
                                            <span className="font-medium">{count}</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                                            <div className={`h-full ${statusBar[status] ?? 'bg-gray-400'}`} style={{ width: `${(count / totalJobs) * 100}%` }} />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* RIGHT: attention, conversion, top lists */}
                <div className="flex flex-col gap-4">

                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Needs attention</h2>
                        {attention.length === 0 ? (
                            <p className="text-sm text-gray-400">Nothing waiting. 🎉</p>
                        ) : (
                            <ul className="space-y-1">
                                {attention.map(a => (
                                    <li key={a.text}>
                                        <Link href={a.href} className="flex items-start gap-3 rounded-lg p-2 hover:bg-blue-50 transition">
                                            <span className="shrink-0 rounded-full bg-blue-500 text-white text-sm font-bold w-7 h-7 flex items-center justify-center">{a.count}</span>
                                            <span className="text-sm text-gray-700">{a.text}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className={cardClass}>
                        <h2 className="font-bold mb-1">Quote to booking</h2>
                        <p className="text-3xl font-bold">{data.quotes.conversion_rate !== null ? `${data.quotes.conversion_rate}%` : '-'}</p>
                        <p className="text-xs text-gray-400">
                            {data.quotes.accepted} accepted of {data.quotes.total} quotes
                        </p>
                    </div>

                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Top categories</h2>
                        {data.top_categories.length === 0 ? (
                            <p className="text-sm text-gray-400">No data yet.</p>
                        ) : (
                            <ol className="space-y-2 text-sm">
                                {data.top_categories.map((c, i) => (
                                    <li key={c.name} className="flex justify-between">
                                        <span><span className="text-gray-400">{i + 1}.</span> {c.name}</span>
                                        <span className="font-medium">{c.count}</span>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>

                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Top areas</h2>
                        {data.top_districts.length === 0 ? (
                            <p className="text-sm text-gray-400">No data yet.</p>
                        ) : (
                            <ol className="space-y-2 text-sm">
                                {data.top_districts.map((d, i) => (
                                    <li key={`${d.city}-${d.district}`} className="flex justify-between">
                                        <span className="truncate"><span className="text-gray-400">{i + 1}.</span> {d.district ? `${d.district}, ` : ''}{d.city}</span>
                                        <span className="font-medium">{d.count}</span>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                </div>
            </div>
        </main>
    )
}