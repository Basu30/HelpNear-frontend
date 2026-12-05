export type ProviderProfile = {
    id: string
    user_id: string
    bio: string | null
    experience_years: number
    city: string | null
    district: string | null
    address: string | null
    is_phone_verified: boolean
    is_identity_verified: boolean
    is_verified: boolean
    average_rating: number
    total_reviews: number
    completed_jobs: number
    created_at: Date
    updated_at: Date

    full_name: string
    email: string
    phone: string
    
    is_available?: boolean
    categories?: { id: string; name: string }[]
}

export type CreateProviderProfileDTO = {
    bio?: string
    experience_years?: number
    city?: string
    district?: string 
}