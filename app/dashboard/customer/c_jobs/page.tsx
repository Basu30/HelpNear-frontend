// 'use client'
// import { useEffect, useState } from "react";
// import { useAuth } from "@/lib/auth-context";
// import { getCustomerJobs } from "@/services/jobs.service";
// import type { JobRequest } from "@/types/job";
// import Link from "next/link";
// import { useRouter } from "next/navigation";

// export default function AllJobs() {
//     const { token, isLoading} = useAuth();
//     const router = useRouter()

//     const [jobs, setJobs] = useState<JobRequest[]>([])
//     const [loading, setLoading] = useState(true)
//     const [error,   setError]   = useState<string | null>(null)

    

//     useEffect(() => {
//         /**
//          * What: don't fetch untill session is restored
//          * Why: isLoading = true means we don't know if logged in yet fetching with null token = 401 error
//          */
//         if (isLoading) return
//         if (!token) return 

//         getCustomerJobs(token!)
//        .then(data => setJobs(data.jobs))
//        .catch(err => console.error(err))
//        .finally(() => setLoading(false))
//     }, [isLoading, token])                // re-runs when either changes

//     const statusColors: Record<string, string> = {
//         open:        'bg-green-100 text-green-700',
//         quoted:      'bg-blue-100 text-blue-700',
//         booked:      'bg-purple-100 text-purple-700',
//         in_progress: 'bg-yellow-100 text-yellow-700',
//         completed:   'bg-gray-100 text-gray-700',
//         cancelled:   'bg-red-100 text-red-700',
//     }

//     if (loading) return (
//         <main className="flex justify-center items-center min-h-[60vh]">
//             <p className="text-gray-400 text-lg">Loading your jobs...</p>
//         </main>
//     )

//     if (error) {
//         <main className="flex justify-center items-center min-h-[60vh]">
//             <p className="text-red-500">{error}</p>
//         </main>
//     }
    

//     return (
//         <main className="text-black min-h-screen bg-gray-100 p-4">
//             {jobs.length === 0 ? (
//                 <div className="text-center py-20">
//                     <p>You have not posted any jobs yet</p>
//                     <Link href={'/dashboard/customer/create_job'}>
//                         Post your first job
//                     </Link>
//                 </div>
//             ) : (
//                 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full ">
//                     {jobs.map((job) => (
//                         <div
//                             key={job.id}
//                             className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 p-6 flex flex-col justify-between"
//                         >
//                             <div className="space-y-4">
//                                 <div className="flex items-start justify-between gap-3">
//                                     <h2 className="text-xl font-semibold text-gray-900 leading-tight">
//                                         {job.title}
//                                     </h2>

//                                     <span
//                                         className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[job.status]}`}
//                                     >
//                                         {job.status}
//                                     </span>
//                                 </div>

//                                 <p className="text-sm text-gray-600 line-clamp-3">
//                                     {job.description}
//                                 </p>

//                                 <div className="grid grid-cols-2 gap-3 text-sm">
//                                     <div className="bg-gray-100 rounded-xl p-3">
//                                         <p className="text-gray-400 text-xs mb-1">City</p>
//                                         <p className="font-medium text-gray-800">{job.city}</p>
//                                     </div>

//                                     <div className="bg-gray-100 rounded-xl p-3">
//                                         <p className="text-gray-400 text-xs mb-1">District</p>
//                                         <p className="font-medium text-gray-800">
//                                         {job?.district || "Not specified"}
//                                         </p>
//                                     </div>

//                                     <div className="bg-gray-100 rounded-xl p-3">
//                                         <p className="text-gray-400 text-xs mb-1">Min Budget</p>
//                                         <p className="font-medium text-gray-800">${job.budget_min ? `${job.budget_min}` : 'Not set'}</p>
//                                     </div>

//                                     <div className="bg-gray-100 rounded-xl p-3">
//                                         <p className="text-gray-400 text-xs mb-1">Max Budget</p>
//                                         <p className="font-medium text-gray-800">${job.budget_max}</p>
//                                     </div>

//                                     <div className="bg-gray-100 rounded-xl p-3 col-span-">
//                                         <p className="text-gray-400 text-xs mb-1">Preferred Date</p>
//                                         <p className="font-medium text-gray-800">
//                                         {new Date(job.preferred_date).toLocaleDateString( 'en-CA', {
//                                             year: 'numeric',
//                                             month: 'short',
//                                             day: 'numeric'
//                                         }) || "Flexible"}
//                                         </p>
//                                     </div>

//                                     <div className="bg-gray-100 rounded-xl p-3 col-span-">
//                                         <p className="text-gray-400 text-xs mb-1">Preferred Time</p>
//                                         <p className="font-medium text-gray-800">
//                                         {/* {new Date(Number(job.preferred_time)).toLocaleTimeString( 'en-CA', {
//                                             hour: 'numeric',
//                                             minute: 'numeric',
//                                         }) || "Flexible"} */}
//                                         {job.preferred_time ?? 'Flexible'}
//                                         </p>
//                                     </div>
//                                 </div>
//                             </div>

//                             <div className="mt-6 flex items-center justify-end">
//                                 <button onClick={() => router.push(`/dashboard/customer/c_quotes/${job.id}?title=${encodeURIComponent(job.title)}`)} className="px-4 py-2 rounded-xl bg-black text-white text-sm font-medium hover:bg-gray-800 transition active:scale-97">
//                                     View Details
//                                 </button>

//                                 {/* {job.status === 'open' && (
//                                     <button className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium hover:bg-gray-50 transition active:scale-97">
//                                         Submut Quote
//                                     </button>
//                                 )} */}
                                
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             )}
            
//         </main>
//     )
// }

'use client'

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { getCustomerJobs, cancelJob } from "@/services/jobs.service"
import type { CustomerJob } from "@/types/job"
import ScrollPage from "@/components/UI/ScrollPage"
import StatusTabs, { type StatusTab } from "@/components/UI/StatusTabs"

type Tab = "all" | "open" | "in_progress" | "completed" | "cancelled"

const TABS: StatusTab<Tab>[] = [
    { key: "all",         label: "All jobs",    badge: "bg-blue-300" },
    { key: "open",        label: "Open",        badge: "bg-green-200 text-green-700" },
    { key: "in_progress", label: "In progress", badge: "bg-yellow-300 text-yellow-700" },
    { key: "completed",   label: "Completed",   badge: "bg-gray-300 text-gray-700" },
    { key: "cancelled",   label: "Cancelled",   badge: "bg-red-300 text-red-700" },
]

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

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' })

const formatBudget = (min?: number | null, max?: number | null) => {
    if (min != null && max != null) return `$${min} - $${max}`
    if (min != null) return `from $${min}`
    if (max != null) return `up to $${max}`
    return 'Budget not set'
}

export default function CustomerJobs() {
    const { token, isLoading } = useAuth()
    const router = useRouter()

    const [jobs, setJobs] = useState<CustomerJob[]>([])
    const [navDisplay, setNavDisplay] = useState<Tab>("all")

    // UI
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [actionError, setActionError] = useState<string | null>(null)
    const [busyId, setBusyId] = useState<string | null>(null)

    useEffect(() => {
        if (isLoading || !token) return

        getCustomerJobs(token)
            .then(data => setJobs(data.jobs))
            .catch(err => setLoadError(err instanceof Error ? err.message : 'Failed to load jobs.'))
            .finally(() => setLoading(false))
    }, [isLoading, token])

    // CANCEL A JOB (only open / quoted jobs; the server enforces it too)
    const handleCancel = async (job: CustomerJob) => {
        if (!token) return

        const warning = job.quote_count > 0
            ? `${job.quote_count} provider${job.quote_count > 1 ? 's have' : ' has'} already sent a quote. Cancelling will reject them. Cancel this job?`
            : 'Cancel this job? It will no longer be visible to providers.'

        if (!window.confirm(warning)) return

        setActionError(null)
        setBusyId(job.id)

        try {
            await cancelJob(job.id, token)
            setJobs(prev => prev.map(j =>
                j.id === job.id ? { ...j, status: 'cancelled', pending_count: 0 } : j
            ))
        } catch (err) {
            if (err instanceof Error) setActionError(err.message)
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

    const btnBase = "font-semibold rounded-md px-3 py-1 text-sm shadow-sm active:scale-98 disabled:opacity-50 whitespace-nowrap"

    if (loading) return <p className="text-[2rem] text-black text-center">Loading...</p>
    if (loadError) return <p className="text-red-500 text-center mt-10">{loadError}</p>

    return (
        <ScrollPage
            title="My Jobs"
            toolbar={<StatusTabs tabs={TABS} active={navDisplay} counts={counts} onChange={setNavDisplay} />}
            notice={
                <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="bg-[#d5dbf7] text-[#2d80fa] text-sm items-center flex font-medium rounded-lg px-3 py-1 w-max max-w-full">
                            <span className="text-lg mr-2">ⓘ</span>
                            {newQuotes > 0
                                ? `You have ${newQuotes} quote${newQuotes > 1 ? 's' : ''} waiting for your answer.`
                                : 'These are the jobs you have posted.'}
                        </div>
                        <Link href="/dashboard/customer/create_job"
                            className="px-4 py-1.5 rounded-lg bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 active:scale-98">
                            + Post a job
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
                    <p className="text-gray-500 text-lg mb-3">You have not posted any jobs yet.</p>
                    <Link href="/dashboard/customer/create_job" className="text-blue-600 font-medium hover:underline">
                        Post your first job
                    </Link>
                </div>
            ) : filteredJobs.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border">
                    <p className="text-gray-500 text-lg">No {TABS.find(t => t.key === navDisplay)?.label.toLowerCase()}.</p>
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
                                        <span className="text-xs text-gray-400">Posted {formatDate(job.created_at)}</span>
                                    </div>
                                    <p className="font-bold md:text-lg truncate">{job.title}</p>
                                    <p className="text-sm text-gray-600 truncate">
                                        📍 {job.city}{job.district ? `, ${job.district}` : ''}
                                        <span className="text-gray-400"> · </span>
                                        💰 {formatBudget(job.budget_min, job.budget_max)}
                                    </p>
                                </div>

                                {/* QUOTES SUMMARY */}
                                <div className="md:w-40 shrink-0 mt-2 md:mt-0 text-center">
                                    {canCancel ? (
                                        job.quote_count > 0 ? (
                                            <>
                                                <p className="text-xl font-bold">{job.quote_count} <span className="text-sm font-medium text-gray-500">quote{job.quote_count > 1 ? 's' : ''}</span></p>
                                                {job.lowest_price != null && (
                                                    <p className="text-xs text-gray-500">lowest ${job.lowest_price}</p>
                                                )}
                                            </>
                                        ) : (
                                            <p className="text-sm text-gray-400 italic">Waiting for quotes</p>
                                        )
                                    ) : (
                                        <p className="text-sm text-gray-400 italic">&nbsp;</p>
                                    )}
                                </div>

                                {/* STATUS + ACTIONS */}
                                <div className="flex flex-wrap md:flex-nowrap items-center gap-2 md:border-l md:border-gray-300 md:pl-4 mt-2 md:mt-0 shrink-0">
                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[job.status]}`}>
                                        {job.status.replace('_', ' ').toUpperCase()}
                                    </span>

                                    {canCancel && (
                                        <>
                                            <button
                                                onClick={() => router.push(`/dashboard/customer/c_quotes/${job.id}?title=${encodeURIComponent(job.title)}`)}
                                                disabled={job.quote_count === 0}
                                                className={`${btnBase} ${job.pending_count > 0
                                                    ? 'bg-blue-400 text-white hover:bg-blue-600'
                                                    : 'border border-gray-200 hover:bg-gray-200'}`}>
                                                View quotes
                                            </button>
                                            <button
                                                onClick={() => handleCancel(job)}
                                                disabled={busy}
                                                className={`${btnBase} border border-gray-200 text-red-500 hover:bg-red-50`}>
                                                {busy ? 'Working...' : 'Cancel'}
                                            </button>
                                        </>
                                    )}

                                    {hasBooking && (
                                        <button
                                            onClick={() => router.push(`/dashboard/customer/booking/${job.booking_id}`)}
                                            className={`${btnBase} bg-blue-400 text-white hover:bg-blue-600`}>
                                            View booking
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