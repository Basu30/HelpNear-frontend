'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getJobById } from '@/services/jobs.service'
import type { GetJobDetailResponse } from '@/services/jobs.service'
import { submitQuote } from '@/services/quotes.service'
import JobPhotos from '@/components/UI/JobPhotos'

// Same color maps as the rest of your app
const jobStatusColors: Record<string, string> = {
  open:        'bg-green-100 text-green-700',
  quoted:      'bg-blue-100 text-blue-700',
  booked:      'bg-purple-100 text-purple-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed:   'bg-gray-100 text-gray-700',
  cancelled:   'bg-red-100 text-red-700',
}

const quoteStatusColors: Record<string, string> = {
  pending:   'bg-yellow-100 text-yellow-700',
  accepted:  'bg-green-100 text-green-700',
  rejected:  'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-100 text-gray-700',
}

export default function ProviderJobDetail() {
  const { jobId } = useParams()
  const router = useRouter()
  const { token, isLoading } = useAuth()

  // Page data
  const [data, setData] = useState<GetJobDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Quote form
  const [form, setForm] = useState({ price: '', estimated_time: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (isLoading || !token) return

    getJobById(String(jobId), token)
      .then(setData)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [isLoading, token, jobId])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  if (loading) {
    return (
      <main className="flex justify-center items-center min-h-[60vh] text-black">
        <p className="text-lg font-medium">Loading job...</p>
      </main>
    )
  }

  if (error || !data) {
    return (
      <main className="flex flex-col justify-center items-center min-h-[60vh] gap-4">
        <p className="text-red-500">{error ?? 'Job not found'}</p>
        <button
          onClick={() => router.push('/dashboard/provider/p_jobs')}
          className="px-4 py-2 rounded-xl border border-gray-300 text-black hover:bg-gray-50"
        >
          Back to jobs
        </button>
      </main>
    )
  }

  const { job, quote_count, my_quote } = data

  // Derived during render, not stored in state
  const canQuote = !my_quote && ['open', 'quoted'].includes(job.status)
  const price = Number(form.price)
  const budgetMax = job.budget_max != null ? Number(job.budget_max) : null
  const budgetLabel =
    !price || budgetMax == null ? null
    : price <= budgetMax ? 'Within budget'
    : 'Above budget'

  const handleSubmit = async () => {
    if (!token) return
    if (!(price > 0)) {
      setFormError('Enter a price greater than 0')
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      const res = await submitQuote(
        String(jobId),
        {
          price,
          estimated_time: form.estimated_time || undefined,
          message: form.message || undefined,
        },
        token
      )

      // Update the page in place: the form becomes "Your quote"
      setData({
        ...data,
        quote_count: quote_count + 1,
        my_quote: {
          id: res.quote.id,
          price: res.quote.price,
          estimated_time: res.quote.estimated_time,
          message: res.quote.message,
          status: res.quote.status,
        },
      })
    } catch (err) {
      if (err instanceof Error) setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const rating = job.average_rating != null ? Number(job.average_rating) : null

  return (
    <main className="text-black min-h-screen bg-gray-100 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">

        <button
          onClick={() => router.push('/dashboard/provider/p_jobs')}
          className="mb-4 text-sm font-medium text-gray-600 hover:text-black"
        >
          ← Back to jobs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 items-start">

          {/* ───────── Left: job details ───────── */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block text-xs bg-gray-200 text-gray-700 px-3 py-1 rounded-full">
                  {job.category_name}
                </span>
                <h1 className="text-2xl md:text-3xl font-bold mt-3 text-gray-900">
                  {job.title}
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Posted {new Date(job.created_at).toLocaleDateString('en-CA', {
                    year: 'numeric', month: 'short', day: 'numeric',
                  })}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${jobStatusColors[job.status] ?? 'bg-gray-100 text-gray-700'}`}>
                {job.status}
              </span>
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
              <p className="text-gray-600 leading-7 whitespace-pre-line">
                {job.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">City</p>
                <p className="font-medium text-gray-800">{job.city}</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">District</p>
                <p className="font-medium text-gray-800">{job.district ?? 'Not specified'}</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Min Budget</p>
                <p className="font-medium text-gray-800">
                  {job.budget_min != null ? job.budget_min : 'Not set'}
                </p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Max Budget</p>
                <p className="font-medium text-gray-800">
                  {job.budget_max != null ? job.budget_max : 'Not set'}
                </p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Preferred Date</p>
                <p className="font-medium text-gray-800">
                  {job.preferred_date
                    ? new Date(job.preferred_date).toLocaleDateString('en-CA', {
                        year: 'numeric', month: 'long', day: 'numeric',
                      })
                    : 'Flexible'}
                </p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <p className="text-gray-400 text-xs mb-1">Preferred Time</p>
                <p className="font-medium text-gray-800">{job.preferred_time ?? 'Flexible'}</p>
              </div>
            </div>

             <JobPhotos jobId={job.id}/>
             
          </section>

         

          {/* ───────── Right: customer + quote ───────── */}
          <aside className="space-y-6">

            {/* Customer trust card */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">About the customer</h2>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-xl font-bold text-blue-500">
                  {job.customer_name?.[0] ?? 'C'}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{job.customer_name}</p>
                  <p className="text-xs text-gray-500">
                    Member since {new Date(job.customer_since).getFullYear()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-100 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">Rating</p>
                  <p className="font-medium text-gray-800">
                    {rating != null && rating > 0
                      ? `⭐ ${rating.toFixed(1)} (${job.total_reviews ?? 0})`
                      : 'No ratings yet'}
                  </p>
                </div>
                <div className="bg-gray-100 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">Phone</p>
                  <p className="font-medium text-gray-800">
                    {job.is_phone_verified ? '✓ Verified' : 'Not verified'}
                  </p>
                </div>
                <div className="bg-gray-100 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">Completed</p>
                  <p className="font-medium text-gray-800">{job.total_completed_bookings ?? 0} bookings</p>
                </div>
                <div className="bg-gray-100 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">Cancelled</p>
                  <p className="font-medium text-gray-800">{job.total_cancelled_bookings ?? 0} bookings</p>
                </div>
              </div>

              <p className="text-xs text-gray-400 mt-4">
                Contact details are shared after your quote is accepted.
              </p>
            </div>

            {/* Quote panel */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">
                  {my_quote ? 'Your quote' : 'Send a quote'}
                </h2>
                <span className="text-xs text-gray-500">
                  {quote_count} quote{quote_count !== 1 ? 's' : ''} so far
                </span>
              </div>

              {/* Case 1: already quoted */}
              {my_quote && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-3xl font-bold text-gray-900">{my_quote.price}</p>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${quoteStatusColors[my_quote.status]}`}>
                      {my_quote.status}
                    </span>
                  </div>
                  <div className="bg-gray-100 rounded-xl p-3 text-sm">
                    <p className="text-gray-400 text-xs mb-1">Estimated time</p>
                    <p className="font-medium text-gray-800">{my_quote.estimated_time ?? 'Not specified'}</p>
                  </div>
                  <div className="bg-gray-100 rounded-xl p-3 text-sm">
                    <p className="text-gray-400 text-xs mb-1">Message</p>
                    <p className="text-gray-800">{my_quote.message ?? 'No message'}</p>
                  </div>
                  <button
                    onClick={() => router.push('/dashboard/provider/p_quotes')}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium hover:bg-gray-50"
                  >
                    View in My Quotes
                  </button>
                </div>
              )}

              {/* Case 2: can send a quote */}
              {canQuote && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                    <input
                      name="price"
                      type="number"
                      min="0"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="Your price"
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                    {budgetLabel && (
                      <p className={`text-xs mt-1 font-medium ${
                        budgetLabel === 'Within budget' ? 'text-green-600' : 'text-amber-600'
                      }`}>
                        {budgetLabel}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estimated time</label>
                    <input
                      name="estimated_time"
                      type="text"
                      maxLength={100}
                      value={form.estimated_time}
                      onChange={handleChange}
                      placeholder="e.g. 2-3 hours, same day"
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                    <textarea
                      name="message"
                      rows={4}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Introduce yourself and explain your offer..."
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 outline-none resize-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>

                  {formError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2">
                      <p className="text-sm text-red-600">{formError}</p>
                    </div>
                  )}

                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full px-4 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 active:scale-98 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Sending...' : 'Send Quote'}
                  </button>
                </div>
              )}

              {/* Case 3: job is closed and you never quoted */}
              {!my_quote && !canQuote && (
                <p className="text-sm text-gray-500 text-center py-4">
                  This job is no longer accepting quotes.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}