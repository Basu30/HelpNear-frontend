
'use client'

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { loginUser, registerUser } from "@/services/auth.service"
import { useAuth } from "@/lib/auth-context"
import PasswordInput from "@/components/UI/PasswordInput"

type View = '#login' | '#register'

const ROLE_HOME: Record<string, string> = {
    customer: '/dashboard/customer',
    provider: '/dashboard/provider',
    admin: '/dashboard/admin',
}

const inputClass = "rounded bg-gray-300 w-full max-w-xs p-2"
const primaryBtn = "bg-[#0b62c4f5] rounded-md text-white px-10 py-2 hover:bg-blue-500 active:scale-98 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"

const SOCIALS = [
    { src: '/images/google.png', alt: 'Google' },
    { src: '/images/facebook.png', alt: 'Facebook' },
    { src: '/images/linkedin.png', alt: 'LinkedIn' },
]

// Social sign-in is not built yet, so the buttons are honest about it instead of doing nothing
function SocialRow() {
    return (
        <div className="flex justify-center gap-4">
            {SOCIALS.map(s => (
                <button
                    key={s.alt}
                    type="button"
                    disabled
                    title={`${s.alt} sign-in coming soon`}
                    aria-label={`${s.alt} sign-in (coming soon)`}
                    className="border border-gray-300 rounded p-1 opacity-60 cursor-not-allowed"
                >
                    <Image src={s.src} alt="" width={30} height={30} className="w-6 h-6 object-contain" />
                </button>
            ))}
        </div>
    )
}

const Login = () => {
    const { login } = useAuth()
    const router = useRouter()
    const [view, setView] = useState<View>('#login')

    // LOGIN STATE
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    // REGISTER STATE
    const [fullName, setFullName] = useState('')
    const [regEmail, setRegEmail] = useState('')
    const [regPassword, setRegPassword] = useState('')
    const [role, setRole] = useState<'customer' | 'provider'>('customer')

    // UI STATE
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [notice, setNotice] = useState<string | null>(null)

    // Switching panels clears old messages so an error from one form never shows on the other
    const switchTo = (next: View) => {
        setView(next)
        setError(null)
        setNotice(null)
    }

    const handleLogin = async (e: FormEvent) => {
        e.preventDefault()   // stop the browser's default full-page form submit
        setLoading(true)
        setError(null)
        setNotice(null)

        try {
            const result = await loginUser(email.trim(), password)
            login(result.accessToken, result.user)
            router.push(ROLE_HOME[result.user.role] ?? '/home')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not log in. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async (e: FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            await registerUser({
                full_name: fullName.trim(),
                email: regEmail.trim(),
                password: regPassword,
                role,
            })

            // Hand the new email to the login form and tell the user what happened
            setEmail(regEmail.trim())
            setPassword('')
            setFullName('')
            setRegEmail('')
            setRegPassword('')
            setView('#login')
            setNotice('Account created. Log in to continue.')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not register. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="min-h-screen flex justify-center items-center bg-[#caeaf7f5] border-8 border-white text-black p-3">
            <div
                id="login"
                className={`relative w-full max-w-md md:max-w-none md:w-[900px] md:h-[600px] flex ${
                    view === '#login' ? 'justify-start' : 'justify-end'
                } bg-white rounded-4xl shadow-[0px_2px_8px_4px_rgba(0,0,0,0.2)] overflow-hidden`}
            >
                {/* Logo + link to landing page */}
                <Link href="/home" className="absolute left-3 top-3 z-20" aria-label="HelpNear home">
                    <Image
                        src="/images/helpNear-logo.png"
                        alt="HelpNear"
                        width={100}
                        height={100}
                        className="w-16 md:w-24 h-auto rounded-full active:scale-97"
                    />
                </Link>

                {/* LOGIN FORM */}
                <form
                    onSubmit={handleLogin}
                    className={`${view === '#login' ? 'flex' : 'hidden'} w-full md:w-1/2 flex-col gap-6 justify-center items-center px-6 pt-28 pb-10 md:py-10`}
                >
                    <h1 className="text-center font-bold text-3xl md:text-4xl">Log in</h1>

                    <div className="w-full flex flex-col items-center gap-3">
                        <SocialRow />
                        <p className="text-center text-sm">or use your email and password</p>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="Email"
                            aria-label="Email"
                            autoComplete="email"
                            required
                            className={inputClass}
                        />
                        <PasswordInput
                            value={password}
                            onChange={setPassword}
                            placeholder="Password"
                            autoComplete="current-password"
                        />
                    </div>

                    {notice && <p role="status" className="text-green-600 text-sm text-center">{notice}</p>}
                    {error && <p role="alert" className="text-red-500 text-sm text-center">{error}</p>}

                    <Link href="/forgot-password" className="text-sm hover:text-blue-600 hover:underline">
                        Forgot your password?
                    </Link>

                    <button type="submit" disabled={loading} className={primaryBtn}>
                        {loading ? 'Logging in...' : 'Log in'}
                    </button>

                    <p className="md:hidden text-sm">
                        No account yet?{' '}
                        <button type="button" onClick={() => switchTo('#register')} className="text-blue-600 underline cursor-pointer">
                            Register
                        </button>
                    </p>
                </form>

                {/* REGISTER FORM */}
                <form
                    onSubmit={handleRegister}
                    className={`${view === '#register' ? 'flex' : 'hidden'} w-full md:w-1/2 flex-col gap-5 justify-evenly items-center px-6 pt-28 pb-10 md:py-10`}
                >
                    <h1 className="text-center font-bold text-3xl md:text-4xl">Create Account</h1>

                    <div className="w-full flex flex-col items-center gap-3">
                        <SocialRow />
                        <p className="text-center text-sm">or use your email for registration</p>
                        <input
                            type="text"
                            value={fullName}
                            onChange={e => setFullName(e.target.value)}
                            placeholder="Full name"
                            aria-label="Full name"
                            autoComplete="name"
                            minLength={2}
                            required
                            className={inputClass}
                        />
                        <input
                            type="email"
                            value={regEmail}
                            onChange={e => setRegEmail(e.target.value)}
                            placeholder="Email"
                            aria-label="Email"
                            autoComplete="email"
                            required
                            className={inputClass}
                        />
                        <PasswordInput
                            value={regPassword}
                            onChange={setRegPassword}
                            placeholder="Password (min 8 characters)"
                            autoComplete="new-password"
                            minLength={8}
                        />
                        {/* Admin accounts are never self-registered */}
                        <select
                            value={role}
                            onChange={e => setRole(e.target.value as 'customer' | 'provider')}
                            aria-label="I want to"
                            className="border border-gray-300 rounded w-full max-w-xs px-2 py-2"
                        >
                            <option value="customer">I need services (Customer)</option>
                            <option value="provider">I offer services (Provider)</option>
                        </select>
                    </div>

                    {error && <p role="alert" className="text-red-500 text-sm text-center">{error}</p>}

                    <button type="submit" disabled={loading} className={primaryBtn}>
                        {loading ? 'Registering...' : 'Register'}
                    </button>

                    <p className="md:hidden text-sm">
                        Already have an account?{' '}
                        <button type="button" onClick={() => switchTo('#login')} className="text-blue-600 underline cursor-pointer">
                            Log in
                        </button>
                    </p>
                </form>

                {/* SLIDING BLUE PANEL (desktop only; phones use the text links above) */}
                <div
                    className={`absolute hidden md:flex bg-[#0b62c4f5] text-white flex-col left-0 top-0 justify-center items-center text-center px-8 h-full w-1/2 shadow-[-4px_0px_3px_0px_rgba(0,0,0,0.2)] backdrop-blur-xl transition-transform duration-700 ease-in-out ${
                        view === '#login'
                            ? 'translate-x-full rounded-bl-[6rem] rounded-tl-[12rem] rounded-r-4xl'
                            : 'translate-x-0 rounded-br-[6rem] rounded-tr-[12rem] rounded-l-4xl'
                    }`}
                >
                    <div>
                        <h2 className="mb-6 font-bold text-4xl">{view === '#login' ? 'Hello, Friend!' : 'Welcome Back'}</h2>
                        <p className="italic text-lg">
                            {view === '#login'
                                ? 'Register with your personal details to use all of the site features'
                                : 'Enter your personal details to use all of the site features'}
                        </p>
                    </div>
                    <div className="mt-10">
                        <button
                            type="button"
                            onClick={() => switchTo(view === '#login' ? '#register' : '#login')}
                            className="border rounded-md px-10 py-2 font-semibold hover:bg-blue-500 active:scale-98 cursor-pointer"
                        >
                            {view === '#login' ? 'Register' : 'Log in'}
                        </button>
                    </div>
                </div>
            </div>
        </main>
    )
}

export default Login