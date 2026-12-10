'use client'

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import Skeleton from "@/components/UI/Skeleton"
import {
    getAdminReports, updateReport, setUserActive,
    type AdminReport, type AdminReportsPage, type ReportStatus, type ReportTab,
} from "@/services/admin.service"

const cardClass = "bg-white border border-gray-200 rounded-2xl shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

const TABS: { key: ReportTab; label: string }[] = [
    { key: 'active', label: 'Open' },
    { key: 'resolved', label: 'Resolved' },
    { key: 'dismissed', label: 'Dismissed' },
]

const statusBadge: Record<ReportStatus, string> = {
    open: 'bg-red-100 text-red-700',
    reviewing: 'bg-yellow-100 text-yellow-700',
    resolved: 'bg-green-100 text-green-700',
    dismissed: 'bg-gray-200 text-gray-600',
}

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' })

export default function AdminReportsPage() {
    const { token, isLoading } = useAuth()

    const [tab, setTab] = useState<ReportTab>('active')
    const [page, setPage] = useState(1)
    const [result, setResult] = useState<AdminReportsPage | null>(null)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [actionError, setActionError] = useState<string | null>(null)
    const [busyId, setBusyId] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)
    const [notes, setNotes] = useState<Record<string, string>>({})

    useEffect(() => {
        if (isLoading || !token) return
        let cancelled = false

        setLoading(true)
        getAdminReports(tab, page, token)
            .then(res => { if (!cancelled) { setResult(res); setLoadError(null) } })
            .catch(err => { if (!cancelled) setLoadError(err instanceof Error ? err.message : 'Failed to load reports.') })
            .finally(() => { if (!cancelled) setLoading(false) })

        return () => { cancelled = true }
    }, [isLoading, token, tab, page, reloadKey])

    // Does a report with this status still belong on the current tab?
    const belongsHere = (s: ReportStatus) =>
        tab === 'active' ? (s === 'open' || s === 'reviewing') : s === tab

    const handleStatus = async (r: AdminReport, status: ReportStatus) => {
        setBusyId(r.id)
        setActionError(null)
        try {
            const updated = await updateReport(r.id, status, notes[r.id], token!)
            setResult(prev => {
                if (!prev) return prev
                const data = belongsHere(updated.status)
                    ? prev.data.map(x => (x.id === r.id ? { ...x, ...updated } : x))
                    : prev.data.filter(x => x.id !== r.id)
                return { ...prev, data, total: belongsHere(updated.status) ? prev.total : prev.total - 1 }
            })
        } catch (err) {
            setActionError(err instanceof Error ? err.message : 'Could not update the report.')
        } finally {
            setBusyId(null)
        }
    }

    const handleSuspend = async (r: AdminReport) => {
        if (!r.target_user_id) return
        if (!window.confirm(`Suspend ${r.target_name}? They will not be able to log in.`)) return

        setBusyId(r.id)
        setActionError(null)
        try {
            await setUserActive(r.target_user_id, false, token!)
            setResult(prev => prev && {
                ...prev,
                // the same person may be reported in several rows
                data: prev.data.map(x => (x.target_user_id === r.target_user_id ? { ...x, target_is_active: false } : x)),
            })
        } catch (err) {
            setActionError(err instanceof Error ? err.message : 'Could not suspend the user.')
        } finally {
            setBusyId(null)
        }
    }

    const changeTab = (t: ReportTab) => { setTab(t); setPage(1) }
    const reports = result?.data ?? []

    return (
        <main className="h-full flex flex-col overflow-hidden bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3">
            <h1 className="text-2xl font-bold">Reports</h1>
            <p className="text-sm text-gray-500 mb-4">Problems reported by customers and providers.</p>

            <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 w-fit mb-4">
                {TABS.map(t => (
                    <button
                        key={t.key}
                        onClick={() => changeTab(t.key)}
                        className={`px-4 py-1 rounded-lg text-sm cursor-pointer ${
                            tab === t.key ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        {t.label}{tab === t.key && result ? ` (${result.total})` : ''}
                    </button>
                ))}
            </div>

            {actionError && <p className="text-sm text-red-500 mb-2">{actionError}</p>}

            <div className={`${cardClass} flex-1 min-h-0 flex flex-col overflow-hidden`}>
                {loadError ? (
                    <div className="my-auto text-center">
                        <p className="text-red-500">{loadError}</p>
                        <button onClick={() => setReloadKey(k => k + 1)} className="mt-2 text-sm underline text-blue-600 cursor-pointer">
                            Try again
                        </button>
                    </div>
                ) : (
                    <div className={`flex-1 min-h-0 overflow-y-auto divide-y divide-gray-100 ${loading ? 'opacity-60' : ''}`}>
                        {loading && !result && Array.from({ length: 4 }).map((_, i) => (
                            <div key={`sk-${i}`} className="p-4"><Skeleton className="h-24 w-full" /></div>
                        ))}
                        {reports.map(r => {
                            const finished = r.status === 'resolved' || r.status === 'dismissed'
                            const busy = busyId === r.id
                            return (
                                <div key={r.id} className="p-4">
                                    <div className="flex items-center gap-2 flex-wrap text-sm">
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusBadge[r.status]}`}>{r.status}</span>
                                        <span className="text-gray-500">{formatDate(r.created_at)}</span>
                                        <span className="text-gray-300">·</span>
                                        <span>
                                            <b>{r.reporter_name}</b> <span className="text-gray-400">({r.reporter_role})</span>
                                            {' reported '}
                                            <b>{r.target_name ?? 'unknown user'}</b>
                                            {r.target_role && <span className="text-gray-400"> ({r.target_role})</span>}
                                        </span>
                                        {r.target_is_active === false && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">Suspended</span>
                                        )}
                                    </div>

                                    <p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">{r.reason}</p>
                                    {r.booking_id && (
                                        <p className="text-xs text-gray-400 mt-1">Booking {r.booking_id.slice(0, 8)}</p>
                                    )}

                                    {finished ? (
                                        <div className="mt-2 flex items-center gap-3 flex-wrap">
                                            {r.admin_note && (
                                                <p className="text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-1.5">
                                                    Note: {r.admin_note}
                                                </p>
                                            )}
                                            <button
                                                onClick={() => handleStatus(r, 'open')}
                                                disabled={busy}
                                                className="text-xs text-gray-500 underline cursor-pointer disabled:opacity-50"
                                            >
                                                Reopen
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="mt-3 flex flex-col md:flex-row gap-2 md:items-center">
                                            <input
                                                value={notes[r.id] ?? ''}
                                                onChange={e => setNotes(n => ({ ...n, [r.id]: e.target.value }))}
                                                placeholder="Admin note (optional)"
                                                className="flex-1 min-w-0 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                                            />
                                            <div className="flex gap-2 flex-wrap">
                                                {r.status === 'open' && (
                                                    <button onClick={() => handleStatus(r, 'reviewing')} disabled={busy}
                                                        className="text-xs px-3 py-1.5 rounded-lg border border-yellow-400 text-yellow-700 hover:bg-yellow-50 cursor-pointer disabled:opacity-50">
                                                        Start review
                                                    </button>
                                                )}
                                                <button onClick={() => handleStatus(r, 'resolved')} disabled={busy}
                                                    className="text-xs px-3 py-1.5 rounded-lg bg-green-500 text-white hover:bg-green-600 cursor-pointer disabled:opacity-50">
                                                    Resolve
                                                </button>
                                                <button onClick={() => handleStatus(r, 'dismissed')} disabled={busy}
                                                    className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 cursor-pointer disabled:opacity-50">
                                                    Dismiss
                                                </button>
                                                {r.target_user_id && r.target_role !== 'admin' && r.target_is_active && (
                                                    <button onClick={() => handleSuspend(r)} disabled={busy}
                                                        className="text-xs px-3 py-1.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-50">
                                                        Suspend user
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                        {!loading && reports.length === 0 && (
                            <p className="text-center text-gray-400 py-12">
                                {tab === 'active' ? 'No open reports. All clear.' : 'Nothing here yet.'}
                            </p>
                        )}
                    </div>
                )}

                {result && result.total_pages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm">
                        <button onClick={() => setPage(p => p - 1)} disabled={page <= 1 || loading}
                            className="px-3 py-1 rounded-lg border border-gray-300 disabled:opacity-40 cursor-pointer">Previous</button>
                        <span className="text-gray-500">Page {result.page} of {result.total_pages}</span>
                        <button onClick={() => setPage(p => p + 1)} disabled={page >= result.total_pages || loading}
                            className="px-3 py-1 rounded-lg border border-gray-300 disabled:opacity-40 cursor-pointer">Next</button>
                    </div>
                )}
            </div>
        </main>
    )
}