// 'use client'

// import Image from "next/image"
// import Link from "next/link"
// import { usePathname, useRouter } from "next/navigation"
// import { useAuth } from "@/lib/auth-context"

// const LINKS = [
//     { href: '/dashboard/admin',            label: 'Overview',  icon: '📊' },
//     { href: '/dashboard/admin/users',      label: 'Users',     icon: '👥' },
//     { href: '/dashboard/admin/providers',  label: 'Providers', icon: '🛠️' },
//     { href: '/dashboard/admin/reports',    label: 'Reports',   icon: '🚩' },
// ]

// const SideBar = () => {
//     const pathname = usePathname()
//     const router = useRouter()
//     const { logout } = useAuth()

//     const handleLogout = () => {
//         if (!window.confirm('Confirm to log out!')) return
//         logout()
//         router.push('/login')
//     }

//     return (
//         <nav className="md:flex hidden min-h-screen justify-between flex-col text-center text-black border-r-1 border-gray-300 rounded-xl xl:w-1/6 w-2/8">
//             <div className="flex justify-center items-center border-b-1 border-gray-300">
//                 <Image src={'/images/helpNear-logo.png'} alt="HelpNear/OIRTUS" width={100} height={100} />
//                 <h1 className="font-bold xl:text-[1.8rem] xl:py-4">HelpNear</h1>
//             </div>

//             <ul className="flex flex-col items-start xl:px-16 xl:text-[1.3rem] gap-1">
//                 <li className="text-xs uppercase tracking-wide text-gray-400 px-2 pb-1">Admin</li>
//                 {LINKS.map(l => {
//                     // Overview is exact match; the others also stay highlighted on sub-pages
//                     const active = l.href === '/dashboard/admin'
//                         ? pathname === l.href
//                         : pathname.startsWith(l.href)

//                     return (
//                         <li key={l.href}
//                             className={`w-full rounded-xl p-2 text-left hover:bg-gray-200 hover:text-blue-700 transition duration-200 ease-in-out ${
//                                 active ? 'bg-blue-100 text-blue-700 font-bold italic' : 'text-black'
//                             }`}>
//                             <Link href={l.href} className="block">{l.icon} {l.label}</Link>
//                         </li>
//                     )
//                 })}
//             </ul>

//             <div className="flex justify-center">
//                 <button onClick={handleLogout}
//                     className="flex rounded-md mb-2 px-4 py-1 font-bolder text-white bg-blue-500 hover:bg-blue-600 active:scale-98">
//                     <Image src={'/images/logOut.png'} alt="Logout" width={20} height={10} className="mx-4 h-auto w-auto" />
//                     Log out
//                 </button>
//             </div>
//         </nav>
//     )
// }

// export default SideBar

'use client'

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"

const LINKS = [
    { href: '/dashboard/admin',            label: 'Overview',  icon: '📊' },
    { href: '/dashboard/admin/users',      label: 'Users',     icon: '👥' },
    { href: '/dashboard/admin/providers',  label: 'Providers', icon: '🛠️' },
    { href: '/dashboard/admin/reports',    label: 'Reports',   icon: '🚩' },
]

const SideBar = () => {
    const pathname = usePathname()
    const router = useRouter()
    const { logout } = useAuth()

    const handleLogout = () => {
        if (!window.confirm('Confirm to log out!')) return
        logout()
        router.push('/login')
    }

    // Overview is exact match; the others also stay highlighted on sub-pages
    const isActive = (href: string) =>
        href === '/dashboard/admin' ? pathname === href : pathname.startsWith(href)

    return (
        <>
        {/* MOBILE: top bar with scrolling links (the desktop sidebar is hidden below md) */}
        <header className="md:hidden border-b border-gray-300 bg-white">
            <div className="flex items-center justify-between px-3 py-2">
                <div className="flex items-center gap-2">
                    <Image src={'/images/helpNear-logo.png'} alt="HelpNear" width={36} height={36} className="rounded-full" />
                    <span className="font-bold">HelpNear</span>
                    <span className="text-xs uppercase tracking-wide text-gray-400">Admin</span>
                </div>
                <button onClick={handleLogout} className="text-sm text-blue-600 cursor-pointer">Log out</button>
            </div>
            <ul className="flex gap-1 overflow-x-auto px-2 pb-2">
                {LINKS.map(l => (
                    <li key={l.href} className="shrink-0">
                        <Link href={l.href} className={`block whitespace-nowrap rounded-lg px-3 py-1 text-sm ${
                            isActive(l.href) ? 'bg-blue-100 text-blue-700 font-bold' : 'text-gray-700'
                        }`}>
                            {l.icon} {l.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </header>

        <nav className="md:flex hidden min-h-screen justify-between flex-col text-center text-black border-r-1 border-gray-300 rounded-xl xl:w-1/6 w-2/8">
            <div className="flex justify-center items-center border-b-1 border-gray-300">
                <Image src={'/images/helpNear-logo.png'} alt="HelpNear/OIRTUS" width={100} height={100} />
                <h1 className="font-bold xl:text-[1.8rem] xl:py-4">HelpNear</h1>
            </div>

            <ul className="flex flex-col items-start xl:px-16 xl:text-[1.3rem] gap-1">
                <li className="text-xs uppercase tracking-wide text-gray-400 px-2 pb-1">Admin</li>
                {LINKS.map(l => {
                    const active = isActive(l.href)

                    return (
                        <li key={l.href}
                            className={`w-full rounded-xl p-2 text-left hover:bg-gray-200 hover:text-blue-700 transition duration-200 ease-in-out ${
                                active ? 'bg-blue-100 text-blue-700 font-bold italic' : 'text-black'
                            }`}>
                            <Link href={l.href} className="block">{l.icon} {l.label}</Link>
                        </li>
                    )
                })}
            </ul>

            <div className="flex justify-center">
                <button onClick={handleLogout}
                    className="flex rounded-md mb-2 px-4 py-1 font-semibold text-white bg-blue-500 hover:bg-blue-600 active:scale-98">
                    <Image src={'/images/logOut.png'} alt="Logout" width={20} height={10} className="mx-4 h-auto w-auto" />
                    Log out
                </button>
            </div>
        </nav>
        </>
    )
}

export default SideBar