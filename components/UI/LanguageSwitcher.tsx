'use client'

import { useLocale } from "next-intl"
import { useRouter } from "next/navigation"

const OPTIONS = [
    { code: 'en', label: 'EN' },
    { code: 'mn', label: 'МН' },
]

export default function LanguageSwitcher({ className = '' }: { className?: string }) {
    const locale = useLocale()
    const router = useRouter()

    const change = (code: string) => {
        if (code === locale) return
        // Cookie lasts a year. router.refresh() re-renders the server parts in the new language.
        document.cookie = `locale=${code}; path=/; max-age=31536000; samesite=lax`
        router.refresh()
    }

    return (
        <div className={`flex gap-1 bg-white border border-gray-200 rounded-xl p-1 text-sm ${className}`}>
            {OPTIONS.map(o => (
                <button
                    key={o.code}
                    type="button"
                    onClick={() => change(o.code)}
                    aria-pressed={locale === o.code}
                    className={`px-2.5 py-0.5 rounded-lg cursor-pointer ${
                        locale === o.code ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    )
}