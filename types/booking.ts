import type { BookingStatus } from "@/constant/mainStatus"

// Fields every booking response has
type BookingBase = {
    id: string
    status: BookingStatus
    created_at: string
    start_time: string | null
    completed_at: string | null
    cancelled_at: string | null
    cancellation_reason: string | null
}

// One row in the customer's or provider's booking LIST
export type Booking = BookingBase & {
    title: string
    city: string
    district: string | null
    price: number
    estimated_time: string | null

    images?: string[] | null


    // only in the customer's list
    provider_name?: string
    provider_rating?: number | null
    is_verified?: boolean | null
     has_review?: boolean 
 
    // only in the provider's list
    customer_name?: string
    customer_rating?: number | null
}

export type MyReview = {
    id: string
    rating: number
    comment: string | null
    created_at: string
}

// The single-booking page, used by both customer and provider
export type BookingDetail = BookingBase & {
    job_request_id: string
    customer_id: string
    provider_id: string
    accepted_quote_id: string

    title: string
    description: string
    city: string
    district: string | null
    address: string | null
    price: number
    estimated_time: string | null
    message: string | null

    images?: string[] | null
    job_status: string 

    bio: string | null
    provider_name: string
    provider_email: string
    provider_phone: string | null
    provider_city: string | null
    provider_district: string | null
    provider_rating: number | null
    provider_total_reviews: number | null
    completed_jobs: number | null
    experience_years: number | null
    is_verified: boolean | null

    budget_min: number
    budget_max: number
   
    customer_name: string
    customer_email: string
    customer_phone: string | null
    customer_city: string | null
    customer_district: string
    customer_rating: number | null
    customer_total_reviews: number | null
    customer_completed_bookings: number | null
    customer_cancelled_bookings: number | null
}

// This is what gets sent when CANCELLING a booking
export type CancelBookingDTO = {
    cancellation_reason?: string
}

export type GetBookingDetailResponse = {
    booking: BookingDetail
    my_review: MyReview | null
}