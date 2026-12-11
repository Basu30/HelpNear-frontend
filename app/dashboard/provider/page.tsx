// 'use client'

// import Link from "next/link"
// import { useEffect, useState } from "react"
// import { useAuth } from "@/lib/auth-context"
// import { ownProfile, getProviderJobs, updateAvailability } from "@/services/provider.service"
// import { getProviderQuotes } from "@/services/quotes.service"
// import { getProviderBookings } from "@/services/booking.service"
// import type { ProviderProfile } from "@/types/providerProfile"
// import type { JobRequest } from "@/types/job"
// import type { Quote } from "@/types/quote"
// import type { Booking } from "@/types/booking"

// const cardClass = "bg-white border border-gray-200 rounded-2xl p-5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

// const bookingColors: Record<string, string> = {
//     in_progress: 'bg-green-100 text-green-700',
//     confirmed: 'bg-yellow-100 text-yellow-700',
//     completed: 'bg-gray-100 text-gray-700',
//     cancelled: 'bg-red-100 text-red-700',
// }

// const quoteColors: Record<string, string> = {
//     accepted: 'bg-green-100 text-green-700',
//     pending: 'bg-yellow-100 text-yellow-700',
//     withdrawn: 'bg-gray-100 text-gray-700',
//     rejected: 'bg-red-100 text-red-700',
// }

// const greeting = () => {
//     const h = new Date().getHours()
//     return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
// }

// const formatDate = (iso: string) =>
//     new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })

// const formatMoney = (n: number) => `$${n.toLocaleString('en-CA', { maximumFractionDigits: 0 })}`

// export default function ProviderOverview() {
//     const { user, token, isLoading } = useAuth()

//     const [profile, setProfile]   = useState<ProviderProfile | null>(null)
//     const [jobs, setJobs]         = useState<JobRequest[]>([])
//     const [quotes, setQuotes]     = useState<Quote[]>([])
//     const [bookings, setBookings] = useState<Booking[]>([])

//     const [loading, setLoading] = useState(true)
//     const [error, setError]     = useState<string | null>(null)
//     const [togglingAvail, setTogglingAvail] = useState(false)

//     useEffect(() => {
//         if (isLoading || !token) return

//         // 4 independent requests, so run them in parallel
//         Promise.all([
//             ownProfile(token),
//             getProviderJobs(token),
//             getProviderQuotes(token),
//             getProviderBookings(token),
//         ])
//             .then(([p, j, q, b]) => {
//                 setProfile(p.profile)
//                 setJobs(j.jobs ?? [])
//                 setQuotes(q.quotes ?? [])
//                 setBookings(b.bookings ?? [])
//             })
//             .catch(err => setError(err instanceof Error ? err.message : 'Failed to load dashboard.'))
//             .finally(() => setLoading(false))
//     }, [isLoading, token])

//     const handleToggleAvailability = async () => {
//         if (!profile || !token) return
//         setTogglingAvail(true)

//         try {
//             const res = await updateAvailability(!profile.is_available, token)
//             setProfile({ ...profile, is_available: res.is_available })
//         } catch (err) {
//             if (err instanceof Error) setError(err.message)
//         } finally {
//             setTogglingAvail(false)
//         }
//     }

//     if (loading) return <p className="text-gray-400 text-center mt-20">Loading...</p>
//     if (error)   return <p className="text-red-500 text-center mt-20">{error}</p>

//     // ---------- DERIVED DATA (computed on render, never stored in state) ----------
//     const isAvailable = profile?.is_available ?? true

//     const toStart    = bookings.filter(b => b.status === 'confirmed')
//     const inProgress = bookings.filter(b => b.status === 'in_progress')
//     const completed  = bookings.filter(b => b.status === 'completed')
//     const toReview   = completed.filter(b => !b.has_review)
//     const activeBookings = [...inProgress, ...toStart]

//     const newJobs       = jobs.filter(j => !j.has_quoted)
//     const pendingQuotes = quotes.filter(q => q.status === 'pending')

//     // QUOTE WIN RATE = accepted / (all quotes that were not withdrawn)
//     const decided = quotes.filter(q => q.status !== 'withdrawn')
//     const winRate = decided.length > 0
//         ? Math.round((quotes.filter(q => q.status === 'accepted').length / decided.length) * 100)
//         : null

//     const hasReviews = (profile?.total_reviews ?? 0) > 0
//     const ratingText = hasReviews ? Number(profile?.average_rating).toFixed(1) : 'New'

//     // EARNINGS: sum of completed bookings per month, last 6 months
//     const months = Array.from({ length: 6 }, (_, i) => {
//         const d = new Date()
//         d.setDate(1)
//         d.setMonth(d.getMonth() - (5 - i))
//         return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString('en-CA', { month: 'short' }), total: 0 }
//     })
//     completed.forEach(b => {
//         const when = new Date(b.completed_at ?? b.created_at)
//         const m = months.find(x => x.key === `${when.getFullYear()}-${when.getMonth()}`)
//         if (m) m.total += Number(b.price) || 0
//     })
//     const maxMonth     = Math.max(...months.map(m => m.total), 0)
//     const earnedAll    = completed.reduce((sum, b) => sum + (Number(b.price) || 0), 0)
//     const earnedMonth  = months[months.length - 1].total

//     // PROFILE COMPLETENESS
//     const checklist = [
//         { label: 'Write your bio',            done: !!profile?.bio },
//         { label: 'Add your city',             done: !!profile?.city },
//         { label: 'Add years of experience',   done: (profile?.experience_years ?? 0) > 0 },
//         { label: 'Choose your services',      done: (profile?.categories?.length ?? 0) > 0 },
//         { label: 'Get verified',              done: profile?.is_verified === true },
//     ]
//     const completeness = Math.round((checklist.filter(c => c.done).length / checklist.length) * 100)

//     // NEEDS ATTENTION (only lines above zero)
//     const attention = [
//         { count: toStart.length,  text: 'confirmed bookings waiting to be started',            href: '/dashboard/provider/accepted' },
//         { count: toReview.length, text: 'completed jobs waiting for your customer review',      href: '/dashboard/provider/accepted' },
//         { count: pendingQuotes.length, text: 'quotes waiting for a customer answer',            href: '/dashboard/provider/p_quotes' },
//     ].filter(a => a.count > 0)

//     const tiles = [
//         { icon: '🆕', label: 'New jobs for you', value: String(newJobs.length),       sub: 'matching your services', href: '/dashboard/provider/p_jobs' },
//         { icon: '📨', label: 'Quotes pending',   value: String(pendingQuotes.length), sub: winRate !== null ? `${winRate}% win rate` : 'no quotes yet', href: '/dashboard/provider/p_quotes' },
//         { icon: '🛠️', label: 'Active bookings',  value: String(activeBookings.length), sub: `${toStart.length} to start`, href: '/dashboard/provider/accepted' },
//         { icon: '⭐', label: 'Rating',           value: ratingText,                    sub: hasReviews ? `${profile?.total_reviews} reviews` : 'no reviews yet', href: '/dashboard/provider/p_profile' },
//     ]

//     const quickActions = [
//         { label: 'Browse jobs',  icon: '🔎', href: '/dashboard/provider/p_jobs' },
//         { label: 'My quotes',    icon: '📨', href: '/dashboard/provider/p_quotes' },
//         { label: 'Messages',     icon: '💬', href: '/dashboard/provider/p_messages' },
//         { label: 'Edit profile', icon: '✏️', href: '/dashboard/provider/p_profile' },
//     ]

//     return (
//         <main className="h-[100vh] overflow-auto text-black bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3">

//             {/* HEADER: greeting + availability switch */}
//             <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
//                 <div>
//                     <h1 className="text-2xl font-bold">{greeting()}, {user?.full_name?.split(' ')[0]}</h1>
//                     <p className="text-sm text-gray-500">
//                         {new Date().toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' })}
//                     </p>
//                 </div>

//                 <div className="flex items-center gap-3 bg-white rounded-full pl-4 pr-2 py-1.5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
//                     <span className="text-sm font-medium">{isAvailable ? 'Accepting new jobs' : 'On break'}</span>
//                     <button
//                         type="button"
//                         role="switch"
//                         aria-checked={isAvailable}
//                         aria-label="Accepting new jobs"
//                         onClick={handleToggleAvailability}
//                         disabled={togglingAvail || !profile}
//                         className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-50 ${isAvailable ? 'bg-green-500' : 'bg-gray-300'}`}
//                     >
//                         <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${isAvailable ? 'translate-x-5' : 'translate-x-0.5'}`} />
//                     </button>
//                 </div>
//             </div>

//             {!isAvailable && (
//                 <div className="mb-5 rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
//                     You are on break. Customers cannot find you and you cannot send new quotes.
//                 </div>
//             )}

//             {/* KPI TILES */}
//             <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
//                 {tiles.map(t => (
//                     <Link key={t.label} href={t.href} className={`${cardClass} hover:shadow-lg transition`}>
//                         <div className="flex items-center justify-between">
//                             <span className="text-sm text-gray-500">{t.label}</span>
//                             <span className="text-xl">{t.icon}</span>
//                         </div>
//                         <p className="text-3xl font-bold mt-1">{t.value}</p>
//                         <p className="text-xs text-gray-400">{t.sub}</p>
//                     </Link>
//                 ))}
//             </div>

//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

//                 {/* LEFT: jobs + earnings */}
//                 <div className="lg:col-span-2 flex flex-col gap-4">

//                     {/* NEW JOBS */}
//                     <div className={cardClass}>
//                         <div className="flex items-center justify-between mb-3">
//                             <h2 className="font-bold">New jobs for you</h2>
//                             <Link href="/dashboard/provider/p_jobs" className="text-sm text-blue-600 hover:underline">View all</Link>
//                         </div>
//                         {newJobs.length === 0 ? (
//                             <p className="text-sm text-gray-400">No new matching jobs right now. Add more services to your profile to see more.</p>
//                         ) : (
//                             <ul className="divide-y divide-gray-100">
//                                 {newJobs.slice(0, 4).map(j => (
//                                     <li key={j.id}>
//                                         <Link href={`/dashboard/provider/p_jobs/${j.id}`} className="flex items-center justify-between gap-3 py-2 px-1 rounded-lg hover:bg-gray-50">
//                                             <span className="min-w-0">
//                                                 <span className="block text-sm font-medium truncate">{j.title}</span>
//                                                 <span className="block text-xs text-gray-500 truncate">
//                                                     {j.category_name} · {j.city}{j.district ? `, ${j.district}` : ''}
//                                                 </span>
//                                             </span>
//                                             <span className="shrink-0 text-sm font-semibold text-gray-700">
//                                                 {j.budget_min != null && j.budget_max != null
//                                                     ? `$${j.budget_min} - $${j.budget_max}`
//                                                     : 'Budget not set'}
//                                             </span>
//                                         </Link>
//                                     </li>
//                                 ))}
//                             </ul>
//                         )}
//                     </div>

//                     {/* EARNINGS */}
//                     <div className={cardClass}>
//                         <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
//                             <div>
//                                 <h2 className="font-bold">Earnings</h2>
//                                 <p className="text-xs text-gray-400">From completed jobs, last 6 months</p>
//                             </div>
//                             <div className="flex gap-6 text-right">
//                                 <div>
//                                     <p className="text-xl font-bold">{formatMoney(earnedMonth)}</p>
//                                     <p className="text-xs text-gray-400">this month</p>
//                                 </div>
//                                 <div>
//                                     <p className="text-xl font-bold">{formatMoney(earnedAll)}</p>
//                                     <p className="text-xs text-gray-400">all time</p>
//                                 </div>
//                             </div>
//                         </div>

//                         {maxMonth === 0 ? (
//                             <p className="text-sm text-gray-400 py-6 text-center">Complete your first job to see earnings here.</p>
//                         ) : (
//                             <div className="flex items-end gap-3 h-32">
//                                 {months.map(m => (
//                                     <div key={m.key} className="flex-1 flex flex-col items-center justify-end h-full gap-1">
//                                         <span className="text-[10px] text-gray-500">{m.total > 0 ? formatMoney(m.total) : ''}</span>
//                                         <div
//                                             className="w-full rounded-t-md bg-blue-400"
//                                             style={{ height: `${Math.max((m.total / maxMonth) * 100, m.total > 0 ? 6 : 2)}%`, opacity: m.total > 0 ? 1 : 0.25 }}
//                                         />
//                                         <span className="text-xs text-gray-500">{m.label}</span>
//                                     </div>
//                                 ))}
//                             </div>
//                         )}
//                     </div>

//                     {/* ACTIVE BOOKINGS */}
//                     <div className={cardClass}>
//                         <div className="flex items-center justify-between mb-3">
//                             <h2 className="font-bold">Active bookings</h2>
//                             <Link href="/dashboard/provider/accepted" className="text-sm text-blue-600 hover:underline">View all</Link>
//                         </div>
//                         {activeBookings.length === 0 ? (
//                             <p className="text-sm text-gray-400">No active bookings. Send quotes to get your next job.</p>
//                         ) : (
//                             <ul className="divide-y divide-gray-100">
//                                 {activeBookings.slice(0, 4).map(b => (
//                                     <li key={b.id}>
//                                         <Link href={`/dashboard/provider/accepted/${b.id}`} className="flex items-center justify-between gap-3 py-2 px-1 rounded-lg hover:bg-gray-50">
//                                             <span className="min-w-0">
//                                                 <span className="block text-sm font-medium truncate">{b.title}</span>
//                                                 <span className="block text-xs text-gray-500 truncate">{b.customer_name} · {formatMoney(Number(b.price) || 0)}</span>
//                                             </span>
//                                             <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${bookingColors[b.status]}`}>
//                                                 {b.status.replace('_', ' ')}
//                                             </span>
//                                         </Link>
//                                     </li>
//                                 ))}
//                             </ul>
//                         )}
//                     </div>
//                 </div>

//                 {/* RIGHT: attention, profile strength, quick actions, recent quotes */}
//                 <div className="flex flex-col gap-4">

//                     <div className={cardClass}>
//                         <h2 className="font-bold mb-3">Needs your attention</h2>
//                         {attention.length === 0 ? (
//                             <p className="text-sm text-gray-400">You are all caught up. 🎉</p>
//                         ) : (
//                             <ul className="space-y-1">
//                                 {attention.map(a => (
//                                     <li key={a.text}>
//                                         <Link href={a.href} className="flex items-start gap-3 rounded-lg p-2 hover:bg-blue-50 transition">
//                                             <span className="shrink-0 rounded-full bg-blue-500 text-white text-sm font-bold w-7 h-7 flex items-center justify-center">{a.count}</span>
//                                             <span className="text-sm text-gray-700">{a.text}</span>
//                                         </Link>
//                                     </li>
//                                 ))}
//                             </ul>
//                         )}
//                     </div>

//                     {/* PROFILE STRENGTH */}
//                     <div className={cardClass}>
//                         <div className="flex items-center justify-between mb-2">
//                             <h2 className="font-bold">Profile strength</h2>
//                             <span className="text-sm font-semibold">{completeness}%</span>
//                         </div>
//                         <div className="h-2 rounded-full bg-gray-200 overflow-hidden mb-3">
//                             <div className="h-full bg-blue-500 transition-all" style={{ width: `${completeness}%` }} />
//                         </div>
//                         <ul className="space-y-1 text-sm">
//                             {checklist.map(c => (
//                                 <li key={c.label} className={c.done ? 'text-gray-400 line-through' : 'text-gray-700'}>
//                                     {c.done ? '✓' : '○'} {c.label}
//                                 </li>
//                             ))}
//                         </ul>
//                         {completeness < 100 && (
//                             <Link href="/dashboard/provider/p_profile" className="inline-block mt-3 text-sm text-blue-600 hover:underline">
//                                 Complete profile
//                             </Link>
//                         )}
//                     </div>

//                     {/* QUICK ACTIONS */}
//                     <div className={cardClass}>
//                         <h2 className="font-bold mb-3">Quick actions</h2>
//                         <div className="grid grid-cols-2 gap-2">
//                             {quickActions.map(a => (
//                                 <Link key={a.label} href={a.href}
//                                     className="flex flex-col items-center gap-1 rounded-xl border border-gray-200 py-3 text-sm hover:bg-blue-50 hover:border-blue-200 transition">
//                                     <span className="text-xl">{a.icon}</span>
//                                     {a.label}
//                                 </Link>
//                             ))}
//                         </div>
//                     </div>

//                     {/* RECENT QUOTES */}
//                     <div className={cardClass}>
//                         <div className="flex items-center justify-between mb-3">
//                             <h2 className="font-bold">Recent quotes</h2>
//                             <Link href="/dashboard/provider/p_quotes" className="text-sm text-blue-600 hover:underline">View all</Link>
//                         </div>
//                         {quotes.length === 0 ? (
//                             <p className="text-sm text-gray-400">You have not sent any quotes yet.</p>
//                         ) : (
//                             <ul className="divide-y divide-gray-100">
//                                 {quotes.slice(0, 4).map(q => (
//                                     <li key={q.id} className="flex items-center justify-between gap-2 py-2">
//                                         <span className="min-w-0">
//                                             <span className="block text-sm font-medium truncate">{q.title}</span>
//                                             <span className="block text-xs text-gray-500">{formatMoney(Number(q.price) || 0)} · {formatDate(q.created_at)}</span>
//                                         </span>
//                                         <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${quoteColors[q.status]}`}>{q.status}</span>
//                                     </li>
//                                 ))}
//                             </ul>
//                         )}
//                     </div>
//                 </div>
//             </div>
//         </main>
//     )
// }

'use client'

import Link from "next/link"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useLocale, useTranslations } from "next-intl"
import Skeleton from "@/components/UI/Skeleton"
import { ownProfile, getProviderJobs, updateAvailability } from "@/services/provider.service"
import { getProviderQuotes } from "@/services/quotes.service"
import { getProviderBookings } from "@/services/booking.service"
import type { ProviderProfile } from "@/types/providerProfile"
import type { JobRequest } from "@/types/job"
import type { Quote } from "@/types/quote"
import type { Booking } from "@/types/booking"

const cardClass = "bg-white border border-gray-200 rounded-2xl p-5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

const bookingColors: Record<string, string> = {
    in_progress: 'bg-green-100 text-green-700',
    confirmed: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
}

const quoteColors: Record<string, string> = {
    accepted: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    withdrawn: 'bg-gray-100 text-gray-700',
    rejected: 'bg-red-100 text-red-700',
}

// Dates follow the chosen language; money keeps the same number format in both
const LOCALES: Record<string, string> = { en: 'en-CA', mn: 'mn-MN' }

const formatDate = (iso: string, loc: string) =>
    new Date(iso).toLocaleDateString(loc, { month: 'short', day: 'numeric' })

const formatMoney = (n: number) => `$${n.toLocaleString('en-CA', { maximumFractionDigits: 0 })}`

export default function ProviderOverview() {
    const { user, token, isLoading } = useAuth()
    const t = useTranslations('Provider')
    const tStatus = useTranslations('Status')
    const tCommon = useTranslations('Common')
    const loc = LOCALES[useLocale()] ?? 'en-CA'

    const [profile, setProfile]   = useState<ProviderProfile | null>(null)
    const [jobs, setJobs]         = useState<JobRequest[]>([])
    const [quotes, setQuotes]     = useState<Quote[]>([])
    const [bookings, setBookings] = useState<Booking[]>([])

    const [loading, setLoading] = useState(true)
    const [error, setError]     = useState<string | null>(null)
    const [togglingAvail, setTogglingAvail] = useState(false)
    const [actionError, setActionError] = useState<string | null>(null)   // a failed toggle must not replace the page
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        if (isLoading || !token) return

        setLoading(true)
        setError(null)

        // 4 independent requests, so run them in parallel
        Promise.all([
            ownProfile(token),
            getProviderJobs(token),
            getProviderQuotes(token),
            getProviderBookings(token),
        ])
            .then(([p, j, q, b]) => {
                setProfile(p.profile)
                setJobs(j.jobs ?? [])
                setQuotes(q.quotes ?? [])
                setBookings(b.bookings ?? [])
            })
            .catch(err => setError(err instanceof Error ? err.message : t('loadFailed')))
            .finally(() => setLoading(false))
    }, [isLoading, token, reloadKey])

    const handleToggleAvailability = async () => {
        if (!profile || !token) return
        setTogglingAvail(true)
        setActionError(null)

        try {
            const res = await updateAvailability(!profile.is_available, token)
            setProfile({ ...profile, is_available: res.is_available })
        } catch (err) {
            setActionError(err instanceof Error ? err.message : t('updateFailed'))
        } finally {
            setTogglingAvail(false)
        }
    }

    const shell = "h-full overflow-auto text-black bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3"

    if (loading) return (
        <main className={shell}>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-48 mb-5" />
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
                {tCommon('tryAgain')}
            </button>
        </main>
    )

    // ---------- DERIVED DATA (computed on render, never stored in state) ----------
    const isAvailable = profile?.is_available ?? true

    const hour = new Date().getHours()
    const greetingKey = hour < 12 ? 'greetingMorning' : hour < 18 ? 'greetingAfternoon' : 'greetingEvening'

    const toStart    = bookings.filter(b => b.status === 'confirmed')
    const inProgress = bookings.filter(b => b.status === 'in_progress')
    const completed  = bookings.filter(b => b.status === 'completed')
    const toReview   = completed.filter(b => !b.has_review)
    const activeBookings = [...inProgress, ...toStart]

    const newJobs       = jobs.filter(j => !j.has_quoted)
    const pendingQuotes = quotes.filter(q => q.status === 'pending')

    // QUOTE WIN RATE = accepted / (all quotes that were not withdrawn)
    const decided = quotes.filter(q => q.status !== 'withdrawn')
    const winRate = decided.length > 0
        ? Math.round((quotes.filter(q => q.status === 'accepted').length / decided.length) * 100)
        : null

    const hasReviews = (profile?.total_reviews ?? 0) > 0
    const ratingText = hasReviews ? Number(profile?.average_rating).toFixed(1) : t('ratingNew')

    // EARNINGS: sum of completed bookings per month, last 6 months
    const months = Array.from({ length: 6 }, (_, i) => {
        const d = new Date()
        d.setDate(1)
        d.setMonth(d.getMonth() - (5 - i))
        return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString(loc, { month: 'short' }), total: 0 }
    })
    completed.forEach(b => {
        const when = new Date(b.completed_at ?? b.created_at)
        const m = months.find(x => x.key === `${when.getFullYear()}-${when.getMonth()}`)
        if (m) m.total += Number(b.price) || 0
    })
    const maxMonth     = Math.max(...months.map(m => m.total), 0)
    const earnedAll    = completed.reduce((sum, b) => sum + (Number(b.price) || 0), 0)
    const earnedMonth  = months[months.length - 1].total

    // PROFILE COMPLETENESS
    const checklist = [
        { label: t('checkBio'),            done: !!profile?.bio },
        { label: t('checkCity'),             done: !!profile?.city },
        { label: t('checkExperience'),   done: (profile?.experience_years ?? 0) > 0 },
        { label: t('checkServices'),      done: (profile?.categories?.length ?? 0) > 0 },
        { label: t('checkVerified'),              done: profile?.is_verified === true },
    ]
    const completeness = Math.round((checklist.filter(c => c.done).length / checklist.length) * 100)

    // NEEDS ATTENTION (only lines above zero)
    const attention = [
        { count: toStart.length,  text: t('attConfirmed'),            href: '/dashboard/provider/accepted' },
        { count: toReview.length, text: t('attReview'),      href: '/dashboard/provider/accepted' },
        { count: pendingQuotes.length, text: t('attQuotes'),            href: '/dashboard/provider/p_quotes' },
    ].filter(a => a.count > 0)

    const tiles = [
        { icon: '🆕', label: t('newJobs'), value: String(newJobs.length), sub: t('matchingServices'), href: '/dashboard/provider/p_jobs' },
        { icon: '📨', label: t('quotesPending'), value: String(pendingQuotes.length), sub: winRate !== null ? t('winRate', { rate: winRate }) : t('noQuotesYet'), href: '/dashboard/provider/p_quotes' },
        { icon: '🛠️', label: t('activeBookings'), value: String(activeBookings.length), sub: t('toStart', { count: toStart.length }), href: '/dashboard/provider/accepted' },
        { icon: '⭐', label: t('rating'), value: ratingText, sub: hasReviews ? t('reviewsCount', { count: profile?.total_reviews ?? 0 }) : t('noReviewsYet'), href: '/dashboard/provider/p_profile' },
    ]

    const quickActions = [
        { label: t('qaBrowse'), icon: '🔎', href: '/dashboard/provider/p_jobs' },
        { label: t('qaQuotes'), icon: '📨', href: '/dashboard/provider/p_quotes' },
        { label: t('qaMessages'), icon: '💬', href: '/dashboard/provider/p_messages' },
        { label: t('qaEditProfile'), icon: '✏️', href: '/dashboard/provider/p_profile' },
    ]

    return (
        <main className={shell}>

            {/* HEADER: greeting + availability switch */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                    <h1 className="text-2xl font-bold">{t(greetingKey, { name: user?.full_name?.split(' ')[0] ?? '' })}</h1>
                    <p className="text-sm text-gray-500">
                        {new Date().toLocaleDateString(loc, { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                </div>

                <div className="flex items-center gap-3 bg-white rounded-full pl-4 pr-2 py-1.5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
                    <span className="text-sm font-medium">{isAvailable ? t('accepting') : t('onBreak')}</span>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={isAvailable}
                        aria-label={t('accepting')}
                        onClick={handleToggleAvailability}
                        disabled={togglingAvail || !profile}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-50 ${isAvailable ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${isAvailable ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </button>
                </div>
            </div>

            {!isAvailable && (
                <div className="mb-5 rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                    {t('onBreakBanner')}
                </div>
            )}

            {actionError && <p role="alert" className="mb-3 text-sm text-red-500">{actionError}</p>}

            {/* KPI TILES */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                {tiles.map(tile => (
                    <Link key={tile.href} href={tile.href} className={`${cardClass} hover:shadow-lg transition`}>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">{tile.label}</span>
                            <span className="text-xl">{tile.icon}</span>
                        </div>
                        <p className="text-3xl font-bold mt-1">{tile.value}</p>
                        <p className="text-xs text-gray-400">{tile.sub}</p>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* LEFT: jobs + earnings */}
                <div className="lg:col-span-2 flex flex-col gap-4">

                    {/* NEW JOBS */}
                    <div className={cardClass}>
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-bold">{t('newJobs')}</h2>
                            <Link href="/dashboard/provider/p_jobs" className="text-sm text-blue-600 hover:underline">{t('viewAll')}</Link>
                        </div>
                        {newJobs.length === 0 ? (
                            <p className="text-sm text-gray-400">{t('noNewJobs')}</p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {newJobs.slice(0, 4).map(j => (
                                    <li key={j.id}>
                                        <Link href={`/dashboard/provider/p_jobs/${j.id}`} className="flex items-center justify-between gap-3 py-2 px-1 rounded-lg hover:bg-gray-50">
                                            <span className="min-w-0">
                                                <span className="block text-sm font-medium truncate">{j.title}</span>
                                                <span className="block text-xs text-gray-500 truncate">
                                                    {j.category_name} · {j.city}{j.district ? `, ${j.district}` : ''}
                                                </span>
                                            </span>
                                            <span className="shrink-0 text-sm font-semibold text-gray-700">
                                                {j.budget_min != null && j.budget_max != null
                                                    ? `$${j.budget_min} - $${j.budget_max}`
                                                    : t('budgetNotSet')}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* EARNINGS */}
                    <div className={cardClass}>
                        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
                            <div>
                                <h2 className="font-bold">{t('earnings')}</h2>
                                <p className="text-xs text-gray-400">{t('earningsSub')}</p>
                            </div>
                            <div className="flex gap-6 text-right">
                                <div>
                                    <p className="text-xl font-bold">{formatMoney(earnedMonth)}</p>
                                    <p className="text-xs text-gray-400">{t('thisMonth')}</p>
                                </div>
                                <div>
                                    <p className="text-xl font-bold">{formatMoney(earnedAll)}</p>
                                    <p className="text-xs text-gray-400">{t('allTime')}</p>
                                </div>
                            </div>
                        </div>

                        {maxMonth === 0 ? (
                            <p className="text-sm text-gray-400 py-6 text-center">{t('earningsEmpty')}</p>
                        ) : (
                            <div className="flex items-end gap-3 h-32">
                                {months.map(m => (
                                    <div key={m.key} className="flex-1 flex flex-col items-center justify-end h-full gap-1">
                                        <span className="text-[10px] text-gray-500">{m.total > 0 ? formatMoney(m.total) : ''}</span>
                                        <div
                                            className="w-full rounded-t-md bg-blue-400"
                                            style={{ height: `${Math.max((m.total / maxMonth) * 100, m.total > 0 ? 6 : 2)}%`, opacity: m.total > 0 ? 1 : 0.25 }}
                                        />
                                        <span className="text-xs text-gray-500">{m.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ACTIVE BOOKINGS */}
                    <div className={cardClass}>
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-bold">{t('activeBookings')}</h2>
                            <Link href="/dashboard/provider/accepted" className="text-sm text-blue-600 hover:underline">{t('viewAll')}</Link>
                        </div>
                        {activeBookings.length === 0 ? (
                            <p className="text-sm text-gray-400">{t('noActiveBookings')}</p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {activeBookings.slice(0, 4).map(b => (
                                    <li key={b.id}>
                                        <Link href={`/dashboard/provider/accepted/${b.id}`} className="flex items-center justify-between gap-3 py-2 px-1 rounded-lg hover:bg-gray-50">
                                            <span className="min-w-0">
                                                <span className="block text-sm font-medium truncate">{b.title}</span>
                                                <span className="block text-xs text-gray-500 truncate">{b.customer_name} · {formatMoney(Number(b.price) || 0)}</span>
                                            </span>
                                            <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${bookingColors[b.status]}`}>
                                                {tStatus(b.status)}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* RIGHT: attention, profile strength, quick actions, recent quotes */}
                <div className="flex flex-col gap-4">

                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">{t('attentionTitle')}</h2>
                        {attention.length === 0 ? (
                            <p className="text-sm text-gray-400">{t('allCaughtUp')}</p>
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

                    {/* PROFILE STRENGTH */}
                    <div className={cardClass}>
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="font-bold">{t('profileStrength')}</h2>
                            <span className="text-sm font-semibold">{completeness}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-200 overflow-hidden mb-3">
                            <div className="h-full bg-blue-500 transition-all" style={{ width: `${completeness}%` }} />
                        </div>
                        <ul className="space-y-1 text-sm">
                            {checklist.map(c => (
                                <li key={c.label} className={c.done ? 'text-gray-400 line-through' : 'text-gray-700'}>
                                    {c.done ? '✓' : '○'} {c.label}
                                </li>
                            ))}
                        </ul>
                        {completeness < 100 && (
                            <Link href="/dashboard/provider/p_profile" className="inline-block mt-3 text-sm text-blue-600 hover:underline">
                                {t('completeProfile')}
                            </Link>
                        )}
                    </div>

                    {/* QUICK ACTIONS */}
                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">{t('quickActions')}</h2>
                        <div className="grid grid-cols-2 gap-2">
                            {quickActions.map(a => (
                                <Link key={a.label} href={a.href}
                                    className="flex flex-col items-center gap-1 rounded-xl border border-gray-200 py-3 text-sm hover:bg-blue-50 hover:border-blue-200 transition">
                                    <span className="text-xl">{a.icon}</span>
                                    {a.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* RECENT QUOTES */}
                    <div className={cardClass}>
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-bold">{t('recentQuotes')}</h2>
                            <Link href="/dashboard/provider/p_quotes" className="text-sm text-blue-600 hover:underline">{t('viewAll')}</Link>
                        </div>
                        {quotes.length === 0 ? (
                            <p className="text-sm text-gray-400">{t('noQuotesSent')}</p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {quotes.slice(0, 4).map(q => (
                                    <li key={q.id} className="flex items-center justify-between gap-2 py-2">
                                        <span className="min-w-0">
                                            <span className="block text-sm font-medium truncate">{q.title}</span>
                                            <span className="block text-xs text-gray-500">{formatMoney(Number(q.price) || 0)} · {formatDate(q.created_at, loc)}</span>
                                        </span>
                                        <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${quoteColors[q.status]}`}>{tStatus(q.status)}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </main>
    )
}