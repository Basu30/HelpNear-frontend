'use client'

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import Skeleton from "@/components/UI/Skeleton"
import {
    getAdminProviders, setProviderVerified,
    type AdminProvider, type AdminProvidersPage, type ProviderStatus,
} from "@/services/admin.service"

const cardClass = "bg-white border border-gray-200 rounded-2xl shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

const TABS: { key: ProviderStatus; label: string }[] = [
    { key: 'pending', label: 'Pending' },
    { key: 'verified', label: 'Verified' },
    { key: 'all', label: 'All' },
]

export default function AdminProvidersPage() {
    const { token, isLoading } = useAuth()

    const [status, setStatus] = useState<ProviderStatus>('pending')
    const [page, setPage] = useState(1)
    const [result, setResult] = useState<AdminProvidersPage | null>(null)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [actionError, setActionError] = useState<string | null>(null)
    const [busyId, setBusyId] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        if (isLoading || !token) return
        let cancelled = false

        setLoading(true)
        getAdminProviders(status, page, token)
            .then(res => { if (!cancelled) { setResult(res); setLoadError(null) } })
            .catch(err => { if (!cancelled) setLoadError(err instanceof Error ? err.message : 'Failed to load providers.') })
            .finally(() => { if (!cancelled) setLoading(false) })

        return () => { cancelled = true }
    }, [isLoading, token, status, page, reloadKey])

    const handleVerify = async (p: AdminProvider) => {
        const next = !p.is_verified
        const ok = window.confirm(
            next ? `Verify ${p.full_name}? They will show the verified badge.`
                 : `Remove verification from ${p.full_name}?`
        )
        if (!ok) return

        setBusyId(p.id)
        setActionError(null)
        try {
            await setProviderVerified(p.id, next, token!)
            setResult(prev => {
                if (!prev) return prev
                // On the Pending / Verified tabs the row no longer belongs, so remove it
                const data = status === 'all'
                    ? prev.data.map(x => (x.id === p.id ? { ...x, is_verified: next } : x))
                    : prev.data.filter(x => x.id !== p.id)
                return { ...prev, data, total: status === 'all' ? prev.total : prev.total - 1 }
            })
        } catch (err) {
            setActionError(err instanceof Error ? err.message : 'Could not update the provider.')
        } finally {
            setBusyId(null)
        }
    }

    const changeTab = (s: ProviderStatus) => { setStatus(s); setPage(1) }
    const providers = result?.data ?? []

    return (
        <main className="h-full flex flex-col overflow-hidden bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3">
            <h1 className="text-2xl font-bold">Providers</h1>
            <p className="text-sm text-gray-500 mb-4">Review profiles and verify trusted providers.</p>

            <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 w-fit mb-4">
                {TABS.map(t => (
                    <button
                        key={t.key}
                        onClick={() => changeTab(t.key)}
                        className={`px-4 py-1 rounded-lg text-sm cursor-pointer ${
                            status === t.key ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        {t.label}
                        {status === t.key && result ? ` (${result.total})` : ''}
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
                        {providers.map(p => (
                            <div key={p.id} className="p-4 flex flex-col md:flex-row md:items-start gap-3">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <p className="font-medium">{p.full_name}</p>
                                        {p.is_verified && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">Verified</span>
                                        )}
                                        {!p.is_active && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">Suspended</span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-400">{p.email}</p>

                                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                        {p.bio?.trim() ? p.bio : <span className="text-gray-400">No bio written.</span>}
                                    </p>

                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {p.categories.length === 0
                                            ? <span className="text-xs text-gray-400">No categories selected</span>
                                            : p.categories.map(c => (
                                                <span key={c} className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">{c}</span>
                                            ))}
                                    </div>

                                    <p className="text-xs text-gray-400 mt-2">
                                        {p.years_experience != null ? `${p.years_experience} yrs experience · ` : ''}
                                        {p.completed_bookings} completed jobs
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleVerify(p)}
                                    disabled={busyId === p.id}
                                    className={`text-sm px-4 py-1.5 rounded-lg border cursor-pointer disabled:opacity-50 shrink-0 ${
                                        p.is_verified
                                            ? 'border-gray-300 text-gray-600 hover:bg-gray-50'
                                            : 'border-green-500 bg-green-500 text-white hover:bg-green-600'
                                    }`}
                                >
                                    {busyId === p.id ? '...' : p.is_verified ? 'Remove verification' : 'Verify'}
                                </button>
                            </div>
                        ))}
                        {!loading && providers.length === 0 && (
                            <p className="text-center text-gray-400 py-12">
                                {status === 'pending' ? 'Nobody is waiting for verification.' : 'No providers here.'}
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