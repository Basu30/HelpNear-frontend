// 'use client'

// import { useEffect, useState } from "react"
// import { useAuth } from "@/lib/auth-context"
// import {
//     getAdminUsers, setUserActive,
//     type AdminUser, type AdminUsersPage, type UserFilters,
// } from "@/services/admin.service"

// const cardClass = "bg-white border border-gray-200 rounded-2xl shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

// type RoleTab = 'all' | 'customer' | 'provider'
// const ROLE_TABS: { key: RoleTab; label: string }[] = [
//     { key: 'all', label: 'All' },
//     { key: 'customer', label: 'Customers' },
//     { key: 'provider', label: 'Providers' },
// ]

// const roleBadge: Record<string, string> = {
//     customer: 'bg-blue-100 text-blue-700',
//     provider: 'bg-purple-100 text-purple-700',
//     admin: 'bg-gray-200 text-gray-700',
// }

// const formatDate = (iso: string) =>
//     new Date(iso).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' })

// export default function AdminUsersPage() {
//     const { token, isLoading } = useAuth()

//     // FILTERS
//     const [search, setSearch] = useState('')
//     const [debouncedSearch, setDebouncedSearch] = useState('')
//     const [role, setRole] = useState<RoleTab>('all')
//     const [status, setStatus] = useState<'' | 'active' | 'suspended'>('')
//     const [page, setPage] = useState(1)

//     // DATA
//     const [result, setResult] = useState<AdminUsersPage | null>(null)
//     const [loading, setLoading] = useState(true)
//     const [loadError, setLoadError] = useState<string | null>(null)
//     const [actionError, setActionError] = useState<string | null>(null)
//     const [busyId, setBusyId] = useState<string | null>(null)

//     // Wait 350ms after the last keystroke before searching, and go back to page 1
//     useEffect(() => {
//         const t = setTimeout(() => {
//             setDebouncedSearch(search.trim())
//             setPage(1)
//         }, 350)
//         return () => clearTimeout(t)
//     }, [search])

//     useEffect(() => {
//         if (isLoading || !token) return

//         // "cancelled" stops an older, slower response from overwriting a newer one
//         let cancelled = false
//         const filters: UserFilters = {
//             q: debouncedSearch || undefined,
//             role: role === 'all' ? undefined : role,
//             status: status || undefined,
//             page,
//         }

//         setLoading(true)
//         getAdminUsers(filters, token)
//             .then(res => { if (!cancelled) { setResult(res); setLoadError(null) } })
//             .catch(err => { if (!cancelled) setLoadError(err instanceof Error ? err.message : 'Failed to load users.') })
//             .finally(() => { if (!cancelled) setLoading(false) })

//         return () => { cancelled = true }
//     }, [isLoading, token, debouncedSearch, role, status, page])

//     const handleToggle = async (user: AdminUser) => {
//         const suspending = user.is_active
//         const ok = window.confirm(
//             suspending
//                 ? `Suspend ${user.full_name}? They will not be able to log in or refresh their session.`
//                 : `Reactivate ${user.full_name}?`
//         )
//         if (!ok) return

//         setBusyId(user.id)
//         setActionError(null)
//         try {
//             const updated = await setUserActive(user.id, !user.is_active, token!)
//             // Update just this row. If a status filter is on, the row may no longer match, so drop it.
//             setResult(prev => {
//                 if (!prev) return prev
//                 const stillMatches = !status || (status === 'active') === updated.is_active
//                 const data = stillMatches
//                     ? prev.data.map(u => (u.id === updated.id ? { ...u, is_active: updated.is_active } : u))
//                     : prev.data.filter(u => u.id !== updated.id)
//                 return { ...prev, data }
//             })
//         } catch (err) {
//             setActionError(err instanceof Error ? err.message : 'Could not update the user.')
//         } finally {
//             setBusyId(null)
//         }
//     }

//     const changeRole = (r: RoleTab) => { setRole(r); setPage(1) }
//     const changeStatus = (s: '' | 'active' | 'suspended') => { setStatus(s); setPage(1) }

//     const users = result?.data ?? []

//     return (
//         <main className="h-[100vh] flex flex-col overflow-hidden bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3">
//             <h1 className="text-2xl font-bold">Users</h1>
//             <p className="text-sm text-gray-500 mb-4">
//                 {result ? `${result.total} ${result.total === 1 ? 'user' : 'users'} found` : 'Search and manage accounts.'}
//             </p>

//             {/* TOOLBAR */}
//             <div className="flex flex-col md:flex-row gap-3 md:items-center mb-4">
//                 <input
//                     value={search}
//                     onChange={e => setSearch(e.target.value)}
//                     placeholder="Search by name or email"
//                     className="flex-1 min-w-0 text-gray-700 border border-gray-300 rounded-xl px-4 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
//                 />
//                 <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1">
//                     {ROLE_TABS.map(t => (
//                         <button
//                             key={t.key}
//                             onClick={() => changeRole(t.key)}
//                             className={`px-3 py-1 rounded-lg text-sm cursor-pointer ${
//                                 role === t.key ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
//                             }`}
//                         >
//                             {t.label}
//                         </button>
//                     ))}
//                 </div>
//                 <select
//                     value={status}
//                     onChange={e => changeStatus(e.target.value as '' | 'active' | 'suspended')}
//                     className="border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
//                 >
//                     <option value="">Any status</option>
//                     <option value="active">Active</option>
//                     <option value="suspended">Suspended</option>
//                 </select>
//             </div>

//             {actionError && <p className="text-sm text-red-500 mb-2">{actionError}</p>}

//             {/* TABLE (scrolls inside the card) */}
//             <div className={`${cardClass} flex-1 min-h-0 flex flex-col overflow-hidden`}>
//                 {loadError ? (
//                     <p className="text-red-500 text-center my-auto">{loadError}</p>
//                 ) : (
//                     <div className={`flex-1 min-h-0 overflow-y-auto ${loading ? 'opacity-60' : ''}`}>
//                         <table className="w-full text-sm">
//                             <thead className="sticky top-0 bg-gray-50 text-left text-xs uppercase text-gray-500">
//                                 <tr>
//                                     <th className="px-4 py-3">User</th>
//                                     <th className="px-4 py-3">Role</th>
//                                     <th className="px-4 py-3 hidden md:table-cell">Joined</th>
//                                     <th className="px-4 py-3">Status</th>
//                                     <th className="px-4 py-3 text-right">Action</th>
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {users.map(u => (
//                                     <tr key={u.id} className="border-t border-gray-100">
//                                         <td className="px-4 py-3">
//                                             <p className="font-medium text-black">{u.full_name}</p>
//                                             <p className="text-xs text-gray-400">{u.email}</p>
//                                         </td>
//                                         <td className="px-4 py-3">
//                                             <span className={`text-xs px-2 py-0.5 rounded-full ${roleBadge[u.role]}`}>{u.role}</span>
//                                         </td>
//                                         <td className="px-4 py-3 hidden md:table-cell text-gray-500">{formatDate(u.created_at)}</td>
//                                         <td className="px-4 py-3">
//                                             <span className={`text-xs px-2 py-0.5 rounded-full ${
//                                                 u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
//                                             }`}>
//                                                 {u.is_active ? 'Active' : 'Suspended'}
//                                             </span>
//                                         </td>
//                                         <td className="px-4 py-3 text-right">
//                                             {u.role === 'admin' ? (
//                                                 <span className="text-xs text-gray-300">—</span>
//                                             ) : (
//                                                 <button
//                                                     onClick={() => handleToggle(u)}
//                                                     disabled={busyId === u.id}
//                                                     className={`text-xs px-3 py-1 rounded-lg border cursor-pointer disabled:opacity-50 ${
//                                                         u.is_active
//                                                             ? 'border-red-300 text-red-600 hover:bg-red-50'
//                                                             : 'border-green-300 text-green-600 hover:bg-green-50'
//                                                     }`}
//                                                 >
//                                                     {busyId === u.id ? '...' : u.is_active ? 'Suspend' : 'Reactivate'}
//                                                 </button>
//                                             )}
//                                         </td>
//                                     </tr>
//                                 ))}
//                                 {!loading && users.length === 0 && (
//                                     <tr>
//                                         <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
//                                             No users match these filters.
//                                         </td>
//                                     </tr>
//                                 )}
//                             </tbody>
//                         </table>
//                     </div>
//                 )}

//                 {/* PAGINATION */}
//                 {result && result.total_pages > 1 && (
//                     <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm">
//                         <button
//                             onClick={() => setPage(p => p - 1)}
//                             disabled={page <= 1 || loading}
//                             className="px-3 py-1 rounded-lg border border-gray-300 disabled:opacity-40 cursor-pointer"
//                         >
//                             Previous
//                         </button>
//                         <span className="text-gray-500">Page {result.page} of {result.total_pages}</span>
//                         <button
//                             onClick={() => setPage(p => p + 1)}
//                             disabled={page >= result.total_pages || loading}
//                             className="px-3 py-1 rounded-lg border border-gray-300 disabled:opacity-40 cursor-pointer"
//                         >
//                             Next
//                         </button>
//                     </div>
//                 )}
//             </div>
//         </main>
//     )
// }

'use client'

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import Skeleton from "@/components/UI/Skeleton"
import {
    getAdminUsers, setUserActive,
    type AdminUser, type AdminUsersPage, type UserFilters,
} from "@/services/admin.service"

const cardClass = "bg-white border border-gray-200 rounded-2xl shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

type RoleTab = 'all' | 'customer' | 'provider'
const ROLE_TABS: { key: RoleTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'customer', label: 'Customers' },
    { key: 'provider', label: 'Providers' },
]

const roleBadge: Record<string, string> = {
    customer: 'bg-blue-100 text-blue-700',
    provider: 'bg-purple-100 text-purple-700',
    admin: 'bg-gray-200 text-gray-700',
}

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' })

export default function AdminUsersPage() {
    const { token, isLoading } = useAuth()

    // FILTERS
    const [search, setSearch] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [role, setRole] = useState<RoleTab>('all')
    const [status, setStatus] = useState<'' | 'active' | 'suspended'>('')
    const [page, setPage] = useState(1)

    // DATA
    const [result, setResult] = useState<AdminUsersPage | null>(null)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [actionError, setActionError] = useState<string | null>(null)
    const [busyId, setBusyId] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)

    // Wait 350ms after the last keystroke before searching, and go back to page 1
    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedSearch(search.trim())
            setPage(1)
        }, 350)
        return () => clearTimeout(t)
    }, [search])

    useEffect(() => {
        if (isLoading || !token) return

        // "cancelled" stops an older, slower response from overwriting a newer one
        let cancelled = false
        const filters: UserFilters = {
            q: debouncedSearch || undefined,
            role: role === 'all' ? undefined : role,
            status: status || undefined,
            page,
        }

        setLoading(true)
        getAdminUsers(filters, token)
            .then(res => { if (!cancelled) { setResult(res); setLoadError(null) } })
            .catch(err => { if (!cancelled) setLoadError(err instanceof Error ? err.message : 'Failed to load users.') })
            .finally(() => { if (!cancelled) setLoading(false) })

        return () => { cancelled = true }
    }, [isLoading, token, debouncedSearch, role, status, page, reloadKey])

    const handleToggle = async (user: AdminUser) => {
        const suspending = user.is_active
        const ok = window.confirm(
            suspending
                ? `Suspend ${user.full_name}? They will not be able to log in or refresh their session.`
                : `Reactivate ${user.full_name}?`
        )
        if (!ok) return

        setBusyId(user.id)
        setActionError(null)
        try {
            const updated = await setUserActive(user.id, !user.is_active, token!)
            // Update just this row. If a status filter is on, the row may no longer match, so drop it.
            setResult(prev => {
                if (!prev) return prev
                const stillMatches = !status || (status === 'active') === updated.is_active
                const data = stillMatches
                    ? prev.data.map(u => (u.id === updated.id ? { ...u, is_active: updated.is_active } : u))
                    : prev.data.filter(u => u.id !== updated.id)
                return { ...prev, data }
            })
        } catch (err) {
            setActionError(err instanceof Error ? err.message : 'Could not update the user.')
        } finally {
            setBusyId(null)
        }
    }

    const changeRole = (r: RoleTab) => { setRole(r); setPage(1) }
    const changeStatus = (s: '' | 'active' | 'suspended') => { setStatus(s); setPage(1) }

    const users = result?.data ?? []

    return (
        <main className="h-full flex flex-col overflow-hidden bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3">
            <h1 className="text-2xl font-bold">Users</h1>
            <p className="text-sm text-gray-500 mb-4">
                {result ? `${result.total} ${result.total === 1 ? 'user' : 'users'} found` : 'Search and manage accounts.'}
            </p>

            {/* TOOLBAR */}
            <div className="flex flex-col md:flex-row gap-3 md:items-center mb-4">
                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search by name or email"
                    className="flex-1 min-w-0 border border-gray-300 rounded-xl px-4 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
                <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1">
                    {ROLE_TABS.map(t => (
                        <button
                            key={t.key}
                            onClick={() => changeRole(t.key)}
                            className={`px-3 py-1 rounded-lg text-sm cursor-pointer ${
                                role === t.key ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
                <select
                    value={status}
                    onChange={e => changeStatus(e.target.value as '' | 'active' | 'suspended')}
                    className="border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                    <option value="">Any status</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                </select>
            </div>

            {actionError && <p className="text-sm text-red-500 mb-2">{actionError}</p>}

            {/* TABLE (scrolls inside the card) */}
            <div className={`${cardClass} flex-1 min-h-0 flex flex-col overflow-hidden`}>
                {loadError ? (
                    <div className="my-auto text-center">
                        <p className="text-red-500">{loadError}</p>
                        <button onClick={() => setReloadKey(k => k + 1)} className="mt-2 text-sm underline text-blue-600 cursor-pointer">
                            Try again
                        </button>
                    </div>
                ) : (
                    <div className={`flex-1 min-h-0 overflow-auto ${loading ? 'opacity-60' : ''}`}>
                        <table className="w-full text-sm">
                            <thead className="sticky top-0 bg-gray-50 text-left text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-4 py-3">User</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3 hidden md:table-cell">Joined</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading && !result && Array.from({ length: 6 }).map((_, i) => (
                                    <tr key={`sk-${i}`} className="border-t border-gray-100">
                                        <td colSpan={5} className="px-4 py-3"><Skeleton className="h-8 w-full" /></td>
                                    </tr>
                                ))}
                                {users.map(u => (
                                    <tr key={u.id} className="border-t border-gray-100">
                                        <td className="px-4 py-3">
                                            <p className="font-medium">{u.full_name}</p>
                                            <p className="text-xs text-gray-400">{u.email}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${roleBadge[u.role]}`}>{u.role}</span>
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell text-gray-500">{formatDate(u.created_at)}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                                                u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                                {u.is_active ? 'Active' : 'Suspended'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {u.role === 'admin' ? (
                                                <span className="text-xs text-gray-300">—</span>
                                            ) : (
                                                <button
                                                    onClick={() => handleToggle(u)}
                                                    disabled={busyId === u.id}
                                                    className={`text-xs px-3 py-1 rounded-lg border cursor-pointer disabled:opacity-50 ${
                                                        u.is_active
                                                            ? 'border-red-300 text-red-600 hover:bg-red-50'
                                                            : 'border-green-300 text-green-600 hover:bg-green-50'
                                                    }`}
                                                >
                                                    {busyId === u.id ? '...' : u.is_active ? 'Suspend' : 'Reactivate'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {!loading && users.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                                            No users match these filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* PAGINATION */}
                {result && result.total_pages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm">
                        <button
                            onClick={() => setPage(p => p - 1)}
                            disabled={page <= 1 || loading}
                            className="px-3 py-1 rounded-lg border border-gray-300 disabled:opacity-40 cursor-pointer"
                        >
                            Previous
                        </button>
                        <span className="text-gray-500">Page {result.page} of {result.total_pages}</span>
                        <button
                            onClick={() => setPage(p => p + 1)}
                            disabled={page >= result.total_pages || loading}
                            className="px-3 py-1 rounded-lg border border-gray-300 disabled:opacity-40 cursor-pointer"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </main>
    )
}