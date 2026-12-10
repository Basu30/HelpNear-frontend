
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'

export async function createReport(bookingId: string, reason: string, token: string): Promise<void> {
    const res = await fetch(`${BASE_URL}/reports`, {
        method: 'POST',
        headers: {
            'Content-type' : 'application/json',
            'Authorization' : `Bearer ${token}`
        },
        body: JSON.stringify({ booking_id: bookingId, reason })
    })
    if (!res.ok) {
        const data =  await res.json().catch(() => ({ error: 'Something went wrong' }))
        throw new Error(data.error ?? 'Something went wrong')
    }
}