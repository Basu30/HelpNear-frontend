import type { ReactNode } from 'react'

type Props = {
    title: string
    toolbar?: ReactNode   // tabs / filters (stays fixed)
    notice?: ReactNode    // info banner (stays fixed)
    children: ReactNode   // the list (this is the part that scrolls)
}

/**
 * Fixed-height page: title, tabs and banner stay put, only the list scrolls.
 *  - h-[100vh] + overflow-hidden : the page itself never scrolls
 *  - flex-1 + min-h-0            : the list area takes the leftover height and is allowed to shrink
 *  - overflow-y-auto             : the list scrolls inside that area
 */
export default function ScrollPage({ title, toolbar, notice, children }: Props) {
    return (
        <main className="h-[100vh] flex flex-col overflow-hidden text-black md:px-10 md:py-6 p-2">
            <h1 className="shrink-0 md:text-[1.6rem] text-xl font-bold">{title}</h1>

            <div className="flex flex-col flex-1 min-h-0 md:px-4">
                {toolbar && <div className="shrink-0">{toolbar}</div>}
                {notice && <div className="shrink-0 mt-3">{notice}</div>}

                <div className="flex-1 min-h-0 overflow-y-auto mt-3 pr-1 pb-4">
                    {children}
                </div>
            </div>
        </main>
    )
}