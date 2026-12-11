import type { JobStatus } from "@/constant/mainStatus"

export type JobRequest = {
    id: string
    customer_id: string
    category_id: string
    title: string
    description: string
    budget_min: number | null
    budget_max: number | null
    city: string
    district: string | null
    address: string | null
    preferred_date: string | null
    preferred_time: string | null
    status: JobStatus
    selected_quote_id: string | null
    created_at: string
    updated_at: string
    category_name?: string
    has_quoted?: boolean
    images?: string[] | null
}

export type CreateJobDTO = {
    category_id: string
    title: string
    description: string
    budget_min?: number
    budget_max?: number
    city: string
    district?: string
    address?: string
    preferred_date?: string
    preferred_time?: string
}

export type JobDetail = JobRequest & {
    category_name: string
    customer_name: string
    customer_since: string
    average_rating: number | null
    total_reviews: number | null
    total_completed_bookings: number | null
    total_cancelled_bookings: number | null
    is_phone_verified: boolean | null
    images?: string[] | null
}

export type MyQuote = {
    id: string
    price: number
    estimated_time: string | null
    message: string | null
    status: 'pending' | 'accepted' | 'rejected' | 'withdrawn'
}

export type CustomerJob = JobRequest & {
    category_name: string
    quote_count: number
    pending_count: number
    lowest_price: number | null
    booking_id: string | null
    images?: string[] | null
}