'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getOwnProfile, updateProfile } from '@/services/customer.service'
import { getCustomerReviews } from '@/services/reviews.service'
import type { ReceivedReview } from '@/services/reviews.service'
import type { OwnCustomerProfile } from '@/types/customerProfile'
import { StarDisplay } from '@/components/UI/StarRating'

// Same rule as the backend validator, so the user gets a friendly message
const PHONE_PATTERN = /^\+?[\d\s()-]{6,30}$/

// ── PAYMENT PREVIEW (hard-coded, not real data) ───────────────
// Shaped like what you will store later: brand, last4, expiry, default flag.
// You never store the card number itself, only these display fields plus the
// processor's reference id. Replace this constant with an API call later.
type PaymentMethod = {
    id: string
    brand: string
    last4: string
    expMonth: number
    expYear: number
    isDefault: boolean
}

const SAMPLE_PAYMENT_METHODS: PaymentMethod[] = [
    { id: 'sample-1', brand: 'Visa',       last4: '4242', expMonth: 12, expYear: 2028, isDefault: true  },
    { id: 'sample-2', brand: 'Mastercard', last4: '4444', expMonth: 6,  expYear: 2027, isDefault: false },
]

const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' })

const toForm = (p: OwnCustomerProfile) => ({
    phone: p.phone ?? '',
    city: p.city ?? '',
    district: p.district ?? '',
    default_address: p.default_address ?? '',
})

export default function CustomerProfilePage() {
    const { user, token, isLoading } = useAuth()
    const router = useRouter()

    const [profile, setProfile] = useState<OwnCustomerProfile | null>(null)
    const [reviews, setReviews] = useState<ReceivedReview[]>([])

    const [isEditing, setIsEditing] = useState(false)
    const [form, setForm] = useState({ phone: '', city: '', district: '', default_address: '' })

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [loadError, setLoadError] = useState<string | null>(null)     // initial load failed
    const [actionError, setActionError] = useState<string | null>(null) // save failed
    const [success, setSuccess] = useState<string | null>(null)

    useEffect(() => {
        if (isLoading || !token || !user) return

        Promise.all([
            getOwnProfile(token),
            getCustomerReviews(user.id, token),
        ])
            .then(([p, r]) => {
                setProfile(p.profile)
                setReviews(r.reviews)
                setForm(toForm(p.profile))
            })
            .catch(err => setLoadError(err.message))
            .finally(() => setLoading(false))
    }, [isLoading, token, user?.id])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSave = async () => {
        if (!token) return

        const phone = form.phone.trim()
        if (phone && !PHONE_PATTERN.test(phone)) {
            setActionError('Enter a valid phone number, for example +1 403 555 0100')
            return
        }

        setSaving(true)
        setActionError(null)
        setSuccess(null)

        try {
            // Empty fields become undefined: the backend keeps the old value
            await updateProfile({
                phone: phone || undefined,
                city: form.city.trim() || undefined,
                district: form.district.trim() || undefined,
                default_address: form.default_address.trim() || undefined,
            }, token)

            const updated = await getOwnProfile(token)
            setProfile(updated.profile)
            setForm(toForm(updated.profile))
            setSuccess('Profile updated successfully')
            setIsEditing(false)
        } catch (err) {
            if (err instanceof Error) setActionError(err.message)
        } finally {
            setSaving(false)
        }
    }

    const handleCancelEdit = () => {
        if (profile) setForm(toForm(profile))   // throw away unsaved changes
        setActionError(null)
        setIsEditing(false)
    }

    if (loading) return (
        <main className="flex justify-center items-center min-h-[60vh] text-black">
            <p className="text-lg font-medium">Loading profile...</p>
        </main>
    )

    if (loadError || !profile) return (
        <main className="flex justify-center items-center min-h-[60vh]">
            <p className="text-red-500">{loadError ?? 'Profile not found'}</p>
        </main>
    )

    // Derived on render, not stored in state
    const completed = profile.total_completed_bookings
    const cancelled = profile.total_cancelled_bookings
    const finished = completed + cancelled
    const completionRate = finished > 0 ? `${Math.round((completed / finished) * 100)}%` : '—'
    const rating = Number(profile.average_rating)
    const ratingText = rating > 0 ? rating.toFixed(1) : '—'

    const verification: [string, boolean][] = [
        ['Email', profile.is_email_verified],
        ['Phone', profile.is_phone_verified],
        ['ID', profile.is_identity_verified],
    ]

    const inputClass =
        'w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100'

    return (
        <main className="text-black min-h-screen bg-gray-100 p-4 md:p-6">
            <div className="max-w-6xl mx-auto space-y-6 h-[90vh] overflow-auto none-scrollbar">

                {/* Header */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-3xl font-bold text-blue-500">
                            {profile.full_name[0]}
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{profile.full_name}</h1>
                            <p className="text-sm text-gray-500">
                                Customer • Member since {formatDate(profile.member_since)}
                            </p>
                        </div>
                    </div>

                    {!isEditing && (
                        <button
                            onClick={() => { setIsEditing(true); setSuccess(null) }}
                            className="px-5 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 active:scale-98 transition"
                        >
                            ✏️ Edit profile
                        </button>
                    )}
                </div>

                {success && (
                    <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-2">
                        <p className="text-sm text-green-700">{success}</p>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-start">

                    {/* Left column */}
                    <div className="space-y-6">

                        {/* Account + location */}
                        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                            <h2 className="font-semibold text-gray-900 mb-4">Account &amp; location</h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                <div className="bg-gray-100 rounded-xl p-3">
                                    <p className="text-gray-400 text-xs mb-1">Name</p>
                                    <p className="font-medium text-gray-800">{profile.full_name}</p>
                                </div>
                                <div className="bg-gray-100 rounded-xl p-3">
                                    <p className="text-gray-400 text-xs mb-1">Email</p>
                                    <p className="font-medium text-gray-800 break-all">{profile.email}</p>
                                </div>

                                {!isEditing ? (
                                    <>
                                        <div className="bg-gray-100 rounded-xl p-3">
                                            <p className="text-gray-400 text-xs mb-1">Phone</p>
                                            <p className="font-medium text-gray-800">{profile.phone ?? 'Not set'}</p>
                                        </div>
                                        <div className="bg-gray-100 rounded-xl p-3">
                                            <p className="text-gray-400 text-xs mb-1">City</p>
                                            <p className="font-medium text-gray-800">{profile.city ?? 'Not set'}</p>
                                        </div>
                                        <div className="bg-gray-100 rounded-xl p-3">
                                            <p className="text-gray-400 text-xs mb-1">District</p>
                                            <p className="font-medium text-gray-800">{profile.district ?? 'Not set'}</p>
                                        </div>
                                        <div className="bg-gray-100 rounded-xl p-3">
                                            <p className="text-gray-400 text-xs mb-1">Default address</p>
                                            <p className="font-medium text-gray-800">{profile.default_address ?? 'Not set'}</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Phone</label>
                                            <input name="phone" value={form.phone} onChange={handleChange}
                                                maxLength={30} placeholder="+1 403 555 0100" className={inputClass} />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">City</label>
                                            <input name="city" value={form.city} onChange={handleChange}
                                                maxLength={100} placeholder="City" className={inputClass} />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">District</label>
                                            <input name="district" value={form.district} onChange={handleChange}
                                                maxLength={100} placeholder="District" className={inputClass} />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Default address</label>
                                            <input name="default_address" value={form.default_address} onChange={handleChange}
                                                placeholder="Street address" className={inputClass} />
                                        </div>
                                    </>
                                )}
                            </div>

                            {isEditing && (
                                <div className="mt-4 space-y-3">
                                    <p className="text-xs text-gray-400">
                                        Changing your phone number resets its verified status.
                                    </p>

                                    {actionError && (
                                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2">
                                            <p className="text-sm text-red-600">{actionError}</p>
                                        </div>
                                    )}

                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="px-6 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
                                        >
                                            {saving ? 'Saving...' : 'Save'}
                                        </button>
                                        <button
                                            onClick={handleCancelEdit}
                                            disabled={saving}
                                            className="px-6 py-2 rounded-xl border border-gray-300 hover:bg-gray-50"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}

                            <p className="text-xs text-gray-400 mt-4">
                                Providers only see your phone and address after they are booked for a job.
                            </p>
                        </section>

                        {/* Payment methods: PREVIEW, hard-coded for now */}
                        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-semibold text-gray-900">Payment methods</h2>
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                    Preview
                                </span>
                            </div>

                            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 mb-4">
                                <p className="text-sm text-amber-800">
                                    Payments are not enabled yet. The cards below are sample data, and nothing is saved.
                                    For now, payment is arranged directly with your provider.
                                </p>
                            </div>

                            <div className="space-y-3 opacity-80">
                                {SAMPLE_PAYMENT_METHODS.map((m) => (
                                    <div
                                        key={m.id}
                                        className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-4"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-8 rounded bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600 uppercase">
                                                {m.brand.slice(0, 4)}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-800">
                                                    {m.brand} •••• {m.last4}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Expires {String(m.expMonth).padStart(2, '0')}/{m.expYear}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {m.isDefault && (
                                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                                                    Default
                                                </span>
                                            )}
                                            <button
                                                disabled
                                                title="Coming soon"
                                                className="px-3 py-1 rounded-lg border border-gray-300 text-sm text-gray-400 cursor-not-allowed"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                disabled
                                title="Coming soon"
                                className="mt-4 w-full px-4 py-2 rounded-xl border border-dashed border-gray-300 text-sm text-gray-400 cursor-not-allowed"
                            >
                                + Add payment method (coming soon)
                            </button>
                        </section>

                        {/* Reviews from providers */}
                        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                            <h2 className="font-semibold text-gray-900 mb-4">
                                What providers say ({reviews.length})
                            </h2>

                            {reviews.length === 0 ? (
                                <p className="text-sm text-gray-500 text-center py-6">
                                    No reviews yet. Providers can review you after a completed booking.
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {reviews.map((r) => (
                                        <div key={r.id} className="border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                                            <div className="flex items-center justify-between">
                                                <StarDisplay value={r.rating} />
                                                <span className="text-xs text-gray-400">{formatDate(r.created_at)}</span>
                                            </div>
                                            <p className="text-sm text-gray-700 mt-2">{r.comment ?? 'No comment'}</p>
                                            <p className="text-xs text-gray-500 mt-1">— {r.provider_name}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Right column: trust summary */}
                    <aside className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                        <h2 className="font-semibold text-gray-900 mb-4">Your trust summary</h2>
                        <p className="text-xs text-gray-400 mb-4">This is what providers see before they quote.</p>

                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Rating</p>
                                <p className="font-medium text-gray-800">
                                    {rating > 0 ? `⭐ ${ratingText} (${profile.total_reviews})` : 'No ratings yet'}
                                </p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Completion rate</p>
                                <p className="font-medium text-gray-800">{completionRate}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Completed</p>
                                <p className="font-medium text-gray-800">{completed}</p>
                            </div>
                            <div className="bg-gray-100 rounded-xl p-3">
                                <p className="text-gray-400 text-xs mb-1">Cancelled</p>
                                <p className="font-medium text-gray-800">{cancelled}</p>
                            </div>
                        </div>

                        <h3 className="font-medium text-gray-900 mt-6 mb-3 text-sm">Verification</h3>
                        <div className="space-y-2">
                            {verification.map(([label, ok]) => (
                                <div key={label} className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">{label}</span>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        ok ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                                    }`}>
                                        {ok ? '✓ Verified' : 'Not verified'}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-3">
                            Verification by code or document is not built yet.
                        </p>

                        <button
                            onClick={() => router.push('/dashboard/customer/booking')}
                            className="mt-6 w-full px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium hover:bg-gray-50"
                        >
                            View my bookings
                        </button>
                    </aside>
                </div>
            </div>
        </main>
    )
}