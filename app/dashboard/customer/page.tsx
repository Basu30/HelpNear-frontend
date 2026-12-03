'use client'

import Image from "next/image"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { getOwnProfile } from "@/services/customer.service"
import { getCustomerBookings } from "@/services/booking.service"
import { getCustomerJobs } from "@/services/jobs.service"
import { getCustomerJobsWithQuotes } from "@/services/quotes.service"
import type { JobWithQuotes } from "@/services/quotes.service"
import type { CustomerProfile } from "@/types/customerProfile"
import type { Booking } from "@/types/booking"
import type { JobRequest } from "@/types/job"

const statusColors: Record<string, string> = {
    in_progress: 'bg-green-100 text-green-700',
    confirmed:   'bg-yellow-100 text-yellow-700',
    completed:   'bg-gray-100 text-gray-700',
    cancelled:   'bg-red-100 text-red-700',
}

const capitalize = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '')
const plural = (n: number, word: string) => `${n} ${word}${n !== 1 ? 's' : ''}`

type AttentionItem = {
    key: string
    text: string
    action: string
    href: string
}

export default function CustomerDashboard() {
    const { user, token, isLoading } = useAuth()
    const router = useRouter()

    // DATA FROM API
    const [profile, setProfile] = useState<CustomerProfile | null>(null)
    const [bookings, setBookings] = useState<Booking[]>([])
    const [jobs, setJobs] = useState<JobRequest[]>([])
    const [jobsWithQuotes, setJobsWithQuotes] = useState<JobWithQuotes[]>([])

    // UI
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)

    useEffect(() => {
        if (isLoading || !token) return

        Promise.all([
            getOwnProfile(token),
            getCustomerBookings(token),
            getCustomerJobs(token),
            getCustomerJobsWithQuotes(token),
        ])
            .then(([p, b, j, q]) => {
                setProfile(p.profile)
                setBookings(b.bookings)
                setJobs(j.jobs)
                setJobsWithQuotes(q.jobs)
            })
            .catch(err => setLoadError(err.message))
            .finally(() => setLoading(false))
    }, [isLoading, token])

    if (loading) return (
        <div className="flex justify-center items-center min-h-screen">
            <p className="text-gray-400">Loading dashboard...</p>
        </div>
    )

    if (loadError) return (
        <div className="flex justify-center items-center min-h-screen">
            <p className="text-red-500">{loadError}</p>
        </div>
    )

    // ── Derived on render, not stored in state ──────────────────
    const completed = profile?.total_completed_bookings ?? 0
    const cancelled = profile?.total_cancelled_bookings ?? 0
    const rating = profile ? Number(profile.average_rating) : 0
    const ratingText = rating > 0 ? rating.toFixed(1) : '—'

    // NEEDS YOUR ATTENTION
    const waitingQuotes = jobsWithQuotes.reduce((sum, j) => sum + j.pending_count, 0)
    const jobsWaiting = jobsWithQuotes.filter(j => j.pending_count > 0).length

    // `=== false` on purpose: if the backend doesn't send has_review yet (undefined),
    // we show nothing instead of wrongly asking for a review that already exists
    const toReview = bookings.filter(b => b.status === 'completed' && b.has_review === false)

    const attention: AttentionItem[] = []

    if (waitingQuotes > 0) {
        attention.push({
            key: 'quotes',
            text: `${plural(waitingQuotes, 'quote')} waiting for your decision on ${plural(jobsWaiting, 'job')}`,
            action: 'Review quotes',
            href: '/dashboard/customer/c_quotes',
        })
    }

    if (toReview.length > 0) {
        attention.push({
            key: 'reviews',
            text: `${plural(toReview.length, 'completed booking')} waiting for your review`,
            action: 'Leave a review',
            // one booking: open it directly. Several: open the list
            href: toReview.length === 1
                ? `/dashboard/customer/booking/${toReview[0].id}`
                : '/dashboard/customer/booking',
        })
    }

    return (
        <main className="h-[100vh] overflow-auto no-scrollbar text-black text-center bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20">
            <div className="flex flex-col justify-between items-center md:p-4 m-2">
                <div className="flex items-center w-full justify-between">
                    <div className="flex justify-start h-10 p-2 w-1/2 text-black rounded-2xl bg-gray-200 hover:bg-gray-300 active:border-none  shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
                        <Image
                            src={'/images/search.png'}
                            alt="Search"
                            width={25}
                            height={10}
                            className="active:scale-97 text-white"
                        />
                        <input
                            title="Search"
                            placeholder="Search..."
                            className="w-full ml-2 border-none outline-none"
                        />
                    </div>

                    <div className="flex md:w-1/2 justify-end items-center">
                        <Image
                            src={'/images/notification.png'}
                            alt="Picture"
                            width={20}
                            height={20}
                            className="w-8 h-8 p-2 rounded-full mx-4 border-1 bg-white hover:bg-gray-300 active:scale-97  shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"
                        />
                        <Image
                            src={'/images/Basu3.JPEG'}
                            alt="Picture"
                            loading="eager"
                            width={40}
                            height={40}
                            className="object-cover w-10 h-10 rounded-full hover:bg-gray-300 active:scale-97  shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"
                        />
                    </div>
                </div>

                {/* PROFILE SUMMARY */}
                <div className="flex items-center md:justify-between justify-evenly md:w-9/10 w-full text-white rounded-2xl bg-blue-500 my-4">
                    <div className="md:grid grid-cols-2 items-center">

                        <Image
                            src={'/images/Basu3.JPEG'}
                            alt="Picture"
                            loading="eager"
                            width={50}
                            height={50}
                            className="object-cover md:flex hidden w-35 h-35 border-white border-4 rounded-full ml-10 my-4"
                        />

                        <div className="text-left space-y-2">
                            <h1 className="md:text-[1.5rem] font-bold">{user?.full_name}</h1>
                            <p className="text-sm">{capitalize(user?.role)}</p>
                            <p className="text-xs">
                                {profile?.city && profile?.district
                                    ? `${profile.city}, ${profile.district}`
                                    : profile?.city ?? 'Location not set'}
                            </p>
                            <div className="flex space-x-2">
                                <div className="flex bg-blue-400 rounded-xl px-0.5 py-0.5 text-xs gap-1 items-center">
                                    <Image
                                        src={'/images/star.png'}
                                        alt="Rating"
                                        width={20}
                                        height={20}
                                        className="md:w-1/8 h-auto ml-1"
                                    />
                                    {ratingText} - ({profile?.total_reviews ?? 0} reviews)
                                </div>
                                <span className="flex items-center bg-blue-400 rounded-xl px-2 text-xs gap-1">
                                    <Image
                                        src={'/images/protect.png'}
                                        alt="Verified"
                                        width={50}
                                        height={50}
                                        className="w-1/2 h-auto"
                                    />
                                    {profile?.is_identity_verified ? 'Verified' : 'Unverified'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Editing lives on the profile page, so there is one place to edit */}
                    <button
                        onClick={() => router.push('/dashboard/customer/c_profile')}
                        className="bg-blue-600 md:text-[1.1rem] text-sm border-1 border-blue-700 rounded-xl md:py-1 md:px-6 px-2 md:mr-10 hover:bg-blue-700 active:scale-98 cursor-pointer shadow-[0px_0px_10px_0px_rgba(0,0,0,0.2)]">
                        ✏️ Edit profile
                    </button>
                </div>

                {/* NEEDS YOUR ATTENTION */}
                <div className="md:w-9/10 w-full mb-4 text-left">
                    <div className={`rounded-2xl border p-4 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)] ${
                        attention.length > 0 ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'
                    }`}>
                        {attention.length === 0 ? (
                            <p className="font-semibold text-green-800">
                                ✓ You&apos;re all caught up. Nothing needs your attention right now.
                            </p>
                        ) : (
                            <>
                                <h2 className="font-bold text-yellow-900 mb-3">
                                    Needs your attention ({attention.length})
                                </h2>
                                <div className="flex flex-col gap-3">
                                    {attention.map((item) => (
                                        <div
                                            key={item.key}
                                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-white rounded-xl border border-yellow-200 p-3"
                                        >
                                            <p className="font-medium text-gray-800">{item.text}</p>
                                            <button
                                                onClick={() => router.push(item.href)}
                                                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 active:scale-98 whitespace-nowrap">
                                                {item.action}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="md:flex flex-row justify-center md:w-9/10 gap-10">
                    <div className="flex flex-col gap-4 md:w-2/3">

                        {/* STATS */}
                        <div className="grid grid-cols-4 gap-4">
                            {[
                                [String(jobs.length), 'Jobs Posted'],
                                [String(completed), 'Jobs Completed'],
                                [ratingText, 'Average Rating'],
                                [String(cancelled), 'Cancelled'],
                            ].map(([value, label]) => (
                                <div
                                    key={label}
                                    className="bg-white rounded-2xl p-1 border border-gray-200 text-center  shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"
                                >
                                    <p className="text-2xl font-bold">{value}</p>
                                    <p className="text-sm text-gray-500 mt-2">{label}</p>
                                </div>
                            ))}
                        </div>

                        {/* RECENT BOOKINGS */}
                        <div className="flex flex-col justify-center items-center bg-white border-1 border-gray-200 rounded-2xl p-4 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
                            <div className="flex justify-between w-full items-center mb-4 p-2">
                                <h1 className="font-bold w-full text-left">Recent Bookings</h1>
                                <button
                                    onClick={() => router.push('/dashboard/customer/booking')}
                                    className="flex w-full justify-end text-blue-800 font-medium hover:text-blue-500 active:scale-98">
                                    View all
                                </button>
                            </div>

                            {bookings.length === 0 ? (
                                <p className="text-gray-500 py-6">No bookings yet</p>
                            ) : (
                                <div className="flex flex-col gap-4 justify-start w-full px-4">
                                    {bookings.slice(0, 3).map((b) => (
                                        <div
                                            key={b.id}
                                            onClick={() => router.push(`/dashboard/customer/booking/${b.id}`)}
                                            className="flex gap-4 border-b-1 border-gray-300 cursor-pointer hover:bg-gray-50">
                                            <div className="bg-blue-200 rounded-xl h-max p-2">
                                                <Image
                                                    src={'/images/experience.png'}
                                                    alt="Booking"
                                                    width={50}
                                                    height={50}
                                                    className="w-auto h-auto"
                                                />
                                            </div>

                                            <div className="flex flex-col text-left text-gray-500 -space-y-1 mb-2 w-full">
                                                <span className="text-black font-bold text-[1.1rem] mb-1">{b.title}</span>
                                                <span>Provider: {b.provider_name ?? '—'}</span>
                                                <span>
                                                    {new Date(b.created_at).toLocaleDateString('en-CA', {
                                                        year: 'numeric', month: 'short', day: 'numeric',
                                                    })}
                                                </span>
                                            </div>

                                            <div className="flex flex-col items-end justify-center gap-1 mb-2">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[b.status] ?? 'bg-gray-100 text-gray-700'}`}>
                                                    {b.status.toUpperCase()}
                                                </span>
                                                <span className="font-semibold text-black">${b.price}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col md:w-1/3 gap-3">
                        {/* QUICK ACTIONS */}
                        <div className="flex flex-col bg-white rounded-xl p-4 gap-2 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
                            <h1 className="font-medium text-left">Quick Actions</h1>
                            <button
                                onClick={() => router.push('/dashboard/customer/create_job')}
                                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 active:scale-98">
                                Post a job
                            </button>
                            <button
                                onClick={() => router.push('/dashboard/customer/c_jobs')}
                                className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 active:scale-98">
                                My jobs
                            </button>
                            <button
                                onClick={() => router.push('/dashboard/customer/c_messages')}
                                className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 active:scale-98">
                                Messages
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}