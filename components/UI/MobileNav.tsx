'use client'

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import LanguageSwitcher from "@/components/UI/LanguageSwitcher"

export type NavItem = { href: string; label: string; icon: string; exact?: boolean }

// "exact" is for the dashboard root, which would otherwise match every page under it.
// Other links also stay highlighted on their sub-pages (/accepted/123 highlights Accepted).
export const isActivePath = (pathname: string, item: { href: string; exact?: boolean }) =>
    item.exact
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(item.href + '/')

type Props = {
    items: NavItem[]
    onLogout: () => void
}

// Top bar for phones. The desktop sidebar is hidden below md, so without this there is no navigation.
export default function MobileNav({ items, onLogout }: Props) {
    const pathname = usePathname()
    const t = useTranslations('Nav')

    return (
        <header className="md:hidden border-b border-gray-300 bg-white">
            <div className="flex items-center justify-between gap-2 px-3 py-2">
                <Link href="/home" className="flex items-center gap-2">
                    <Image src="/images/helpNear-logo.png" alt="HelpNear" width={36} height={36} className="rounded-full" />
                    <span className="font-bold">HelpNear</span>
                </Link>
                <div className="flex items-center gap-3">
                    <LanguageSwitcher />
                    <button onClick={onLogout} className="text-sm text-blue-600 cursor-pointer">{t('logout')}</button>
                </div>
            </div>
            <ul className="flex gap-1 overflow-x-auto px-2 pb-2">
                {items.map(item => (
                    <li key={item.href} className="shrink-0">
                        <Link
                            href={item.href}
                            className={`block whitespace-nowrap rounded-lg px-3 py-1 text-sm ${
                                isActivePath(pathname, item) ? 'bg-blue-100 text-blue-700 font-bold' : 'text-gray-700'
                            }`}
                        >
                            {item.icon} {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </header>
    )
}