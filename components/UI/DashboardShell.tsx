// Shared frame for the customer and provider dashboards.
// The frame has a fixed height (h-dvh) and the content area scrolls inside it, so a mobile header
// above the page never adds a second scrollbar.
export default function DashboardShell({ sidebar, children }: { sidebar: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="h-dvh flex flex-col md:flex-row overflow-hidden bg-white text-black">
            {sidebar}
            {/* overflow-y-auto keeps pages that do not scroll themselves usable; pages with h-full scroll internally */}
            <div className="flex-1 min-w-0 min-h-0 overflow-y-auto">{children}</div>
        </div>
    )
}