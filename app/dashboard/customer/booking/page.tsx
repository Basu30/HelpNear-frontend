'use client';

import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useAuth } from "@/lib/auth-context";
import { cancelBooking, getCustomerBookings } from "@/services/booking.service";
import Skeleton from "@/components/UI/Skeleton";
import type { Booking } from "@/types/booking";
import JobThumbs from "@/components/UI/JobThumbs";

type Tab = "all" | "confirmed" | "in_progress" | "completed" | "cancelled"

const LOCALES: Record<string, string> = { en: 'en-CA', mn: 'mn-MN' }

// Renamed from "Booking": the component name clashed with the imported Booking type
export default function CustomerBookingsPage() {
    const { isLoading, token } = useAuth();
    const router = useRouter();
    const t = useTranslations('CustomerBookings');
    const tStatus = useTranslations('Status');
    const tCommon = useTranslations('Common');
    const loc = LOCALES[useLocale()] ?? 'en-CA';

    const [bookings, setBookings] = useState<Booking[]>([])

    // UI
    const [loading, setLoading]         = useState(true)
    const [loadError, setLoadError]     = useState<string | null>(null)
    const [actionError, setActionError] = useState<string | null>(null)
    const [reloadKey, setReloadKey]     = useState(0)
    const [busyId, setBusyId]           = useState<string | null>(null)

    useEffect(() => {
        if (isLoading || !token) return

        let cancelled = false
        setLoading(true)
        setLoadError(null)

        getCustomerBookings(token)
            .then(data => { if (!cancelled) setBookings(data.bookings) })
            .catch(err => { if (!cancelled) setLoadError(err instanceof Error ? err.message : t('loadFailed')) })
            .finally(() => { if (!cancelled) setLoading(false) })

        return () => { cancelled = true }
    }, [isLoading, token, reloadKey])

    // DISPLAY AS STATUS
    const [navDisplay, setNavDisplay] = useState<Tab>("all");

    const tabClass = (tab: Tab) =>
        `flex-1 text-center font-bold cursor-pointer py-3  ${
            navDisplay === tab
                ? "italic border-b-3 border-blue-600 text-blue-600 translate-border-full truncate"
                : "text-black"
        }`;

    const countOf = (status: string) => bookings.filter(b => b.status === status).length

    // FILTER AS STATUS
    const filtered = navDisplay === "all"
        ? bookings
        : bookings.filter(b => b.status === navDisplay)

    // STATUS COLOR
    const statusColors: Record<string, string> = {
        in_progress: 'bg-green-100 text-green-700',
        confirmed: 'bg-yellow-100 text-yellow-700',
        completed: 'bg-gray-100 text-gray-700',
        cancelled: 'bg-red-100 text-red-700',
    }

    const handleCancel = async (bookingId: string) => {
        if (!window.confirm(t('cancelConfirm'))) return

        setBusyId(bookingId)
        setActionError(null)
        try {
            await cancelBooking(bookingId, {}, token!)
            setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b))
        } catch (err) {
            setActionError(err instanceof Error ? err.message : t('cancelFailed'))
        } finally {
            setBusyId(null)
        }
    }

    if (loading) return (
        <main className="h-full overflow-auto md:px-24 md:py-4 p-2">
            <Skeleton className="h-8 w-48 mb-4" />
            <Skeleton className="h-12 w-full mb-4" />
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 mb-4" />)}
        </main>
    )
    if (loadError) return (
        <div className="text-center mt-10">
            <p className="text-red-500">{loadError}</p>
            <button onClick={() => setReloadKey(k => k + 1)} className="mt-2 text-sm underline text-blue-600 cursor-pointer">
                {tCommon('tryAgain')}
            </button>
        </div>
    )

    return (
        <main className="h-full overflow-auto text-black md:px-24 md:py-4 p-2">
            <h1 className="md:text-[2rem] font-bold">{t('title')}</h1>

            <div className="md:p-6">
                <nav className="w-full overflow-x-auto">
                    <ul className="flex border-b border-gray-300 min-w-max md:min-w-0">
                        <li onClick={() => setNavDisplay("all")} className={tabClass("all")}>
                            {t('tabAll')}
                            <span className="ml-2 py-0.5 px-2 rounded-full bg-blue-300 text-center">{bookings.length}</span>
                        </li>
                        <li onClick={() => setNavDisplay("confirmed")} className={tabClass("confirmed")}>
                            {t('tabConfirmed')}
                            <span className="ml-2 py-0.5 px-2  rounded-full bg-yellow-300 text-yellow-700 text-center">{countOf("confirmed")}</span>
                        </li>
                        <li onClick={() => setNavDisplay("in_progress")} className={tabClass("in_progress")}>
                            {t('tabInProgress')}
                            <span className="ml-2 py-0.5 px-2 rounded-full bg-green-200 text-green-700 text-center">{countOf("in_progress")}</span>
                        </li>
                        <li onClick={() => setNavDisplay("completed")} className={tabClass("completed")}>
                            {t('tabCompleted')}
                            <span className="ml-2 py-0.5 px-2 rounded-full bg-gray-300 text-gray-700 text-center">{countOf("completed")}</span>
                        </li>
                        <li onClick={() => setNavDisplay("cancelled")} className={tabClass("cancelled")}>
                            {t('tabCancelled')}
                            <span className="ml-2 py-0.5 px-2 rounded-full bg-red-300 text-red-700 text-center">{countOf("cancelled")}</span>
                        </li>
                    </ul>
                </nav>

                <div className="w-full mt-6">
                    <div className="bg-[#d5dbf7] text-[#2d80fa] md:text-lg text-sm items-center flex font-small italic rounded-lg md:px-4 p-1 mb-4 w-max max-w-full">
                        <span className="md:text-[1.5rem] mr-2 ">ⓘ</span> {t('info')}
                    </div>

                    {actionError && <p className="text-red-500 text-sm mb-2">{actionError}</p>}

                    {bookings.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-2xl border">
                            <p className="text-gray-500 text-lg">{t('empty')}</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-2xl border">
                            <p className="text-gray-500">{t('emptyTab')}</p>
                        </div>
                    ) : (
                        <div>
                            {filtered.map((b) => (
                                <div key={b.id}>
                                    <div className="md:flex justify-between items-center justify-center border border-gray-300 rounded-xl md:p-4 p-2 md:gap-4 mt-4 shadow-sm hover:shadow-lg transition-all duration-300">
                                        <div className="flex w-full gap-3">
                                            <Image
                                                src="/images/t.jpg"
                                                alt={t('photoAlt')}
                                                width={50}
                                                height={50}
                                                className="object-cover w-25 h-30 rounded-xl"
                                            />
                                            {/* <JobThumbs images={b.images}/> */}
                                            <div className="flex flex-col justify-evenly text-[1rem]">
                                                <div className="grid grid-rows-2">
                                                    <span className="font-bold md:text-[1.2rem]">{b.title}</span>
                                                    <span className="text-sm text-gray-600">{b.city} {b.district}</span>
                                                </div>
                                                <div className="grid grid-rows-2">
                                                    <span className="italic">
                                                        <strong>{t('provider')}: </strong>
                                                        {b.provider_name}
                                                    </span>
                                                    <span className="italic">
                                                        <strong>{t('bookedOn')}: </strong>
                                                        {new Date(b.created_at).toLocaleDateString(loc, {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Price */}
                                        <div className="flex flex-col w-full items-center font-semibold">
                                            <span className=" md:text-[1.9rem]">${b.price}</span>
                                            <span className="text-gray-400 italic md:text-[1.2rem]">{t('totalPrice')}</span>
                                        </div>

                                        {/* Status + action */}
                                        <div className="flex flex-col md:border-l md:border-gray-300 md:w-1/2 items-center mt-2 md:mt-0">
                                            <span className={`inline-block px-3 py-1 rounded-full font-medium whitespace-nowrap ${statusColors[b.status]}`}>
                                                {tStatus(b.status).toUpperCase()}
                                            </span>

                                            <div className="flex gap-2 mt-2 w-full justify-center">
                                                {b.status === "confirmed" && (
                                                    <button
                                                        onClick={() => handleCancel(b.id)}
                                                        disabled={busyId === b.id}
                                                        className="text-red-500 font-bold border border-gray-200 rounded-md px-3 py-1 shadow-sm hover:bg-gray-200 active:scale-98 disabled:opacity-50 cursor-pointer">
                                                        {busyId === b.id ? t('working') : t('cancel')}
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => router.push(`/dashboard/customer/booking/${b.id}`)}
                                                    className="font-bold border border-gray-200 rounded-md px-3 py-1 shadow-sm bg-blue-400 text-white hover:bg-blue-600 active:scale-98 cursor-pointer">
                                                    {t('view')}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}