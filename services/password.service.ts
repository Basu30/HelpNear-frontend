

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'

async function post(path: string, body: unknown): Promise<{ message: string }> {
    const res = await fetch(`${BASE_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error ?? 'Something went wrong')
    return data
}

export const forgotPassword = (email: string) => post('/auth/forgot-password', { email })
export const resetPassword = (token: string, password: string) => post('/auth/reset-password', { token, password })