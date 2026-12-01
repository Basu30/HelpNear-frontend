import type { MyReview } from "@/types/booking";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'


type ApiError = { error: string }

async function handleResponse<T>(res: Response): Promise<T> {
    if (!res.ok) {
        const errorData: ApiError = await res.json()
        throw new Error(errorData.error ?? 'Something went wrong')
    }
    return res.json() as Promise<T>
}

export async function createProviderReview(
    bookingId: string,
    data: { rating: number; comment?: string },
    token: string
): Promise<{ review: MyReview }> {
    const res = await fetch(`${BASE_URL}/bookings/${bookingId}/provider-review`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
        credentials: 'include',
    })
    return handleResponse<{ review: MyReview }>(res)
}

export async function createCustomerReview(
    bookingId: string,
    data: { rating: number; comment?: string },
    token: string
) : Promise<{ review: MyReview }> {
    const res = await fetch(`${BASE_URL}/bookings/${bookingId}/customer-review`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
        credentials: 'include',
    })
    return handleResponse<{ review: MyReview }>(res)
}