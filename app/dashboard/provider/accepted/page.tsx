// // 'use client';

// // import Image from "next/image";
// // import { useState, useEffect } from "react";
// // import { useRouter } from "next/navigation";
// // import { useAuth } from "@/lib/auth-context";
// // import { startBooking, completeBooking } from "@/services/booking.service";
// // import { getProviderBookings } from "@/services/booking.service";
// // import type { Booking } from "@/types/booking";



// // export default function Accepted () {
// //     const { isLoading, token } = useAuth();
// //     const router = useRouter();

// //     const [booking, setbooking] = useState<Booking[]>([])
    
// //     // UI
// //     const [loading, setLoading] = useState(true)
// //     const [error,   setError]   = useState<string | null>(null)

// //     useEffect(() => {
// //         if (isLoading) return

// //         getProviderBookings(token!)
// //         .then(data => setbooking(data.bookings))
// //         .catch((err) => console.error(err.message))
// //         .finally(() => setLoading(false))
// //     },  [isLoading, token])


// //     // DISPLAY AS STATUS
// //     const [navDisplay, setNavDisplay] = useState<"all" | "confirmed" | "in_progress" | "completed" | "cancelled">("all");

// //     const tabClass = (tab: "all" | "confirmed" | "in_progress" | "completed" | "cancelled") =>
// //         `mr-4 text-center font-medium text-gray-600 cursor-pointer py-3  ${
// //             navDisplay === tab
// //                 ? "italic border-b-3 border-blue-600 text-blue-600 translate-border-full truncate"
// //                 : "text-black"
// //         }`;

// //     // FILTER AS STATUS
// //     const filterbooking = navDisplay === "all" 
// //         ? booking
// //         : booking.filter(booking => booking.status === navDisplay.toLowerCase())


// //     // STATUS COLOR
// //     const statusColors: Record<string, string> = {
// //         in_progress: 'bg-green-100 text-green-700',
// //         confirmed: 'bg-yellow-100 text-yellow-700',
// //         completed: 'bg-gray-100 text-gray-700',
// //         cancelled: 'bg-red-100 text-red-700',
// //     }
    
// //     // EXPIRE bookingUOTE
// //     const  getExpiresIn = (createAt: string): string => {
// //         const created = new Date(createAt)
// //         const expires = new Date(created.getTime() +24 * 60 * 60 * 1000) // +24
// //         const now = new Date()
// //         const diffMs = expires.getTime() - now.getTime()

// //         if (diffMs <= 0) return 'Expired'

// //         const hours = Math.floor(diffMs / (1000 * 60 * 60))
// //         const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

// //         return `${hours}h ${minutes}m` 
// //     }


// //     // HANDLE START
// //     const handleStart = async (bookingId: string) => {
        
// //         try {
// //             await startBooking(bookingId, token!)
            
// //             setbooking(prev => prev.map(b => b.id === bookingId ? {...b, status: 'in_progress' } : b ))
// //         } catch (err) {
// //             if (err instanceof Error ) setError(err.message)
// //         }
// //     }

// //     // HANDLE COMPLETED
// //     const handleComplete = async (bookingId: string) => {
        
// //         const confirmed = window.confirm('Mark this booking as complete?')
        
// //         if (!confirmed) return

// //         try {
// //             await completeBooking(bookingId, token!)

// //             setbooking(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'completed' } : b))
// //         } catch (err) {
// //             if (err instanceof Error ) setError(err.message)
// //         }
// //     }

// //     if (loading) return <p className="text-[2rem] text-black text-center">Loading...</p>
// //     if (error)   return <p className="text-red-500">{error}</p>

// //     return (
// //         <main className="min-h-screen text-black md:py-24 md:px-64 p-2">
// //             <h1 className="md:text-[2rem] font-bold">My Bookings</h1>

// //             <div className="md:p-6">
// //                 <nav className="">
// //                     <ul className="flex border-b border-gray-300">
// //                         <li onClick={() => setNavDisplay("all")} className={tabClass("all")}>
// //                             All booking 
// //                             <span className="md:ml-2 md:py-0 md:px-1.5 rounded-full bg-blue-300 text-center">{booking.length}</span>
// //                         </li>
// //                         <li onClick={() => setNavDisplay("confirmed")} className={tabClass("confirmed")}>
// //                             Confirmed
// //                             <span className="ml-2 md:py-0 md:px-1.5 rounded-full bg-yellow-300 text-yellow-700 text-center">{booking.filter(booking => booking.status === "confirmed").length}</span>
// //                         </li>
// //                         <li onClick={() => setNavDisplay("in_progress")} className={tabClass("in_progress")}>
// //                             In progress
// //                             <span className="ml-2 md:py-0 md:px-1.5 rounded-full bg-green-200 text-green-700 text-center">{booking.filter(booking => booking.status === "in_progress").length}</span>
// //                         </li>
// //                         <li onClick={() => setNavDisplay("completed")} className={tabClass("completed")}>
// //                             Completed
// //                             <span className="ml-2 md:py-0 md:px-1.5 rounded-full bg-gray-300 text-gray-700 text-center">{booking.filter(booking => booking.status === "completed").length}</span>
// //                         </li>
// //                         <li onClick={() => setNavDisplay("cancelled")} className={tabClass("cancelled")}>
// //                             Cancelled
// //                             <span className="ml-2 md:py-0 md:px-1.5 rounded-full bg-red-300 text-red-700 text-center">{booking.filter(booking => booking.status === "cancelled").length}</span>
// //                         </li>
// //                     </ul>
// //                 </nav>

// //                 <div className="w-full mt-6">
// //                     <div className="bg-blue-100 border border-blue-200 text-blue-700 md:text-md text-sm items-center flex itali rounded-lg md:px-2 md:px-4 p-1 mb-4 w-full">
// //                         <span className="md:text-[1.2rem] mr-2 ">ⓘ</span> These are all bookings you have accepted.
// //                     </div>

// //                     {booking.length === 0 ? (
// //                         <div className="text-center py-20 bg-white rounded-2xl border">
// //                             <p className="text-gray-500 text-lg">
// //                                 No booking yet —
// //                             </p>
// //                         </div>
// //                     ) : ( 
// //                         <div>
// //                             {filterbooking.map((booking) => (
// //                                 <div key={booking.id}>
// //                                     <div className="md:flex justify-between items-center justify-center border border-gray-300 rounded-xl md:p-4 p-2 md:gap-4 mt-4 shadow-sm hover:shadow-lg transition-all duration-300">
// //                                         <div className="flex w-full gap-3">
// //                                             <Image
// //                                                 src="/images/t.jpg"
// //                                                 alt="Photo"
// //                                                 width={50}
// //                                                 height={50}
// //                                                 className="object-cover w-25 h-30 rounded-xl"
// //                                             />
// //                                             <div className="flex flex-col justify-evenly text-[1rem]">
// //                                                 <div className="grid grid-rows-2">
// //                                                     <span className="font-bold md:text-[1.2rem]">{booking.title}</span>
// //                                                     <span className="text-sm text-gray-600">{booking.city} {booking.district}</span>
// //                                                 </div>
// //                                                 <div className="grid grid-rows-2">
// //                                                     <span className="italic text-">
// //                                                         <strong>Customer: </strong> 
// //                                                         {booking.customer_name}
// //                                                     </span>
// //                                                     <span className="italic">
// //                                                         <strong>Estimated time: </strong> 
// //                                                         ◷ {booking.estimated_time ?? 'Not specified'}
// //                                                     </span>
// //                                                 </div>
                                            
// //                                             </div>
// //                                         </div>

// //                                         {/* TOTAL PRICE */}
// //                                         <div className="flex flex-col w-full items-center font-semibold">
// //                                             <span className=" md:text-[1.9rem]">${booking.price}</span> 
// //                                             <span className="text-gray-400 italic md:text-[1.2rem]">Total price</span>
// //                                         </div>

// //                                         {/* Status + action */}
// //                                         <div className="md:flex flex-col border-l-1 border-gray-300 md:w-1/2 items-center">
// //                                             <span className={`inline-block px-3 py-1 rounded-full font-medium whitespace-nowrap ${statusColors[booking.status]}`}>
// //                                                 {booking.status.toUpperCase()}
// //                                             </span>
// //                                             {booking.status === 'confirmed' && (
// //                                                 <>
// //                                                     <span className="font-medium">Expires in</span>
// //                                                     <span>{getExpiresIn(String(booking.created_at))}</span>
// //                                                 </>
                                                
// //                                             )}
                                            
// //                                             {booking.status === "confirmed" && (
// //                                                 <button 
// //                                                     onClick={() => handleStart(booking.id)}
// //                                                     className="text-red-500 mt-2 font-bold border border-gray-200 rounded-md md:px-3 px-1 py-1 md:w-1/2 shadow-sm hover:bg-gray-200 active:scale-98">
// //                                                     Start Job
// //                                                 </button>
// //                                             )}
// //                                             {booking.status ===  'in_progress'  && (
// //                                                 <button 
// //                                                     onClick={() => handleComplete(booking.id)} 
// //                                                     className=" mt-2 font-bold border border-gray-200 rounded-md md:px-3 px-1 py-1 md:w-1/2 shadow-sm bg-blue-400 text-white hover:bg-blue-600 active:scale-98">
// //                                                     Complete Job
// //                                                 </button>
// //                                             )} 
                                            
// //                                         </div>
// //                                     </div>
// //                                 </div>       
// //                             ))}                 
// //                         </div>
// //                     )}   
// //                 </div>
// //             </div>
// //         </main>
// //     );
// // }


// 'use client'

// import Image from "next/image"
// import { useState, useEffect } from "react"
// import { useRouter } from "next/navigation"
// import { useAuth } from "@/lib/auth-context"
// import { getProviderBookings, startBooking, completeBooking } from "@/services/booking.service"
// import type { Booking } from "@/types/booking"

// type Tab = "all" | "confirmed" | "in_progress" | "completed" | "cancelled"

// export default function Accepted() {
//     const { isLoading, token } = useAuth()
//     const router = useRouter()

//     const [bookings, setBookings] = useState<Booking[]>([])
//     const [navDisplay, setNavDisplay] = useState<Tab>("all")

//     // UI
//     const [loading, setLoading] = useState(true)
//     const [loadError, setLoadError] = useState<string | null>(null)     // initial load failed
//     const [actionError, setActionError] = useState<string | null>(null) // start/complete failed

//     // FETCH BOOKINGS
//     useEffect(() => {
//         if (isLoading || !token) return

//         getProviderBookings(token)
//             .then(data => setBookings(data.bookings))
//             .catch(err => setLoadError(err.message))
//             .finally(() => setLoading(false))
//     }, [isLoading, token])

//     const tabClass = (tab: Tab) =>
//         `mr-4 text-center font-medium text-gray-600 cursor-pointer py-3 ${
//             navDisplay === tab
//                 ? "italic border-b-3 border-blue-600 text-blue-600 translate-border-full truncate"
//                 : "text-black"
//         }`

//     // FILTER BY STATUS
//     const filteredBookings = navDisplay === "all"
//         ? bookings
//         : bookings.filter(b => b.status === navDisplay)

//     // STATUS COLOR
//     const statusColors: Record<string, string> = {
//         in_progress: 'bg-green-100 text-green-700',
//         confirmed: 'bg-yellow-100 text-yellow-700',
//         completed: 'bg-gray-100 text-gray-700',
//         cancelled: 'bg-red-100 text-red-700',
//     }

//     // HANDLE START
//     const handleStart = async (bookingId: string) => {
//         if (!token) return
//         setActionError(null)

//         try {
//             await startBooking(bookingId, token)
//             setBookings(prev => prev.map(b =>
//                 b.id === bookingId ? { ...b, status: 'in_progress' } : b
//             ))
//         } catch (err) {
//             if (err instanceof Error) setActionError(err.message)
//         }
//     }

//     // HANDLE COMPLETE
//     const handleComplete = async (bookingId: string) => {
//         if (!token) return

//         const confirmed = window.confirm('Mark this booking as complete?')
//         if (!confirmed) return

//         setActionError(null)

//         try {
//             await completeBooking(bookingId, token)
//             setBookings(prev => prev.map(b =>
//                 b.id === bookingId ? { ...b, status: 'completed' } : b
//             ))
//         } catch (err) {
//             if (err instanceof Error) setActionError(err.message)
//         }
//     }

//     if (loading) return <p className="text-[2rem] text-black text-center">Loading...</p>
//     if (loadError) return <p className="text-red-500">{loadError}</p>

//     return (
//         <main className="min-h-screen text-black md:py-24 md:px-64 p-2">
//             <h1 className="md:text-[2rem] font-bold">My Bookings</h1>

//             <div className="md:p-6">
//                 <nav>
//                     <ul className="flex border-b border-gray-300">
//                         <li onClick={() => setNavDisplay("all")} className={tabClass("all")}>
//                             All booking
//                             <span className="md:ml-2 md:py-0 md:px-1.5 rounded-full bg-blue-300 text-center">{bookings.length}</span>
//                         </li>
//                         <li onClick={() => setNavDisplay("confirmed")} className={tabClass("confirmed")}>
//                             Confirmed
//                             <span className="ml-2 md:py-0 md:px-1.5 rounded-full bg-yellow-300 text-yellow-700 text-center">{bookings.filter(b => b.status === "confirmed").length}</span>
//                         </li>
//                         <li onClick={() => setNavDisplay("in_progress")} className={tabClass("in_progress")}>
//                             In progress
//                             <span className="ml-2 md:py-0 md:px-1.5 rounded-full bg-green-200 text-green-700 text-center">{bookings.filter(b => b.status === "in_progress").length}</span>
//                         </li>
//                         <li onClick={() => setNavDisplay("completed")} className={tabClass("completed")}>
//                             Completed
//                             <span className="ml-2 md:py-0 md:px-1.5 rounded-full bg-gray-300 text-gray-700 text-center">{bookings.filter(b => b.status === "completed").length}</span>
//                         </li>
//                         <li onClick={() => setNavDisplay("cancelled")} className={tabClass("cancelled")}>
//                             Cancelled
//                             <span className="ml-2 md:py-0 md:px-1.5 rounded-full bg-red-300 text-red-700 text-center">{bookings.filter(b => b.status === "cancelled").length}</span>
//                         </li>
//                     </ul>
//                 </nav>

//                 <div className="w-full mt-6">
//                     <div className="bg-blue-100 border border-blue-200 text-blue-700 md:text-md text-sm items-center flex italic rounded-lg md:px-4 p-1 mb-4 w-full">
//                         <span className="md:text-[1.2rem] mr-2">ⓘ</span> These are all bookings you have accepted.
//                     </div>

//                     {/* ACTION ERROR: a banner, so the list stays on screen */}
//                     {actionError && (
//                         <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2">
//                             <p className="text-sm text-red-600">{actionError}</p>
//                         </div>
//                     )}

//                     {bookings.length === 0 ? (
//                         <div className="text-center py-20 bg-white rounded-2xl border">
//                             <p className="text-gray-500 text-lg">
//                                 No booking yet —
//                             </p>
//                         </div>
//                     ) : (
//                         <div>
//                             {filteredBookings.map((booking) => (
//                                 <div key={booking.id}>
//                                     <div className="md:flex justify-between items-center justify-center border border-gray-300 rounded-xl md:p-4 p-2 md:gap-4 mt-4 shadow-sm hover:shadow-lg transition-all duration-300">
//                                         <div className="flex w-full gap-3">
//                                             <Image
//                                                 src="/images/t.jpg"
//                                                 alt="Photo"
//                                                 width={50}
//                                                 height={50}
//                                                 className="object-cover w-25 h-30 rounded-xl"
//                                             />
//                                             <div className="flex flex-col justify-evenly text-[1rem]">
//                                                 <div className="grid grid-rows-2">
//                                                     <span className="font-bold md:text-[1.2rem]">{booking.title}</span>
//                                                     <span className="text-sm text-gray-600">{booking.city} {booking.district}</span>
//                                                 </div>
//                                                 <div className="grid grid-rows-2">
//                                                     <span className="italic">
//                                                         <strong>Customer: </strong>
//                                                         {booking.customer_name}
//                                                     </span>
//                                                     <span className="italic">
//                                                         <strong>Estimated time: </strong>
//                                                         ◷ {booking.estimated_time ?? 'Not specified'}
//                                                     </span>
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         {/* TOTAL PRICE */}
//                                         <div className="flex flex-col w-full items-center font-semibold">
//                                             <span className="md:text-[1.9rem]">${booking.price}</span>
//                                             <span className="text-gray-400 italic md:text-[1.2rem]">Total price</span>
//                                         </div>

//                                         {/* Status + action */}
//                                         <div className="md:flex flex-col border-l-1 border-gray-300 md:w-1/2 items-center">
//                                             <span className={`inline-block px-3 py-1 rounded-full font-medium whitespace-nowrap ${statusColors[booking.status]}`}>
//                                                 {booking.status.toUpperCase()}
//                                             </span>

//                                             {booking.status === 'confirmed' && (
//                                                 <button
//                                                     onClick={() => handleStart(booking.id)}
//                                                     className="mt-2 font-bold border border-gray-200 rounded-md md:px-3 px-1 py-1 md:w-1/2 shadow-sm hover:bg-gray-200 active:scale-98">
//                                                     Start Job
//                                                 </button>
//                                             )}

//                                             {booking.status === 'in_progress' && (
//                                                 <button
//                                                     onClick={() => handleComplete(booking.id)}
//                                                     className="mt-2 font-bold border border-gray-200 rounded-md md:px-3 px-1 py-1 md:w-1/2 shadow-sm bg-blue-400 text-white hover:bg-blue-600 active:scale-98">
//                                                     Complete Job
//                                                 </button>
//                                             )}

//                                             <button
//                                                 onClick={() => router.push(`/dashboard/provider/accepted/${booking.id}`)}
//                                                 className="mt-2 font-bold border border-gray-200 rounded-md md:px-3 px-1 py-1 md:w-1/2 shadow-sm hover:bg-gray-200 active:scale-98">
//                                                 View
//                                             </button>
//                                         </div>
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>
//             </div>
//         </main>
//     )
// }

'use client'

import Image from "next/image"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { getProviderBookings, startBooking, completeBooking, cancelBooking } from "@/services/booking.service"
import type { Booking } from "@/types/booking"

type Tab = "all" | "confirmed" | "in_progress" | "completed" | "cancelled"

const TABS: { key: Tab; label: string; badge: string }[] = [
    { key: "all",         label: "All bookings", badge: "bg-blue-300" },
    { key: "confirmed",   label: "Confirmed",    badge: "bg-yellow-300 text-yellow-700" },
    { key: "in_progress", label: "In progress",  badge: "bg-green-200 text-green-700" },
    { key: "completed",   label: "Completed",    badge: "bg-gray-300 text-gray-700" },
    { key: "cancelled",   label: "Cancelled",    badge: "bg-red-300 text-red-700" },
]

const statusColors: Record<string, string> = {
    in_progress: 'bg-green-100 text-green-700',
    confirmed: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
}

export default function Accepted() {
    const { isLoading, token } = useAuth()
    const router = useRouter()

    const [bookings, setBookings] = useState<Booking[]>([])
    const [navDisplay, setNavDisplay] = useState<Tab>("all")

    // UI
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)     // initial load failed
    const [actionError, setActionError] = useState<string | null>(null) // start / complete / cancel failed
    const [busyId, setBusyId] = useState<string | null>(null)           // booking with a request in flight

    // FETCH BOOKINGS
    useEffect(() => {
        if (isLoading || !token) return

        getProviderBookings(token)
            .then(data => setBookings(data.bookings))
            .catch(err => setLoadError(err.message))
            .finally(() => setLoading(false))
    }, [isLoading, token])

    const tabClass = (tab: Tab) =>
        `flex-1 text-center font-bold cursor-pointer py-2 text-sm md:text-base ${
            navDisplay === tab
                ? "italic border-b-3 border-blue-600 text-blue-600 translate-border-full truncate"
                : "text-black"
        }`

    // COUNT PER STATUS (computed once per render instead of filtering 5 times in the JSX)
    const countFor = (tab: Tab) =>
        tab === "all" ? bookings.length : bookings.filter(b => b.status === tab).length

    // FILTER BY STATUS
    const filteredBookings = navDisplay === "all"
        ? bookings
        : bookings.filter(b => b.status === navDisplay)

    // ONE HELPER FOR ALL THREE ACTIONS - handles busy state + error banner
    const runAction = async (
        bookingId: string,
        action: () => Promise<unknown>,
        newStatus: Booking['status']
    ) => {
        setActionError(null)
        setBusyId(bookingId)

        try {
            await action()
            setBookings(prev => prev.map(b =>
                b.id === bookingId ? { ...b, status: newStatus } : b
            ))
        } catch (err) {
            if (err instanceof Error) setActionError(err.message)
        } finally {
            setBusyId(null)
        }
    }

    const handleStart = (bookingId: string) => {
        if (!token) return
        runAction(bookingId, () => startBooking(bookingId, token), 'in_progress')
    }

    const handleComplete = (bookingId: string) => {
        if (!token) return
        if (!window.confirm('Mark this booking as complete?')) return
        runAction(bookingId, () => completeBooking(bookingId, token), 'completed')
    }

    const handleCancel = (bookingId: string) => {
        if (!token) return
        if (!window.confirm('Cancel this booking? The customer will be notified and the job will reopen.')) return
        runAction(bookingId, () => cancelBooking(bookingId, {}, token), 'cancelled')
    }

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' })

    if (loading) return <p className="text-[2rem] text-black text-center">Loading...</p>
    if (loadError) return <p className="text-red-500 text-center mt-10">{loadError}</p>

    const btnBase      = "font-semibold rounded-md px-3 py-1 text-sm shadow-sm active:scale-98 disabled:opacity-50 whitespace-nowrap"
    const primaryBtn   = `${btnBase} bg-blue-400 text-white hover:bg-blue-600`
    const secondaryBtn = `${btnBase} border border-gray-200 hover:bg-gray-200`
    const dangerBtn    = `${btnBase} border border-gray-200 text-red-500 hover:bg-red-50`

    return (
        // FIXED-HEIGHT PAGE: header + tabs stay put, only the list scrolls
        <main className="h-[100vh] flex flex-col overflow-hidden text-black md:px-10 md:py-6 p-2">
            <h1 className="shrink-0 md:text-[1.6rem] text-xl font-bold">My Bookings</h1>

            <div className="flex flex-col flex-1 min-h-0 md:px-4">
                <nav className="shrink-0 w-full">
                    <ul className="flex border-b border-gray-300">
                        {TABS.map(t => (
                            <li key={t.key} onClick={() => setNavDisplay(t.key)} className={tabClass(t.key)}>
                                {t.label}
                                <span className={`ml-2 py-0.5 px-2 rounded-full text-center text-sm ${t.badge}`}>
                                    {countFor(t.key)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="shrink-0 mt-3 bg-[#d5dbf7] text-[#2d80fa] text-sm items-center flex font-medium rounded-lg px-3 py-1 w-max max-w-full">
                    <span className="text-lg mr-2">ⓘ</span> These are the jobs customers have accepted from your quotes.
                </div>

                {/* ACTION ERROR: a banner, so the list stays on screen */}
                {actionError && (
                    <div className="shrink-0 mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2">
                        <p className="text-sm text-red-600">{actionError}</p>
                    </div>
                )}

                {/* SCROLL AREA: flex-1 takes the remaining height, min-h-0 lets it shrink, overflow-y-auto scrolls */}
                <div className="flex-1 min-h-0 overflow-y-auto mt-3 pr-1 pb-4">
                    {bookings.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-2xl border">
                            <p className="text-gray-500 text-lg">No bookings yet. Send quotes to get your first job.</p>
                        </div>
                    ) : filteredBookings.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-2xl border">
                            <p className="text-gray-500 text-lg">No {navDisplay.replace('_', ' ')} bookings.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {filteredBookings.map((booking) => {
                                const busy = busyId === booking.id

                                return (
                                    <div
                                        key={booking.id}
                                        className="md:flex items-center gap-4 border border-gray-300 rounded-xl p-3 shadow-sm hover:shadow-lg transition-all duration-300 bg-white"
                                    >
                                        {/* PHOTO + DETAILS */}
                                        <div className="flex flex-1 min-w-0 gap-3 items-center">
                                            <Image
                                                src="/images/t.jpg"
                                                alt="Photo"
                                                width={50}
                                                height={50}
                                                className="object-cover w-14 h-14 rounded-xl shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="font-bold md:text-lg truncate">{booking.title}</p>
                                                <p className="text-xs text-gray-500 truncate">{booking.city} {booking.district}</p>
                                                <p className="text-sm text-gray-700 mt-0.5 truncate">
                                                    <strong>{booking.customer_name}</strong>
                                                    <span className="text-gray-400"> · </span>
                                                    {formatDate(booking.created_at)}
                                                    <span className="text-gray-400"> · </span>
                                                    ◷ {booking.estimated_time ?? 'No estimate'}
                                                </p>
                                            </div>
                                        </div>

                                        {/* PRICE */}
                                        <div className="flex md:flex-col items-center justify-between md:justify-center md:w-28 shrink-0 mt-2 md:mt-0 font-semibold">
                                            <span className="md:text-2xl text-lg">${booking.price}</span>
                                            <span className="text-gray-400 italic text-xs">Agreed price</span>
                                        </div>

                                        {/* STATUS + ACTIONS */}
                                        <div className="flex flex-wrap md:flex-nowrap items-center gap-2 md:border-l md:border-gray-300 md:pl-4 mt-2 md:mt-0 shrink-0">
                                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[booking.status]}`}>
                                                {booking.status.replace('_', ' ').toUpperCase()}
                                            </span>

                                            {booking.status === 'confirmed' && (
                                                <>
                                                    <button onClick={() => handleStart(booking.id)} disabled={busy} className={primaryBtn}>
                                                        {busy ? 'Working...' : 'Start Job'}
                                                    </button>
                                                    <button onClick={() => handleCancel(booking.id)} disabled={busy} className={dangerBtn}>
                                                        Cancel
                                                    </button>
                                                </>
                                            )}

                                            {booking.status === 'in_progress' && (
                                                <button onClick={() => handleComplete(booking.id)} disabled={busy} className={primaryBtn}>
                                                    {busy ? 'Working...' : 'Complete Job'}
                                                </button>
                                            )}

                                            {/* COMPLETED: invite a review until one exists, then just View */}
                                            {booking.status === 'completed' && !booking.has_review ? (
                                                <button
                                                    onClick={() => router.push(`/dashboard/provider/accepted/${booking.id}`)}
                                                    className={primaryBtn}>
                                                    Review customer
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => router.push(`/dashboard/provider/accepted/${booking.id}`)}
                                                    className={secondaryBtn}>
                                                    View
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}