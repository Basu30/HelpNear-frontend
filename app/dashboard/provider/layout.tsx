'use client'
// Wraps ALL provider pages: the sidebar appears on every page without importing it each time
import SideBar from "./sidebar"
import DashboardShell from "@/components/UI/DashboardShell"

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
    return <DashboardShell sidebar={<SideBar />}>{children}</DashboardShell>
}