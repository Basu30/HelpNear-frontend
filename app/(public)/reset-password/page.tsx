'use client'

import { Suspense, useState, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { resetPassword } from "@/services/password.service"
import PasswordInput from "@/components/UI/PasswordInput"

function ResetForm() {
    // The emailed link looks like /reset-password?token=abc123...
    const token = useSearchParams().get('token')

    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [done, setDone] = useState(false)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        if (password !== confirm) {
            setError('Passwords do not match.')
            return
        }
        setLoading(true)
        setError(null)
        try {
            await resetPassword(token!, password)
            setDone(true)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full max-w-md bg-white rounded-4xl shadow-[0px_2px_8px_4px_rgba(0,0,0,0.2)] p-8 flex flex-col gap-5 items-center">
            <h1 className="font-bold text-3xl text-center">Reset password</h1>

            {!token ? (
                <>
                    <p className="text-center text-gray-700">This reset link is missing its token. Please request a new one.</p>
                    <Link href="/forgot-password" className="text-blue-600 hover:underline text-sm">Request a new link</Link>
                </>
            ) : done ? (
                <>
                    <p role="status" className="text-center text-green-600">Your password was updated.</p>
                    <Link
                        href="/login"
                        className="bg-[#0b62c4f5] rounded-md text-white px-10 py-2 hover:bg-blue-500 active:scale-98"
                    >
                        Log in
                    </Link>
                </>
            ) : (
                <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4 items-center">
                    <PasswordInput
                        value={password}
                        onChange={setPassword}
                        placeholder="New password (min 8 characters)"
                        autoComplete="new-password"
                        minLength={8}
                    />
                    <PasswordInput
                        value={confirm}
                        onChange={setConfirm}
                        placeholder="Confirm new password"
                        autoComplete="new-password"
                        minLength={8}
                    />

                    {error && (
                        <p role="alert" className="text-red-500 text-sm text-center">
                            {error}{' '}
                            {error.includes('expired') && (
                                <Link href="/forgot-password" className="underline">Request a new link</Link>
                            )}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-[#0b62c4f5] rounded-md text-white px-10 py-2 hover:bg-blue-500 active:scale-98 disabled:opacity-60 cursor-pointer"
                    >
                        {loading ? 'Saving...' : 'Set new password'}
                    </button>
                </form>
            )}
        </div>
    )
}

// useSearchParams must sit inside <Suspense> or `next build` fails for this page
export default function ResetPasswordPage() {
    return (
        <main className="min-h-screen flex justify-center items-center bg-[#caeaf7f5] border-8 border-white text-black p-3">
            <Suspense fallback={null}>
                <ResetForm />
            </Suspense>
        </main>
    )
}