// 'use client'

// import { useEffect, useState } from "react";
// import { useAuth } from "@/lib/auth-context";
// import { getProviderJobs } from "@/services/provider.service";
// import { getAllJobs } from "@/services/jobs.service";
// import type { JobRequest } from "@/types/job";
// import { useRouter } from "next/navigation";

// const ProviderJobs = () => {
//     const { token, isLoading } = useAuth();
//     const router = useRouter();

//     const [jobs, setJobs] = useState<JobRequest[]>([]);
//     const [count, setCount] = useState(0);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState<string | null>(null);

 
//     useEffect(() => {
//         if (isLoading || !token) return

//         setLoading(true)
//         setError(null)

//         getProviderJobs(token)
//             .then(data => {
//                 setJobs(data.jobs ?? [])
//                 setCount(data.count ?? data.jobs.length)
//             })
//             .catch(err => setError(err instanceof Error ? err.message : 'Failed to load jobs.'))
//             .finally(() => setLoading(false))
//     }, [isLoading, token])

//     const statusColors: Record<string, string> = {
//         open: 'bg-green-100 text-green-700',
//         quoted: 'bg-blue-100 text-blue-700',
//         booked: 'bg-purple-100 text-purple-700',
//         in_progress: 'bg-yellow-100 text-yellow-700',
//         completed: 'bg-gray-100 text-gray-700',
//         cancelled: 'bg-red-100 text-red-700',
//     };

//     const formatDate = (dateString?: string | null) => {
//         if (!dateString) return "Flexible";

//         const date = new Date(dateString);
//         if (isNaN(date.getTime())) return "Flexible";

//         return date.toLocaleDateString();
//     };

//     if (loading) {
//         return (
//             <main className="flex justify-center items-center min-h-[60vh] text-black">
//                 <p className="text-lg font-medium">Loading jobs...</p>
//             </main>
//         );
//     }

//     if (error) {
//         return (
//             <main className="flex justify-center items-center min-h-[60vh]">
//                 <p className="text-red-500">{error}</p>
//             </main>
//         );
//     }

//     return (
//         <main className="text-black min-h-screen bg-gray-100 p-4 md:p-6">
//             <div className="max-w-7xl mx-auto">
//                 <div className="mb-6">
//                     <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
//                         Available Jobs
//                     </h1>
//                     <p className="text-sm text-gray-600 mt-1">
//                         {count} matching job{count !== 1 ? "s" : ""} found
//                     </p>
//                 </div>

//                 {jobs.length === 0 ? (
//                     <div className="text-center py-20 font-bold text-[1.5rem] bg-white rounded-2xl border border-gray-200 shadow-sm">
//                         <p>No matching jobs found right now.</p>
//                     </div>
//                 ) : (
//                     <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full">
//                         {jobs.map((job) => (
//                             <div
//                                 key={job.id}
//                                 className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 p-6 flex flex-col justify-between"
//                             >
//                                 <div className="space-y-4">
//                                     <div className="flex flex-col justify-between gap-1">
//                                         <p className="flex w-full justify-between">
//                                             <span className="bg-gray-400 rounded-full px-2 text-white">{job.category_name}</span>

//                                             <span
//                                                 className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
//                                                     statusColors[job.status] || 'bg-gray-100 text-gray-700'
//                                                 }`}
//                                             >  
//                                                 {job.status}
//                                             </span>
//                                             {/* {job.has_quoted && (
//                                                 <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">Quoted</span>
//                                             )} */}
//                                         </p>
                                        
//                                         <h2 className="text-xl font-semibold text-gray-900 leading-tight">
//                                             {job.title}
//                                         </h2>
//                                     </div>

//                                     {/* <p className="text-sm text-gray-600 line-clamp-3">
//                                         {job.description || "No description provided."}
//                                     </p> */}

//                                     <div className="grid grid-cols-2 gap-3 text-sm">
//                                         <div className="bg-gray-100 rounded-xl p-3">
//                                             <p className="text-gray-400 text-xs mb-1">City</p>
//                                             <p className="font-medium text-gray-800">{job.city}</p>
//                                         </div>

//                                         <div className="bg-gray-100 rounded-xl p-3">
//                                             <p className="text-gray-400 text-xs mb-1">District</p>
//                                             <p className="font-medium text-gray-800">
//                                                 {job.district || "Not specified"}
//                                             </p>
//                                         </div>

//                                         <div className="bg-gray-100 rounded-xl p-3">
//                                             <p className="text-gray-400 text-xs mb-1">Min Budget</p>
//                                             <p className="font-medium text-gray-800">
//                                                 {job.budget_min != null ? `$${job.budget_min}` : "Not set"}
//                                             </p>
//                                         </div>

//                                         <div className="bg-gray-100 rounded-xl p-3">
//                                             <p className="text-gray-400 text-xs mb-1">Max Budget</p>
//                                             <p className="font-medium text-gray-800">
//                                                 {job.budget_max != null ? `$${job.budget_max}` : "Not set"}
//                                             </p>
//                                         </div>

//                                         <div className="bg-gray-100 rounded-xl p-3">
//                                             <p className="text-gray-400 text-xs mb-1">Preferred Date</p>
//                                             <p className="font-medium text-gray-800">
//                                                 {formatDate(job.preferred_date)}
//                                             </p>
//                                         </div>

//                                         <div className="bg-gray-100 rounded-xl p-3">
//                                             <p className="text-gray-400 text-xs mb-1">Preferred Time</p>
//                                             <p className="font-medium text-gray-800">
//                                                 {job.preferred_time || "Flexible"}
//                                             </p>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 <div className="mt-6 flex items-center justify-end">
//                                     <button 
//                                         onClick={() => router.push(`/dashboard/provider/p_jobs/${job.id}`)}
//                                         className="px-4 py-2 rounded-xl bg-blue-500 text-white text-sm font-medium active:bg-blue-600 transition active:scale-97">
//                                         View Details
//                                     </button>

//                                     {/* {job.status === 'open' && (
//                                         <button className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium hover:bg-gray-50 transition">
//                                             Send Quote
//                                         </button>
//                                     )} */}
//                                 </div>
//                             </div>
//                         ))}
//                     </div>
//                 )}
//             </div>
//         </main>
//     );
// };

// export default ProviderJobs;



'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { getProviderJobs } from "@/services/provider.service"
import type { JobRequest } from "@/types/job"
import ScrollPage from "@/components/UI/ScrollPage"

const statusColors: Record<string, string> = {
    open: 'bg-green-100 text-green-700',
    quoted: 'bg-blue-100 text-blue-700',
    booked: 'bg-purple-100 text-purple-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
}

const formatDate = (dateString?: string | null) => {
    if (!dateString) return "Flexible"
    const date = new Date(dateString)
    return isNaN(date.getTime()) ? "Flexible" : date.toLocaleDateString()
}

const formatBudget = (min?: number | null, max?: number | null) => {
    if (min != null && max != null) return `$${min} - $${max}`
    if (min != null) return `from $${min}`
    if (max != null) return `up to $${max}`
    return "Budget not set"
}

const ProviderJobs = () => {
    const { token, isLoading } = useAuth()
    const router = useRouter()

    const [jobs, setJobs] = useState<JobRequest[]>([])
    const [count, setCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (isLoading || !token) return

        setLoading(true)
        setError(null)

        // Swap to getAllJobs() here if you want every job instead of only matching ones
        getProviderJobs(token)
            .then(data => {
                setJobs(data.jobs ?? [])
                setCount(data.count ?? data.jobs.length)
            })
            .catch(err => setError(err instanceof Error ? err.message : 'Failed to load jobs.'))
            .finally(() => setLoading(false))
    }, [isLoading, token])

    if (loading) {
        return (
            <main className="flex justify-center items-center min-h-[60vh] text-black">
                <p className="text-lg font-medium">Loading jobs...</p>
            </main>
        )
    }

    if (error) {
        return (
            <main className="flex justify-center items-center min-h-[60vh]">
                <p className="text-red-500">{error}</p>
            </main>
        )
    }

    return (
        <ScrollPage
            title="Available Jobs"
            notice={
                <p className="text-sm text-gray-600">
                    {count} matching job{count !== 1 ? "s" : ""} found
                </p>
            }
        >
            {jobs.length === 0 ? (
                <div className="text-center py-16 font-bold text-xl bg-white rounded-2xl border border-gray-200 shadow-sm">
                    <p>No matching jobs found right now.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
                    {jobs.map(job => (
                        <div
                            key={job.id}
                            className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 p-4 flex flex-col gap-2"
                        >
                            {/* CHIPS */}
                            <div className="flex items-center justify-between gap-2">
                                <span className="bg-gray-400 rounded-full px-2 py-0.5 text-xs text-white truncate">
                                    {job.category_name}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                    {job.has_quoted && (
                                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-600 text-white">
                                            You quoted
                                        </span>
                                    )}
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[job.status] || 'bg-gray-100 text-gray-700'}`}>
                                        {job.status.replace('_', ' ')}
                                    </span>
                                </div>
                            </div>

                            {/* TITLE */}
                            <h2 className="text-base font-semibold text-gray-900 leading-tight line-clamp-1">
                                {job.title}
                            </h2>

                            {/* DETAILS (one line each instead of six boxes) */}
                            <div className="text-sm text-gray-600 space-y-0.5">
                                <p className="truncate">📍 {job.city}{job.district ? `, ${job.district}` : ''}</p>
                                <p className="truncate">💰 {formatBudget(job.budget_min, job.budget_max)}</p>
                                <p className="truncate">
                                    🗓 {formatDate(job.preferred_date)}
                                    <span className="text-gray-400"> · </span>
                                    {job.preferred_time || 'Flexible'}
                                </p>
                            </div>

                            <button
                                onClick={() => router.push(`/dashboard/provider/p_jobs/${job.id}`)}
                                className="mt-1 self-end px-4 py-1.5 rounded-lg bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition active:scale-97">
                                View Details
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </ScrollPage>
    )
}

export default ProviderJobs