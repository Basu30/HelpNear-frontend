// services/admin.service.ts

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'

export type AdminOverview = {
    users: {
        customers: number
        providers: number
        new_this_week: number
        suspended: number
    }
    jobs_by_status: Record<string, number>
    quotes: {
        total: number
        accepted: number
        conversion_rate: number | null   // null when there are no quotes yet
    }
    open_reports: number
    providers_pending_verification: number
    signups_last_14_days: { day: string; count: number }[]   // day = "YYYY-MM-DD"
    top_categories: { name: string; count: number }[]
    top_districts: { city: string; district: string | null; count: number }[]
}

type ApiError = { error: string }

async function handleResponse<T>(res: Response): Promise<T> {
    if (!res.ok) {
        const errorData: ApiError = await res.json().catch(() => ({ error: 'Something went wrong' }))
        throw new Error(errorData.error ?? 'Something went wrong')
    }
    return res.json() as Promise<T>
}

export async function getAdminOverview(token: string): Promise<AdminOverview> {
    const res = await fetch(`${BASE_URL}/admin/overview`, {
        headers: { 'Authorization': `Bearer ${token}` },
        credentials: 'include',
    })
    return handleResponse<AdminOverview>(res)
}

// ---------- USERS ----------
export type AdminUser = {
    id: string
    full_name: string
    email: string
    role: 'customer' | 'provider' | 'admin'
    is_active: boolean
    created_at: string
}

export type AdminUsersPage = {
    data: AdminUser[]
    page: number
    limit: number
    total: number
    total_pages: number
}

export type UserFilters = {
    q?: string
    role?: 'customer' | 'provider'
    status?: 'active' | 'suspended'
    page?: number
    limit?: number
}

export async function getAdminUsers(filters: UserFilters, token: string): Promise<AdminUsersPage> {
    // URLSearchParams skips nothing by itself, so only add what is set
    const params = new URLSearchParams()
    if (filters.q) params.set('q', filters.q)
    if (filters.role) params.set('role', filters.role)
    if (filters.status) params.set('status', filters.status)
    params.set('page', String(filters.page ?? 1))
    params.set('limit', String(filters.limit ?? 15))

    const res = await fetch(`${BASE_URL}/admin/users?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` },
        credentials: 'include',
    })
    return handleResponse<AdminUsersPage>(res)
}

export async function setUserActive(userId: string, isActive: boolean, token: string): Promise<AdminUser> {
    const res = await fetch(`${BASE_URL}/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        credentials: 'include',
        body: JSON.stringify({ is_active: isActive }),
    })
    return handleResponse<AdminUser>(res)
}

// ---------- PROVIDERS ----------
export type AdminProvider = {
    id: string
    user_id: string
    full_name: string
    email: string
    is_active: boolean
    created_at: string
    bio: string | null
    years_experience: number | null
    is_verified: boolean
    categories: string[]
    completed_bookings: number
}

export type AdminProvidersPage = {
    data: AdminProvider[]
    page: number
    limit: number
    total: number
    total_pages: number
}

export type ProviderStatus = 'pending' | 'verified' | 'all'

export async function getAdminProviders(status: ProviderStatus, page: number, token: string): Promise<AdminProvidersPage> {
    const params = new URLSearchParams({ status, page: String(page), limit: '15' })
    const res = await fetch(`${BASE_URL}/admin/providers?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` },
        credentials: 'include',
    })
    return handleResponse<AdminProvidersPage>(res)
}

export async function setProviderVerified(providerId: string, isVerified: boolean, token: string): Promise<{ id: string; is_verified: boolean }> {
    const res = await fetch(`${BASE_URL}/admin/providers/${providerId}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        credentials: 'include',
        body: JSON.stringify({ is_verified: isVerified }),
    })
    return handleResponse(res)
}

// ---------- REPORTS ----------
export type ReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed'
export type ReportTab = 'active' | 'resolved' | 'dismissed'

export type AdminReport = {
    id: string
    reason: string
    status: ReportStatus
    admin_note: string | null
    created_at: string
    resolved_at: string | null
    booking_id: string | null
    reporter_id: string
    reporter_name: string
    reporter_role: 'customer' | 'provider'
    target_user_id: string | null
    target_name: string | null
    target_role: 'customer' | 'provider' | 'admin' | null
    target_is_active: boolean | null
}

export type AdminReportsPage = {
    data: AdminReport[]
    page: number
    limit: number
    total: number
    total_pages: number
}

export async function getAdminReports(tab: ReportTab, page: number, token: string): Promise<AdminReportsPage> {
    const params = new URLSearchParams({ status: tab, page: String(page), limit: '15' })
    const res = await fetch(`${BASE_URL}/admin/reports?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` },
        credentials: 'include',
    })
    return handleResponse<AdminReportsPage>(res)
}

export async function updateReport(
    reportId: string, status: ReportStatus, adminNote: string | undefined, token: string,
): Promise<{ id: string; status: ReportStatus; admin_note: string | null; resolved_at: string | null }> {
    const res = await fetch(`${BASE_URL}/admin/reports/${reportId}/resolve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        credentials: 'include',
        body: JSON.stringify({ status, admin_note: adminNote }),
    })
    return handleResponse(res)
}