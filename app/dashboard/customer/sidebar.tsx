'use client'
import { useAuth } from "@/lib/auth-context"
import { useRouter, usePathname } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { useTranslations } from "next-intl"
import MobileNav, { isActivePath, type NavItem } from "@/components/UI/MobileNav"
import LanguageSwitcher from "@/components/UI/LanguageSwitcher"

// One list feeds BOTH the desktop sidebar and the mobile bar, so they can never disagree
const LINKS = [
    { href: '/dashboard/customer',            key: 'dashboard', icon: '🏠', exact: true },
    { href: '/dashboard/customer/c_jobs',     key: 'myJobs',    icon: '📋' },
    { href: '/dashboard/customer/c_quotes',   key: 'quotes',    icon: '💬' },
    { href: '/dashboard/customer/booking',    key: 'bookings',  icon: '📅' },
    { href: '/dashboard/customer/c_messages', key: 'messages',  icon: '📩' },
    { href: '/dashboard/customer/c_profile',  key: 'profile',   icon: '👤' },
    { href: '/dashboard/customer/create_job', key: 'createJob', icon: '➕' },
]

const SideBar = () => {
    const pathname = usePathname()
    const t = useTranslations('Nav')
    const { logout } = useAuth()
    const router = useRouter()

    const handleLogout = () => {
        if (!window.confirm(t('logoutConfirm'))) return
        logout()
        router.push('/login')
    }

    const items: NavItem[] = LINKS.map(l => ({ href: l.href, icon: l.icon, exact: l.exact, label: t(l.key) }))

    return (
        <>
            <MobileNav items={items} onLogout={handleLogout} />

            <nav className="md:flex hidden h-full overflow-y-auto flex-col text-center text-black border-r-1 border-gray-300 rounded-xl xl:w-1/6 w-2/8">
                <div className="flex justify-center items-center border-b-1 border-gray-300">
                    <Image
                        src={'/images/helpNear-logo.png'}
                        alt="HelpNear/OIRTUS"
                        width={100}
                        height={100}
                    />
                    <h1 className="font-bold xl:text-[1.8rem] xl:py-4 ">HelpNear</h1>
                </div>

                <ul className="flex flex-col py-6 items-start xl:px-20 xl:text-[1.3rem] ">
                    {items.map(item => (
                        <li
                            key={item.href}
                            className={`rounded-xl p-2 text-center hover:bg-gray-200 hover:text-blue-700 hover:scale-105 transition duration-200 ease-in-out ${
                                isActivePath(pathname, item) ? 'bg-blue-100 text-blue-700 font-bold italic' : 'text-black'
                            }`}
                        >
                            <Link href={item.href}>{item.icon} {item.label}</Link>
                        </li>
                    ))}
                </ul>

                <div className="mx-6 rounded-xl bg-blue-300 md:py-50">{t('announcement')}</div>

                <div className="flex flex-col items-center gap-3 pt-6 pb-2">
                    <LanguageSwitcher />
                    <button onClick={handleLogout} className="flex rounded-md px-4 py-1 font-semibold text-white bg-blue-500 hover:bg-blue-600 active:scale-98">
                        <Image
                            src={'/images/logout.png'}
                            alt=""
                            width={20}
                            height={10}
                            className="mx-4 h-auto w-auto"
                        />
                        {t('logout')}
                    </button>
                </div>
            </nav>
        </>
    )
}

export default SideBar