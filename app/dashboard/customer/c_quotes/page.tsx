'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { getCustomerJobsWithQuotes } from '@/services/quotes.service'
import type { JobWithQuotes } from '@/services/quotes.service'

const jobStatusColors: Record<string, string> = {
    open:        'bg-green-100 text-green-700',
    quoted:      'bg-blue-100 text-blue-700',
    booked:      'bg-purple-100 text-purple-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed:   'bg-gray-100 text-gray-700',
    cancelled:   'bg-red-100 text-red-700',
}

export default function AllJobQuotes() {
    const { token, isLoading } = useAuth()
    const router = useRouter()

    const [jobs, setJobs] = useState<JobWithQuotes[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (isLoading || !token) return

        getCustomerJobsWithQuotes(token)
            .then(data => setJobs(data.jobs))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false))
    }, [isLoading, token])

    if (loading) return (
        <main className="flex justify-center items-center min-h-[60vh] text-black">
            <p className="text-lg font-medium">Loading quotes...</p>
        </main>
    )

    if (error) return (
        <main className="flex justify-center items-center min-h-[60vh]">
            <p className="text-red-500">{error}</p>
        </main>
    )

    // Derived on render: jobs with quotes waiting for a decision go first.
    // Array.sort is stable, so each group keeps the "latest quote first" order from the backend.
    const sortedJobs = [...jobs].sort(
        (a, b) => Number(b.pending_count > 0) - Number(a.pending_count > 0)
    )
    const waitingTotal = jobs.reduce((sum, j) => sum + j.pending_count, 0)

    return (
        <main className="text-black min-h-screen bg-gray-100 p-4 md:p-6">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Quotes</h1>
                <p className="text-sm text-gray-500 mt-1 mb-6">
                    All your jobs that have received quotes.
                </p>

                {waitingTotal > 0 && (
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6">
                        <p className="font-semibold text-green-800">
                            {waitingTotal} quote{waitingTotal !== 1 ? 's are' : ' is'} waiting for your decision
                        </p>
                    </div>
                )}

                {sortedJobs.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border">
                        <p className="text-gray-500 text-lg mb-4">
                            No quotes yet. Providers will respond to your jobs soon.
                        </p>
                        <Link
                            href="/dashboard/customer/create_job"
                            className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700"
                        >
                            Post a job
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
                                                {job.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            {job.city}{job.district ? `, ${job.district}` : ''}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            Budget:{' '}
                                            {job.budget_min != null || job.budget_max != null
                                                ? `${job.budget_min != null ? '$' + job.budget_min : '—'} to ${job.budget_max != null ? '$' + job.budget_max : '—'}`
                                                : 'Not set'}
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            Latest quote{' '}
                                            {new Date(job.latest_quote_at).toLocaleDateString('en-CA', {
                                                year: 'numeric', month: 'short', day: 'numeric',
                                            })}
                                        </p>
                                    </div>

                                    <div className="flex flex-col items-start md:items-center gap-1 mt-4 md:mt-0">
                                        <p className="text-3xl font-bold text-gray-900">{job.quote_count}</p>
                                        <p className="text-sm text-gray-500">quote{job.quote_count !== 1 ? 's' : ''}</p>
                                        {lowest != null && (
                                            <p className="text-sm text-gray-600">Lowest offer: ${lowest}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-col items-start md:items-end gap-2 mt-4 md:mt-0">
                                        {job.pending_count > 0 && (
                                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                                                {job.pending_count} awaiting your decision
                                            </span>
                                        )}
                                        <button
                                            onClick={() => router.push(`/dashboard/customer/c_quotes/${job.id}`)}
                                            className="px-5 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 active:scale-98 transition"
                                        >
                                            {job.pending_count > 0 ? 'Review quotes' : 'View quotes'}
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