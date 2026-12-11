'use client'

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import SideBar from "./sidebar" 

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user, isLoading } = useAuth()
    const router = useRouter()

    // The server already blocks non-admins (403). This only keeps them off the screens.
    useEffect(() => {
        if (isLoading) return
        if (!user || user.role !== 'admin') router.replace('/login')
    }, [isLoading, user, router])

    if (isLoading || !user || user.role !== 'admin') {
        return <p className="text-gray-400 text-center mt-20">Checking access...</p>
    }

    return (
        <div className="h-dvh flex flex-col md:flex-row overflow-hidden bg-white text-black">
            <SideBar />
            <div className="flex-1 min-w-0 min-h-0">{children}</div>
        </div>
    )
}