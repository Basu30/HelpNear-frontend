'use client'

import Image from "next/image"
import type { ProviderProfile } from "@/types/providerProfile"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { ownProfile, updateCategories, updateProfile, updateAvailability } from "@/services/provider.service"
import { Category, getCategories } from "@/services/jobs.service"


// PREVIEW DATA (no backend yet) - badges and work history come in a later phase
const Badges = [
    { id: '1', badgeName: 'Reliable'},
    { id: '2', badgeName: 'Hard Working'},
    { id: '3', badgeName: 'Detail Oriented'},
    { id: '4', badgeName: 'On-time'},
]

const Experience = [
    {id: '1', position: 'Senior Cleaner', company: 'Sparkle Cleaning Services', start: '2021', end: 'present', desc: 'Provide deep cleaning services for homes and offices. Manage client schedules and ensure 100% satisfaction' },
    {id: '2', position: 'Cleaner', company: 'Sparkle Cleaning Services', start: '2010', end: '2021', desc: 'Provide deep cleaning services for homes and offices. Manage client schedules and ensure 100% satisfaction' },
    {id: '3', position: 'Assistant Cleaner', company: 'Sparkle Cleaning Services', start: '2009', end: '2010', desc: 'Provide deep cleaning services for homes and offices. Manage client schedules and ensure 100% satisfaction' },
]

// SHARED CLASSES - change the look of every card / field in one place
const cardClass  = "flex flex-col bg-white border border-gray-200 rounded-2xl p-5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"
const labelClass = "block text-left text-xs font-semibold text-gray-500 mb-1"
const fieldClass = "w-full rounded-xl border border-gray-300 bg-white p-3 text-sm text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"

export default function ProviderProfilePage(){
    const {user, token, isLoading } = useAuth();

    // PROFILE DATA FROM API
    const [profile, setProfile] = useState<ProviderProfile | null>(null)

    // EDIT MODE TOGGLE
    const [isEditing, setIsEditing] = useState(false)

    // FORM DATA - PRE-FILLED WHEN ENTERING EDIT MODE
    const [formData, setFormData] = useState({
        bio: '',
        experience_years: '',
        city: '',
        district: ''
    });

    // CATEGORIES
    const [categories, setCategories] = useState<Category[]>([])
    const [selectCategories, setSelectCategories] = useState<string[]>([])

    // UI
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [togglingAvail, setTogglingAvail] = useState(false)

    useEffect(() => {
        if(isLoading || !token) return

        Promise.all([
            ownProfile(token),
            getCategories(),
        ])
          .then(([ profileData, categoriesData ]) => {
            setProfile(profileData.profile)
            setCategories(categoriesData.categories)

            // PRE-SELECT THE CATEGORIES THE PROVIDER ALREADY SAVED
            setSelectCategories(profileData.profile.categories?.map(c => c.id) ?? [])

            // PRE-FILL FORM CURRENT VALUES
            setFormData({
                bio: profileData.profile.bio ?? '',
                experience_years: String(profileData.profile.experience_years ?? ''),
                city: profileData.profile.city ?? '',
                district: profileData.profile.district ?? '',
            })
          })
          .catch(err => setError( err.message ))
          .finally(() => setLoading(false))
    }, [isLoading, token]);


    // SAVE HANDLER
    const handleSave = async () => {
        setSaving(true)
        setError(null)
        setSuccess(null)

        try {
            await updateProfile({
                ...formData,
                experience_years: formData.experience_years !== ''
                    ? Number(formData.experience_years)
                    : undefined,
            }, token!)

            // ONLY SAVE CATEGORIES IF THE SELECTION ACTUALLY CHANGED
            // (backend deletes all old rows first, so an empty list would wipe them)
            const savedIds = (profile?.categories ?? []).map(c => c.id)
            const categoriesChanged =
                selectCategories.length !== savedIds.length ||
                selectCategories.some(id => !savedIds.includes(id))

            if (selectCategories.length > 0 && categoriesChanged) {
                await updateCategories(selectCategories, token!)
            }

            // REFRESH PROFILE DATA
            const updated = await ownProfile(token!)
            setProfile(updated.profile)
            setSelectCategories(updated.profile.categories?.map(c => c.id) ?? [])

            setSuccess('Profile updated successfully')
            setIsEditing(false)

        } catch (err) {
            if (err instanceof Error ) setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    // START / CANCEL EDITING
    const handleStartEdit = () => {
        setSuccess(null)
        setError(null)
        setIsEditing(true)
    }

    const handleCancel = () => {
        // RESET FORM BACK TO SAVED VALUES
        setFormData({
            bio: profile?.bio ?? '',
            experience_years: String(profile?.experience_years ?? ''),
            city: profile?.city ?? '',
            district: profile?.district ?? '',
        })
        setSelectCategories(profile?.categories?.map(c => c.id) ?? [])
        setError(null)
        setIsEditing(false)
    }

    // AVAILABILITY TOGGLE - saves immediately (no Save button needed)
    const handleToggleAvailability = async () => {
        if (!profile) return
        setTogglingAvail(true)
        setError(null)

        try {
            const res = await updateAvailability(!profile.is_available, token!)
            setProfile({ ...profile, is_available: res.is_available })
        } catch (err) {
            if (err instanceof Error) setError(err.message)
        } finally {
            setTogglingAvail(false)
        }
    }

    const toggleCategory = (id: string) => {
        setSelectCategories(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        )
    }

    // LOADING SKELETON
    if (loading) return (
        <main className="h-[100vh] overflow-auto bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20">
            <div className="animate-pulse flex flex-col gap-4 md:w-9/10 mx-auto p-4">
                <div className="h-10 w-1/2 rounded-2xl bg-gray-200" />
                <div className="h-44 rounded-2xl bg-blue-200" />
                <div className="flex gap-6">
                    <div className="flex-1 flex flex-col gap-4">
                        <div className="h-40 rounded-2xl bg-white" />
                        <div className="h-28 rounded-2xl bg-white" />
                    </div>
                    <div className="hidden md:block w-1/3 h-48 rounded-2xl bg-white" />
                </div>
            </div>
        </main>
    )

    const location = profile?.city && profile?.district
        ? `${profile.city}, ${profile.district}`
        : profile?.city || profile?.district || 'Location not set'

    // NEW PROVIDERS HAVE NO REVIEWS YET - SHOW "New" INSTEAD OF A SCARY 0.00
    const hasReviews = (profile?.total_reviews ?? 0) > 0
    const ratingText = hasReviews ? Number(profile?.average_rating).toFixed(1) : 'New'

    return (
        <main className="h-[100vh] overflow-auto no-scrollbar text-black text-center bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20">
            <div className="flex flex-col justify-between items-center md:p-4 m-2">

                {/* TOP BAR */}
                <div className="flex items-center w-full justify-between">
                    <div className="flex justify-start h-10 p-2 w-1/2 text-black rounded-2xl bg-gray-200 hover:bg-gray-300 transition shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
                        <Image
                            src={'/images/search.png'}
                            alt="Search"
                            width={25}
                            height={10}
                            className="active:scale-97 text-white"
                        />
                        <input
                            title="Search"
                            placeholder="Search..."
                            className="w-full ml-2 bg-transparent border-none outline-none"
                        />
                    </div>

                    <div className="flex md:w-1/2 justify-end items-center">
                        <Image
                            src={'/images/notification.png'}
                            alt="Notifications"
                            width={20}
                            height={20}
                            className="w-8 h-8 p-2 rounded-full mx-4 border-1 bg-white hover:bg-gray-300 transition active:scale-97 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"
                        />
                        <Image
                            src={'/images/Basu3.JPEG'}
                            alt="Profile"
                            loading="eager"
                            width={40}
                            height={40}
                            className="object-cover w-10 h-10 rounded-full hover:opacity-90 transition active:scale-97 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"
                        />
                    </div>
                </div>

                {/* PROFILE HEADER */}
                <div className="flex items-center md:justify-between justify-evenly md:w-9/10 w-full text-white rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 my-4 py-4 shadow-[0px_0px_10px_0px_rgba(0,0,0,0.2)]">
                    <div className="md:grid grid-cols-[auto_1fr] gap-6 items-center">
                        <Image
                            src={'/images/Basu3.JPEG'}
                            alt="Profile"
                            loading="eager"
                            width={50}
                            height={50}
                            className="object-cover md:flex hidden w-35 h-35 border-white border-4 rounded-full ml-10"
                        />

                        <div className="text-left space-y-2 px-2">
                            <h1 className="md:text-[1.5rem] text-lg font-bold">{user?.full_name}</h1>
                            <p className="text-sm opacity-90">{profile?.categories?.[0]?.name ?? 'Service provider'}</p>
                            <p className="text-xs opacity-90">📍 {location}</p>
                            <div className="flex flex-wrap gap-2">
                                <div className="flex bg-white/20 rounded-xl px-2 py-0.5 text-xs gap-1 items-center">
                                    <Image
                                        src={'/images/star.png'}
                                        alt="Rating"
                                        width={20}
                                        height={20}
                                        className="w-4 h-auto"
                                    />
                                    {hasReviews ? `${ratingText} (${profile?.total_reviews} reviews)` : 'New provider'}
                                </div>
                                <span className="flex items-center bg-white/20 rounded-xl px-2 py-0.5 text-xs gap-1">
                                    <Image
                                        src={'/images/protect.png'}
                                        alt="Verification"
                                        width={50}
                                        height={50}
                                        className="w-4 h-auto"
                                    />
                                    {profile?.is_verified === true ? 'Verified' : 'Unverified'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {!isEditing && (
                        <button
                            onClick={handleStartEdit}
                            className="bg-white text-blue-600 font-semibold md:text-[1rem] text-sm rounded-xl md:py-2 md:px-6 py-1 px-3 md:mr-10 hover:bg-blue-50 active:scale-98 transition cursor-pointer shadow-[0px_0px_10px_0px_rgba(0,0,0,0.2)]"
                        >
                            ✏️ Edit profile
                        </button>
                    )}
                </div>

                {/* MESSAGES */}
                {success && (
                    <p className="md:w-9/10 w-full mb-3 rounded-xl border border-green-200 bg-green-50 text-green-700 text-sm py-2 px-4 text-left">
                        ✓ {success}
                    </p>
                )}
                {error && (
                    <p className="md:w-9/10 w-full mb-3 rounded-xl border border-red-200 bg-red-50 text-red-600 text-sm py-2 px-4 text-left">
                        {error}
                    </p>
                )}

                <div className="md:flex flex-row justify-center md:w-9/10 w-full gap-6">
                    <div className="flex flex-col flex-1 gap-4">

                        {/* ABOUT */}
                        <div className={cardClass}>
                            <h1 className="font-bold w-full text-left mb-3">About me</h1>

                            {!isEditing ? (
                                <p className="text-left text-gray-700 leading-relaxed">
                                    {profile?.bio || <span className="text-gray-400">No bio yet. Click Edit profile to introduce yourself.</span>}
                                </p>
                            ) : (
                                <div className="w-full flex flex-col gap-4">
                                    <div>
                                        <label htmlFor="bio" className={labelClass}>Bio</label>
                                        <textarea
                                            id="bio"
                                            name="bio"
                                            value={formData.bio}
                                            onChange={(e) => setFormData({...formData, bio: e.target.value})}
                                            placeholder="Tell customers about yourself..."
                                            rows={4}
                                            className={fieldClass}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div>
                                            <label htmlFor="city" className={labelClass}>City</label>
                                            <input
                                                id="city"
                                                name="city"
                                                value={formData.city}
                                                onChange={(e) => setFormData({...formData, city: e.target.value})}
                                                placeholder="City"
                                                className={fieldClass}
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="district" className={labelClass}>District</label>
                                            <input
                                                id="district"
                                                name="district"
                                                value={formData.district}
                                                onChange={(e) => setFormData({...formData, district: e.target.value})}
                                                placeholder="District"
                                                className={fieldClass}
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="experience_years" className={labelClass}>Years of experience</label>
                                            <input
                                                id="experience_years"
                                                name="experience_years"
                                                type="number"
                                                min={0}
                                                value={formData.experience_years}
                                                onChange={(e) => setFormData({...formData, experience_years: e.target.value})}
                                                placeholder="0"
                                                className={fieldClass}
                                            />
                                        </div>
                                    </div>

                                    {/* CATEGORY SELECTOR */}
                                    <div>
                                        <label className={labelClass}>Services you offer (pick at least one)</label>
                                        <div className="flex flex-wrap gap-2">
                                            {categories.map(cat => {
                                                const selected = selectCategories.includes(cat.id)
                                                return (
                                                    <button
                                                        key={cat.id}
                                                        type="button"
                                                        aria-pressed={selected}
                                                        onClick={() => toggleCategory(cat.id)}
                                                        className={`px-4 py-2 rounded-full border text-sm transition active:scale-97 ${
                                                            selected
                                                                ? 'bg-blue-500 text-white border-blue-500 shadow-sm'
                                                                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                                                        }`}
                                                    >
                                                        {selected && '✓ '}{cat.name}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    {/* SAVE + CANCEL */}
                                    <div className="flex gap-3 justify-end pt-1">
                                        <button
                                            onClick={handleCancel}
                                            disabled={saving}
                                            className="px-6 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="px-6 py-2 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 active:scale-98 transition disabled:opacity-50"
                                        >
                                            {saving ? 'Saving...' : 'Save changes'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-wrap gap-2 mt-4 w-full">
                                {Badges.map((b) => (
                                    <span key={b.id} className="text-sm px-4 py-0.5 bg-gray-200 rounded-xl">{b.badgeName}</span>
                                ))}
                            </div>
                        </div>

                        {/* SKILLS */}
                        <div className={cardClass}>
                            <h1 className="font-bold w-full text-left mb-3">Skills</h1>
                            <div className="flex flex-wrap gap-2 w-full">
                                {profile?.categories && profile.categories.length > 0 ? (
                                    profile.categories.map(c => (
                                        <span key={c.id} className="bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-3 py-1 text-sm">
                                            {c.name}
                                        </span>
                                    ))
                                ) : (
                                    <p className="text-left text-gray-400 text-sm">No services added yet</p>
                                )}
                            </div>
                        </div>

                        {/* WORK EXPERIENCE (preview) */}
                        <div className={cardClass}>
                            <h1 className="font-bold w-full text-left mb-4">
                                Work Experience <span className="ml-1 text-[10px] font-normal text-gray-400">(preview)</span>
                            </h1>
                            <div className="flex flex-col gap-4 justify-start w-full">
                                {Experience.map((e) => (
                                    <div key={e.id} className="flex gap-4 border-b border-gray-200 pb-3 last:border-b-0 last:pb-0">
                                        <div className="bg-blue-100 rounded-xl h-max p-2">
                                            <Image
                                                src={'/images/experience.png'}
                                                alt="Experience"
                                                width={50}
                                                height={50}
                                                className="w-8 h-auto"
                                            />
                                        </div>

                                        <p className="flex flex-col text-left text-gray-500 text-sm gap-0.5">
                                            <span className="text-black font-bold text-[1.05rem]">{e.position}</span>
                                            <span>{e.company}</span>
                                            <span className="text-xs">{e.start} - {e.end}</span>
                                            <span className="mt-1">{e.desc}</span>
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* SIDEBAR */}
                    <div className="flex flex-col md:w-1/3 gap-4 mt-4 md:mt-0">
                        <div className={`${cardClass} items-center gap-3`}>
                            <h1 className="font-bold">Profile Stats</h1>
                            <div className="grid grid-cols-3 gap-2 items-start w-full">
                                <span className="flex flex-col items-center text-xs gap-2">
                                    <span className="flex justify-center items-center bg-green-100 rounded-full w-10 h-10 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
                                        <Image
                                            src={'/images/comp.png'}
                                            alt="Jobs completed"
                                            width={50}
                                            height={50}
                                            className="w-1/2 h-auto"
                                        />
                                    </span>
                                    <span className="font-bold text-xl">{profile?.completed_jobs ?? 0}</span>
                                    Jobs Completed
                                </span>

                                <span className="flex flex-col items-center text-xs gap-2">
                                    <span className="flex justify-center items-center bg-yellow-100 rounded-full w-10 h-10 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
                                        <Image
                                            src={'/images/star.png'}
                                            alt="Rating"
                                            width={50}
                                            height={50}
                                            className="w-1/2 h-auto"
                                        />
                                    </span>
                                    <span className="font-bold text-xl">{ratingText}</span>
                                    {hasReviews ? `Rating (${profile?.total_reviews})` : 'Rating'}
                                </span>

                                <span className="flex flex-col items-center text-xs gap-2">
                                    <span className="flex justify-center items-center bg-blue-100 rounded-full w-10 h-10 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
                                        <Image
                                            src={'/images/experience.png'}
                                            alt="Experience"
                                            width={50}
                                            height={50}
                                            className="w-1/2 h-auto"
                                        />
                                    </span>
                                    <span className="font-bold text-xl">{profile?.experience_years ?? 0}</span>
                                    Years Experience
                                </span>
                            </div>
                        </div>

                        {/* AVAILABILITY */}
                        <div className={`${cardClass} gap-3`}>
                            <div className="flex items-center justify-between gap-3">
                                <h1 className="font-bold">Availability</h1>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={profile?.is_available ?? true}
                                    aria-label="Accepting new jobs"
                                    onClick={handleToggleAvailability}
                                    disabled={togglingAvail || !profile}
                                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-50 ${
                                        profile?.is_available ?? true ? 'bg-green-500' : 'bg-gray-300'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                            profile?.is_available ?? true ? 'translate-x-5' : 'translate-x-0.5'
                                        }`}
                                    />
                                </button>
                            </div>
                            <p className="text-left text-sm text-gray-600">
                                {profile?.is_available ?? true
                                    ? 'You are accepting new jobs.'
                                    : 'You are on break. Customers cannot find you and you cannot send new quotes.'}
                            </p>
                        </div>
                        <div className={`${cardClass} items-center text-gray-500 text-sm`}>Quick Actions</div>
                        <div className={`${cardClass} items-center text-gray-500 text-sm`}>Account Settings</div>
                    </div>

                </div>
            </div>
        </main>
    )
}