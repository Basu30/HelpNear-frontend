'use client'

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { forgotPassword } from "@/services/password.service"

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [sent, setSent] = useState(false)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        try {
            await forgotPassword(email.trim())
            setSent(true)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="min-h-screen flex justify-center items-center bg-[#caeaf7f5] border-8 border-white text-black p-3">
            <div className="w-full max-w-md bg-white rounded-4xl shadow-[0px_2px_8px_4px_rgba(0,0,0,0.2)] p-8 flex flex-col gap-5 items-center">
                <h1 className="font-bold text-3xl text-center">Forgot password?</h1>

                {sent ? (
                    <>
                        <p role="status" className="text-center text-gray-700">
                            If an account exists for <b>{email}</b>, we sent a link to reset your password.
                            The link works for 1 hour.
                        </p>
                        <Link href="/login" className="text-blue-600 hover:underline text-sm">Back to log in</Link>
                    </>
                ) : (
                    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4 items-center">
                        <p className="text-center text-sm text-gray-600">
                            Enter the email you registered with and we will send you a reset link.
                        </p>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="Email"
                            aria-label="Email"
                            autoComplete="email"
                            required
                            className="rounded bg-gray-300 w-full max-w-xs p-2"
                        />

                        {error && <p role="alert" className="text-red-500 text-sm text-center">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-[#0b62c4f5] rounded-md text-white px-10 py-2 hover:bg-blue-500 active:scale-98 disabled:opacity-60 cursor-pointer"
                        >
                            {loading ? 'Sending...' : 'Send reset link'}
                        </button>
                        <Link href="/login" className="text-sm text-gray-600 hover:text-blue-600 hover:underline">
                            Back to log in
                        </Link>
                    </form>
                )}
            </div>
        </main>
    )
}