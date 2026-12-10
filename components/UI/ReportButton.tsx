'use client'

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { createReport } from "@/services/report.service"

// Usage on both booking detail pages:  <ReportButton bookingId={booking.id} />
export default function ReportButton({ bookingId }: { bookingId: string }) {
    const { token } = useAuth()
    const [open, setOpen] = useState(false)
    const [reason, setReason] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [sent, setSent] = useState(false)

    const tooShort = reason.trim().length < 10

    const close = () => { setOpen(false); setError(null) }

    const handleSubmit = async () => {
        if (tooShort || !token) return
        setSubmitting(true)
        setError(null)
        try {
            await createReport(bookingId, reason.trim(), token)
            setSent(true)
            setOpen(false)
            setReason('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not send the report.')
        } finally {
            setSubmitting(false)
        }
    }

    if (sent) {
        return <p className="text-sm text-green-600">Report sent. Our team will review it.</p>
    }

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="text-sm text-gray-500 underline hover:text-red-600 cursor-pointer"
            >
                Report a problem
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={close}>
                    <div
                        className="bg-white rounded-2xl p-5 w-full max-w-md shadow-xl"
                        onClick={e => e.stopPropagation()}
                    >
                        <h2 className="text-lg font-bold">Report a problem</h2>
                        <p className="text-sm text-gray-500 mb-3">
                            Tell us what went wrong with this booking. Only our admin team sees this.
                        </p>

                        <textarea
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                            rows={5}
                            maxLength={1000}
                            placeholder="What happened?"
                            className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                        />
                        <p className="text-xs text-gray-400 text-right">{reason.length}/1000</p>

                        {error && <p className="text-sm text-red-500 mt-1">{error}</p>}

                        <div className="flex justify-end gap-2 mt-3">
                            <button onClick={close} className="px-4 py-1.5 text-sm rounded-lg border border-gray-300 cursor-pointer">
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={tooShort || submitting}
                                className="px-4 py-1.5 text-sm rounded-lg bg-red-500 text-white disabled:opacity-40 cursor-pointer"
                            >
                                {submitting ? 'Sending...' : 'Send report'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}