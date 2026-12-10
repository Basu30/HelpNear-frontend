'use client'

import { useState } from "react"

type Props = {
    value: string
    onChange: (value: string) => void
    placeholder: string
    autoComplete: 'current-password' | 'new-password'
    minLength?: number
}

// Password field with a Show / Hide toggle. Shared by login, register and reset-password.
export default function PasswordInput({ value, onChange, placeholder, autoComplete, minLength }: Props) {
    const [show, setShow] = useState(false)

    return (
        <div className="relative w-full max-w-xs">
            <input
                type={show ? 'text' : 'password'}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                autoComplete={autoComplete}
                minLength={minLength}
                required
                className="rounded bg-gray-300 w-full p-2 pr-14"
            />
            <button
                type="button"
                onClick={() => setShow(s => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-600 hover:text-black cursor-pointer"
            >
                {show ? 'Hide' : 'Show'}
            </button>
        </div>
    )
}