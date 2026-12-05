// 'use client'

// import Image from "next/image"
// import type { ProviderProfile } from "@/types/providerProfile"
// import { useEffect, useState } from "react"
// import { useAuth } from "@/lib/auth-context"
// import { ownProfile, updateCategories, updateProfile } from "@/services/provider.service"
// import { Category, getCategories } from "@/services/jobs.service"


// const Badges = [
//     { id: '1', badgeName: 'Reliable'},
//     { id: '2', badgeName: 'Hard Working'},
//     { id: '3', badgeName: 'Detail Oriented'},
//     { id: '4', badgeName: 'On-time'},
// ]

// const Skills = [
//     { id: 1, name: 'Deep cleaning'},
   
//     { id: 2, name: 'Kitchen Cleaning'},
//     { id: 3, name: 'Bathroom Sanitization'},
//     { id: 4, name: 'Floor Care'},
//     { id: 5, name: 'Laundry'},
//     { id: 6, name: 'Window Cleaning'},
//     { id: 7, name: 'Organization'},

// ]

// const Experience = [
//     {id: '1', position: 'Senior Cleaner', company: 'Sparkle Cleaning Services', start: '2021', end: 'present', desc: 'Provide deep cleaning services for homes and offices. Manage client schedules and ensure 100% satisfaction' },
//     {id: '2', position: 'Cleaner', company: 'Sparkle Cleaning Services', start: '2010', end: '2021', desc: 'Provide deep cleaning services for homes and offices. Manage client schedules and ensure 100% satisfaction' },
//     {id: '3', position: 'Assistant Cleaner', company: 'Sparkle Cleaning Services', start: '2009', end: '2010', desc: 'Provide deep cleaning services for homes and offices. Manage client schedules and ensure 100% satisfaction' },
// ]

// export default function ProviderDashboard(){
//     const {user, token, isLoading } = useAuth();

//     // PROFILE DATA FROM API
//     const [profile, setProfile] = useState<ProviderProfile | null>(null)

//     // EDIT MODE TOGGLE
//     const [isEditing, setIsEditing] = useState(false)

//     // FORM DATA - PRE-FILLED WHEN ENTERING EDIT MODE
//     const [formData, setFormData] = useState({
//         bio: '',
//         experience_years: '',
//         city: '',
//         district: ''
//     });

//     // CATEGORIES
//     const [categories, setCategories] = useState<Category[]>([])
//     const [selectCategories, setSelectCategories] = useState<string[]>([])
    
//     // UI
//     const [loading, setLoading] = useState(true)
//     const [saving, setSaving] = useState(false)
//     const [error, setError] = useState<string | null>(null)
//     const [success, setSuccess] = useState<string | null>(null)

//     useEffect(() => {
//         if(isLoading || !token) return

//         Promise.all([
//             ownProfile(token),
//             getCategories(),
//         ])
//           .then(([ profileData, categoriesData ]) => {
//             setProfile(profileData.profile)
//             setCategories(categoriesData.categories)

//                 // PRE-FILL FORM CURRENT VALUES
//             setFormData({
//                 bio: profileData.profile.bio ?? '',
//                 experience_years: String(profileData.profile.experience_years ?? ''),
//                 city: profileData.profile.city ?? '',
//                 district: profileData.profile.district ?? '',
//             })
//           })
          
//           .catch(err => setError( err.message ))
//           .finally(() => setLoading(false))
//     }, [isLoading, token]);


//     // SAVE HANDLER
//     const handleSave = async () => {
//         setSaving(true)
//         setError(null)
//         setSuccess(null)

//         try {
//             await Promise.all([
//                 updateProfile({
//                     ...formData,
//                     experience_years: formData.experience_years ? 
//                     Number(formData.experience_years)
//                     : undefined,
//                 }, token!),
//                 updateCategories(selectCategories, token!),
//             ])

//             setSuccess('Profile updated successfully')
//             setIsEditing(false)

//             // REFRESH PROFILE DATA
//             const updated = await ownProfile(token!)
//             setProfile(updated.profile)

//         } catch (err) {
//             if (err instanceof Error ) setError(err.message)
//         } finally {
//             setSaving(false)
//         }
//     }

//     if (loading) return (
//         <div className="flex justify-center items-center min-h-screen">
//             <p className="text-gray-400">Loading profile...</p>
//         </div>
//     )
//     return (
//         <main className="h-[100vh] overflow-auto no-scrollbar text-black text-center bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20">
//             <div className="flex flex-col justify-between items-center md:p-4 m-2">
//                 <div className="flex items-center w-full justify-between">
//                     <div className="flex justify-start h-10 p-2 w-1/2 text-black rounded-2xl bg-gray-200 hover:bg-gray-300 active:border-none  shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
//                         <Image
//                             src={'/images/search.png'}
//                             alt="Search"
//                             width={25}
//                             height={10}
//                             className="active:scale-97 text-white"
//                         />
//                         <input
//                             title="Search" 
//                             placeholder="Search..."
//                             className="w-full ml-2 border-none outline-none"
//                         />
//                     </div>
                    
//                     <div className="flex md:w-1/2 justify-end items-center">
//                         <Image 
//                             src={'/images/notification.png'}
//                             alt="Picture"
//                             width={20}
//                             height={20}
//                             className="w-8 h-8 p-2 rounded-full mx-4 border-1 bg-white hover:bg-gray-300 active:scale-97  shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"
//                         />
//                         <Image 
//                             src={'/images/Basu3.JPEG'}
//                             alt="Picture"
//                             loading="eager"
//                             width={40}
//                             height={40}
//                             className="object-cover w-10 h-10 rounded-full hover:bg-gray-300 active:scale-97  shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"
//                         />
//                         {/* <select >
//                             <option>select 1</option>
//                             <option>select 2</option>
//                             <option>select 3</option>
//                             <option>select 4</option>
//                         </select> */}
//                     </div>
//                 </div>

//                 {/* PROFILE */}
//                 <div className="flex items-center md:justify-between justify-evenly md:w-9/10 w-full text-white rounded-2xl bg-blue-500 my-4">
//                     <div className="md:grid grid-cols-2 items-center">
                      
//                         <Image 
//                             src={'/images/Basu3.JPEG'}
//                             alt="Picture"
//                             loading="eager"
//                             width={50}
//                             height={50}
//                             className="object-cover md:flex hidden w-35 h-35 border-white border-4 rounded-full ml-10 my-4"
//                         />
                        
//                         <div className="text-left space-y-2">
//                             <h1 className="md:text-[1.5rem] font-bold ">{user?.full_name}</h1>
//                             <p className="text-sm">Senior Cleaner</p>
//                             <p className="text-xs">
//                                 {profile?.city && profile?.district 
//                                 ? `${profile?.city}, ${profile?.district}` 
//                                 : profile?.city ?? 'Location not set'}
//                             </p>
//                             <div className="flex space-x-2">
//                                 <div className="flex bg-blue-400 rounded-xl px-0.5 py-0.5 text-xs gap-1 items-center">
                              
//                                     <Image
//                                         src={'/images/star.png'}
//                                         alt="Job Completed"
//                                         width={20} 
//                                         height={20}
//                                         className="md:w-1/8 h-auto ml-1"
//                                     /> 
//                                     {profile?.average_rating} - ({profile?.total_reviews} reviews)
                               
//                                 </div>
//                                 <span className="flex items-center bg-blue-400 rounded-xl px-2 text-xs gap-1 ">
//                                     <Image
//                                         src={'/images/protect.png'}
//                                         alt="Job Completed"
//                                         width={50}
//                                         height={50}
//                                         className="w-1/2 h-auto"
//                                     />
//                                    {profile?.is_verified === true ? 'Verified' : 'Unverified'}
//                                 </span>
//                             </div>
//                         </div>
//                     </div>
                    
//                     <button onClick={() => setIsEditing(true)} className="bg-blue-600 md:text-[1.1rem] text-sm border-1 border-blue-700 rounded-xl md:py-1 md:px-6 px-2 md:mr-10 hover:bg-blue-700 active:scale-98 cursor-pointer shadow-[0px_0px_10px_0px_rgba(0,0,0,0.2)]">
//                         ✏️ Edit profile
//                     </button>
//                 </div>

//                 {success && (
//                     <p className="text-green-600 text-sm text-center mt-2">{success}</p>
//                 )}

//                 {error && (
//                     <p className="text-red-500 text-sm text-center mt-2">{error}</p>
//                 )}
            
//                 <div className="md:flex flex-row justify-center md:w-9/10 gap-10">
//                     <div className="flex flex-col gap-4">
//                         <div className="flex flex-col justify-center items-center bg-white border-1 border-gray-200 rounded-2xl h-auto p-4 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
//                             <h1 className="font-bold w-full text-left mb-2">About me</h1>                            
                                
//                             {!isEditing ? (
//                                 <p className="text-left">{profile?.bio ?? 'No bio yet'}</p>
//                                 ) : (
//                                 <div className="w-full flex flex-col gap-3">
//                                     <textarea
//                                         name="bio"
//                                         value={formData.bio}
//                                         onChange={(e) => setFormData({...formData, bio: e.target.value})}
//                                         placeholder="Tell customers about yourself..."
//                                         rows={4}
//                                         className="w-full rounded-xl border p-3 text-black"
//                                     />
//                                     <input
//                                         name="city"
//                                         value={formData.city}
//                                         onChange={(e) => setFormData({...formData, city: e.target.value})}
//                                         placeholder="City"
//                                         className="rounded-xl border p-3 text-black"
//                                     />
//                                     <input
//                                         name="district"
//                                         value={formData.district}
//                                         onChange={(e) => setFormData({...formData, district: e.target.value})}
//                                         placeholder="District"
//                                         className="rounded-xl border p-3 text-black"
//                                     />
//                                     <input
//                                         name="experience_years"
//                                         type="number"
//                                         value={formData.experience_years}
//                                         onChange={(e) => setFormData({...formData, experience_years: e.target.value})}
//                                         placeholder="Years of experience"
//                                         className="rounded-xl border p-3 text-black"
//                                     />
//                                     {/* Category selector */}
//                                     <div className="flex flex-wrap gap-2">
//                                         {categories.map(cat => (
//                                             <button
//                                                 key={cat.id}
//                                                 type="button"
//                                                 onClick={() => setSelectCategories(prev =>
//                                                     prev.includes(cat.id)
//                                                     ? prev.filter(id => id !== cat.id)
//                                                     : [...prev, cat.id]
//                                                 )}
//                                                 className={`px-4 py-2 rounded-xl border text-sm ${
//                                                     selectCategories.includes(cat.id)
//                                                     ? 'bg-blue-500 text-white border-blue-500'
//                                                     : 'bg-white text-gray-700 border-gray-300'
//                                                 }`}
//                                             >
//                                                 {cat.name}
//                                             </button>
//                                         ))}
//                                     </div>

//                                     {/* Save + Cancel */}
//                                     <div className="flex gap-3">
//                                         <button
//                                             onClick={handleSave}
//                                             disabled={saving}
//                                             className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50"
//                                         >
//                                             {saving ? 'Saving...' : 'Save'}
//                                         </button>
//                                         <button
//                                             onClick={() => setIsEditing(false)}
//                                             className="px-6 py-2 border rounded-xl hover:bg-gray-50"
//                                         >
//                                             Cancel
//                                         </button>
//                                     </div>
//                                 </div>
//                             )}
                           
//                             <div className="flex gap-4 mt-3 w-full">
//                                 {Badges.map((b, i) => (
//                                     <p key={i} className="text-sm font-bolder">
//                                         <span className="px-4 py-0.5 bg-gray-200 rounded-xl">{b.badgeName}</span>
//                                     </p>
                                    
//                                 ))}
                               
//                             </div>
//                         </div> 
//                         <div className="flex flex-col justify-center items-center bg-white  border-1 border-gray-200 rounded-2xl p-4 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
//                             <h1 className="font-bold w-full text-left mb-2">Skills</h1>
//                             <div className="grid grid-cols-4 justify-start w-full">
//                                 {Skills.map((s, i) => (
//                                     <div key={i} className="w-max">
//                                         <p className=" bg-gray-200 rounded-2xl px-2 m-1">
//                                             {s.name}
//                                         </p>
//                                     </div>
                                
//                                 ))}
//                             </div>
                           
                            
//                         </div> 
//                         <div className="flex flex-col justify-center items-center bg-white  border-1 border-gray-200 rounded-2xl p-4 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
//                             <h1 className="font-bold w-full text-left mb-6">Work Experience</h1>
//                             <div className="flex flex-col gap-4 justify-start w-full px-4">
//                                 {Experience.map((e, i) => (  
//                                     <div key={i} className="flex gap-4 border-b-1 border-gray-300 ">
//                                         <div  className="bg-blue-200 rounded-xl h-max p-2">
//                                             <Image
//                                                 src={'/images/experience.png'}
//                                                 alt="Job Completed"
//                                                 width={50}
//                                                 height={50}
//                                                 className="w-auto h-auto"
//                                             />
//                                         </div>
                              
//                                         <p className="flex flex-col text-left text-gray-500 -space-y-1 mb-2">
//                                             <span className="text-black font-bold text-[1.1rem] mb-1">{e.position}</span>
//                                             <span>{e.company}</span>
//                                             <span>{e.start} - {e.end}</span>
//                                             <span>{e.desc}</span>
//                                         </p>
//                                     </div>
//                                 ))}
//                             </div>  
//                         </div>
//                     </div>

//                     <div className="flex flex-col md:w-1/3 gap-3">
//                         <div className="flex flex-col justify-center items-center bg-white  border-1 border-gray-200 rounded-2xl gap-2 p-6 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
//                             <h1 className="font-bold">Profile Stats</h1>
//                             <div className="grid grid-cols-3 items-center">
//                                 <span className="flex flex-col items-center text-xs space-y-2">
//                                     <span className="relativ flex justify-center items-center  bg-green-100 rounded-full w-10 h-10 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
//                                         <Image
//                                             src={'/images/comp.png'}
//                                             alt="Job Completed"
//                                             width={50}
//                                             height={50}
//                                             className="w-1/2 h-auto"
//                                         />
//                                     </span>
                                    
//                                     <span className="font-bold text-xl"> {profile?.completed_jobs} </span> 
//                                     Jobs Completed
//                                 </span>

//                                 <span className="flex flex-col items-center text-xs space-y-2">
//                                     <span className="relative flex justify-center items-center bg-yellow-100 rounded-full w-10 h-10 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
//                                         <Image
//                                             src={'/images/star.png'}
//                                             alt="Rating"
//                                             width={50}
//                                             height={50}
//                                             className="absolute w-1/2 h-auto"
//                                         />
//                                     </span>
                                    
//                                     <span className="font-bold text-xl"> {profile?.average_rating} </span> 
//                                     Rating
//                                 </span>
//                                 <span className="flex flex-col items-center text-xs  space-y-2">
//                                     <span className="relative flex justify-center items-center bg-blue-100 rounded-full w-10 h-10 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
//                                         <Image
//                                             src={'/images/good.png'}
//                                             alt="Success job "
//                                             width={50}
//                                             height={50}
//                                             className="absolute w-2/3 h-auto"
//                                         />
//                                     </span>
                                    
//                                     <span className="font-bold text-xl"> 98% </span> 
//                                     Job Success
//                                 </span>
//                             </div>
                           
//                         </div> 
//                         <div className="flex justify-center items-center bg-white  border-1 rounded-xl ">Availability</div> 
//                         <div className="flex justify-center items-center bg-white  border-1 rounded-xl ">Quick Actions</div> 
//                         <div className="flex justify-center items-center bg-white  border-1 rounded-xl ">Account Settings</div> 
//                     </div>    

//                 </div>

               
                
//                 {/* <footer className="flex items-center justify-between border-1 rounded-xl mt-2 md:px-10 px-2 h-20">
//                     <div>
//                         <h1 className="font-bold md:text-xl text-sm">Need Help? We're here for you.</h1>
//                     <p className="text-[0.9rem] text-black/50 italic">Visit our help center or contact our support team</p>
//                     </div>
                    
//                     <button className="flex rounded-md md:px-4 py-1 font-bolder text-white bg-blue-500 hover:bg-blue-700 active:scale-98 truncate">Contact Support</button>
//                 </footer> */}

//             </div>
            
           
//         </main>
//     )
// }

'use client'

import Link from "next/link"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { ownProfile, getProviderJobs, updateAvailability } from "@/services/provider.service"
import { getProviderQuotes } from "@/services/quotes.service"
import { getProviderBookings } from "@/services/booking.service"
import type { ProviderProfile } from "@/types/providerProfile"
import type { JobRequest } from "@/types/job"
import type { Quote } from "@/types/quote"
import type { Booking } from "@/types/booking"

const cardClass = "bg-white border border-gray-200 rounded-2xl p-5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]"

const bookingColors: Record<string, string> = {
    in_progress: 'bg-green-100 text-green-700',
    confirmed: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
}

const quoteColors: Record<string, string> = {
    accepted: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    withdrawn: 'bg-gray-100 text-gray-700',
    rejected: 'bg-red-100 text-red-700',
}

const greeting = () => {
    const h = new Date().getHours()
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })

const formatMoney = (n: number) => `$${n.toLocaleString('en-CA', { maximumFractionDigits: 0 })}`

export default function ProviderOverview() {
    const { user, token, isLoading } = useAuth()

    const [profile, setProfile]   = useState<ProviderProfile | null>(null)
    const [jobs, setJobs]         = useState<JobRequest[]>([])
    const [quotes, setQuotes]     = useState<Quote[]>([])
    const [bookings, setBookings] = useState<Booking[]>([])

    const [loading, setLoading] = useState(true)
    const [error, setError]     = useState<string | null>(null)
    const [togglingAvail, setTogglingAvail] = useState(false)

    useEffect(() => {
        if (isLoading || !token) return

        // 4 independent requests, so run them in parallel
        Promise.all([
            ownProfile(token),
            getProviderJobs(token),
            getProviderQuotes(token),
            getProviderBookings(token),
        ])
            .then(([p, j, q, b]) => {
                setProfile(p.profile)
                setJobs(j.jobs ?? [])
                setQuotes(q.quotes ?? [])
                setBookings(b.bookings ?? [])
            })
            .catch(err => setError(err instanceof Error ? err.message : 'Failed to load dashboard.'))
            .finally(() => setLoading(false))
    }, [isLoading, token])

    const handleToggleAvailability = async () => {
        if (!profile || !token) return
        setTogglingAvail(true)

        try {
            const res = await updateAvailability(!profile.is_available, token)
            setProfile({ ...profile, is_available: res.is_available })
        } catch (err) {
            if (err instanceof Error) setError(err.message)
        } finally {
            setTogglingAvail(false)
        }
    }

    if (loading) return <p className="text-gray-400 text-center mt-20">Loading...</p>
    if (error)   return <p className="text-red-500 text-center mt-20">{error}</p>

    // ---------- DERIVED DATA (computed on render, never stored in state) ----------
    const isAvailable = profile?.is_available ?? true

    const toStart    = bookings.filter(b => b.status === 'confirmed')
    const inProgress = bookings.filter(b => b.status === 'in_progress')
    const completed  = bookings.filter(b => b.status === 'completed')
    const toReview   = completed.filter(b => !b.has_review)
    const activeBookings = [...inProgress, ...toStart]

    const newJobs       = jobs.filter(j => !j.has_quoted)
    const pendingQuotes = quotes.filter(q => q.status === 'pending')

    // QUOTE WIN RATE = accepted / (all quotes that were not withdrawn)
    const decided = quotes.filter(q => q.status !== 'withdrawn')
    const winRate = decided.length > 0
        ? Math.round((quotes.filter(q => q.status === 'accepted').length / decided.length) * 100)
        : null

    const hasReviews = (profile?.total_reviews ?? 0) > 0
    const ratingText = hasReviews ? Number(profile?.average_rating).toFixed(1) : 'New'

    // EARNINGS: sum of completed bookings per month, last 6 months
    const months = Array.from({ length: 6 }, (_, i) => {
        const d = new Date()
        d.setDate(1)
        d.setMonth(d.getMonth() - (5 - i))
        return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString('en-CA', { month: 'short' }), total: 0 }
    })
    completed.forEach(b => {
        const when = new Date(b.completed_at ?? b.created_at)
        const m = months.find(x => x.key === `${when.getFullYear()}-${when.getMonth()}`)
        if (m) m.total += Number(b.price) || 0
    })
    const maxMonth     = Math.max(...months.map(m => m.total), 0)
    const earnedAll    = completed.reduce((sum, b) => sum + (Number(b.price) || 0), 0)
    const earnedMonth  = months[months.length - 1].total

    // PROFILE COMPLETENESS
    const checklist = [
        { label: 'Write your bio',            done: !!profile?.bio },
        { label: 'Add your city',             done: !!profile?.city },
        { label: 'Add years of experience',   done: (profile?.experience_years ?? 0) > 0 },
        { label: 'Choose your services',      done: (profile?.categories?.length ?? 0) > 0 },
        { label: 'Get verified',              done: profile?.is_verified === true },
    ]
    const completeness = Math.round((checklist.filter(c => c.done).length / checklist.length) * 100)

    // NEEDS ATTENTION (only lines above zero)
    const attention = [
        { count: toStart.length,  text: 'confirmed bookings waiting to be started',            href: '/dashboard/provider/accepted' },
        { count: toReview.length, text: 'completed jobs waiting for your customer review',      href: '/dashboard/provider/accepted' },
        { count: pendingQuotes.length, text: 'quotes waiting for a customer answer',            href: '/dashboard/provider/p_quotes' },
    ].filter(a => a.count > 0)

    const tiles = [
        { icon: '🆕', label: 'New jobs for you', value: String(newJobs.length),       sub: 'matching your services', href: '/dashboard/provider/p_jobs' },
        { icon: '📨', label: 'Quotes pending',   value: String(pendingQuotes.length), sub: winRate !== null ? `${winRate}% win rate` : 'no quotes yet', href: '/dashboard/provider/p_quotes' },
        { icon: '🛠️', label: 'Active bookings',  value: String(activeBookings.length), sub: `${toStart.length} to start`, href: '/dashboard/provider/accepted' },
        { icon: '⭐', label: 'Rating',           value: ratingText,                    sub: hasReviews ? `${profile?.total_reviews} reviews` : 'no reviews yet', href: '/dashboard/provider/p_profile' },
    ]

    const quickActions = [
        { label: 'Browse jobs',  icon: '🔎', href: '/dashboard/provider/p_jobs' },
        { label: 'My quotes',    icon: '📨', href: '/dashboard/provider/p_quotes' },
        { label: 'Messages',     icon: '💬', href: '/dashboard/provider/p_messages' },
        { label: 'Edit profile', icon: '✏️', href: '/dashboard/provider/p_profile' },
    ]

    return (
        <main className="h-[100vh] overflow-auto text-black bg-gradient-to-br from-slate-20 via-blue-100 to-indigo-20 md:px-10 md:py-6 p-3">

            {/* HEADER: greeting + availability switch */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                    <h1 className="text-2xl font-bold">{greeting()}, {user?.full_name?.split(' ')[0]}</h1>
                    <p className="text-sm text-gray-500">
                        {new Date().toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                </div>

                <div className="flex items-center gap-3 bg-white rounded-full pl-4 pr-2 py-1.5 shadow-[0px_0px_6px_0px_rgba(0,0,0,0.2)]">
                    <span className="text-sm font-medium">{isAvailable ? 'Accepting new jobs' : 'On break'}</span>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={isAvailable}
                        aria-label="Accepting new jobs"
                        onClick={handleToggleAvailability}
                        disabled={togglingAvail || !profile}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-50 ${isAvailable ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${isAvailable ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </button>
                </div>
            </div>

            {!isAvailable && (
                <div className="mb-5 rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                    You are on break. Customers cannot find you and you cannot send new quotes.
                </div>
            )}

            {/* KPI TILES */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                {tiles.map(t => (
                    <Link key={t.label} href={t.href} className={`${cardClass} hover:shadow-lg transition`}>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">{t.label}</span>
                            <span className="text-xl">{t.icon}</span>
                        </div>
                        <p className="text-3xl font-bold mt-1">{t.value}</p>
                        <p className="text-xs text-gray-400">{t.sub}</p>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* LEFT: jobs + earnings */}
                <div className="lg:col-span-2 flex flex-col gap-4">

                    {/* NEW JOBS */}
                    <div className={cardClass}>
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-bold">New jobs for you</h2>
                            <Link href="/dashboard/provider/p_jobs" className="text-sm text-blue-600 hover:underline">View all</Link>
                        </div>
                        {newJobs.length === 0 ? (
                            <p className="text-sm text-gray-400">No new matching jobs right now. Add more services to your profile to see more.</p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {newJobs.slice(0, 4).map(j => (
                                    <li key={j.id}>
                                        <Link href={`/dashboard/provider/p_jobs/${j.id}`} className="flex items-center justify-between gap-3 py-2 px-1 rounded-lg hover:bg-gray-50">
                                            <span className="min-w-0">
                                                <span className="block text-sm font-medium truncate">{j.title}</span>
                                                <span className="block text-xs text-gray-500 truncate">
                                                    {j.category_name} · {j.city}{j.district ? `, ${j.district}` : ''}
                                                </span>
                                            </span>
                                            <span className="shrink-0 text-sm font-semibold text-gray-700">
                                                {j.budget_min != null && j.budget_max != null
                                                    ? `$${j.budget_min} - $${j.budget_max}`
                                                    : 'Budget not set'}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* EARNINGS */}
                    <div className={cardClass}>
                        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
                            <div>
                                <h2 className="font-bold">Earnings</h2>
                                <p className="text-xs text-gray-400">From completed jobs, last 6 months</p>
                            </div>
                            <div className="flex gap-6 text-right">
                                <div>
                                    <p className="text-xl font-bold">{formatMoney(earnedMonth)}</p>
                                    <p className="text-xs text-gray-400">this month</p>
                                </div>
                                <div>
                                    <p className="text-xl font-bold">{formatMoney(earnedAll)}</p>
                                    <p className="text-xs text-gray-400">all time</p>
                                </div>
                            </div>
                        </div>

                        {maxMonth === 0 ? (
                            <p className="text-sm text-gray-400 py-6 text-center">Complete your first job to see earnings here.</p>
                        ) : (
                            <div className="flex items-end gap-3 h-32">
                                {months.map(m => (
                                    <div key={m.key} className="flex-1 flex flex-col items-center justify-end h-full gap-1">
                                        <span className="text-[10px] text-gray-500">{m.total > 0 ? formatMoney(m.total) : ''}</span>
                                        <div
                                            className="w-full rounded-t-md bg-blue-400"
                                            style={{ height: `${Math.max((m.total / maxMonth) * 100, m.total > 0 ? 6 : 2)}%`, opacity: m.total > 0 ? 1 : 0.25 }}
                                        />
                                        <span className="text-xs text-gray-500">{m.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ACTIVE BOOKINGS */}
                    <div className={cardClass}>
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-bold">Active bookings</h2>
                            <Link href="/dashboard/provider/accepted" className="text-sm text-blue-600 hover:underline">View all</Link>
                        </div>
                        {activeBookings.length === 0 ? (
                            <p className="text-sm text-gray-400">No active bookings. Send quotes to get your next job.</p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {activeBookings.slice(0, 4).map(b => (
                                    <li key={b.id}>
                                        <Link href={`/dashboard/provider/accepted/${b.id}`} className="flex items-center justify-between gap-3 py-2 px-1 rounded-lg hover:bg-gray-50">
                                            <span className="min-w-0">
                                                <span className="block text-sm font-medium truncate">{b.title}</span>
                                                <span className="block text-xs text-gray-500 truncate">{b.customer_name} · {formatMoney(Number(b.price) || 0)}</span>
                                            </span>
                                            <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${bookingColors[b.status]}`}>
                                                {b.status.replace('_', ' ')}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* RIGHT: attention, profile strength, quick actions, recent quotes */}
                <div className="flex flex-col gap-4">

                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Needs your attention</h2>
                        {attention.length === 0 ? (
                            <p className="text-sm text-gray-400">You are all caught up. 🎉</p>
                        ) : (
                            <ul className="space-y-1">
                                {attention.map(a => (
                                    <li key={a.text}>
                                        <Link href={a.href} className="flex items-start gap-3 rounded-lg p-2 hover:bg-blue-50 transition">
                                            <span className="shrink-0 rounded-full bg-blue-500 text-white text-sm font-bold w-7 h-7 flex items-center justify-center">{a.count}</span>
                                            <span className="text-sm text-gray-700">{a.text}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* PROFILE STRENGTH */}
                    <div className={cardClass}>
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="font-bold">Profile strength</h2>
                            <span className="text-sm font-semibold">{completeness}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-200 overflow-hidden mb-3">
                            <div className="h-full bg-blue-500 transition-all" style={{ width: `${completeness}%` }} />
                        </div>
                        <ul className="space-y-1 text-sm">
                            {checklist.map(c => (
                                <li key={c.label} className={c.done ? 'text-gray-400 line-through' : 'text-gray-700'}>
                                    {c.done ? '✓' : '○'} {c.label}
                                </li>
                            ))}
                        </ul>
                        {completeness < 100 && (
                            <Link href="/dashboard/provider/p_profile" className="inline-block mt-3 text-sm text-blue-600 hover:underline">
                                Complete profile
                            </Link>
                        )}
                    </div>

                    {/* QUICK ACTIONS */}
                    <div className={cardClass}>
                        <h2 className="font-bold mb-3">Quick actions</h2>
                        <div className="grid grid-cols-2 gap-2">
                            {quickActions.map(a => (
                                <Link key={a.label} href={a.href}
                                    className="flex flex-col items-center gap-1 rounded-xl border border-gray-200 py-3 text-sm hover:bg-blue-50 hover:border-blue-200 transition">
                                    <span className="text-xl">{a.icon}</span>
                                    {a.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* RECENT QUOTES */}
                    <div className={cardClass}>
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-bold">Recent quotes</h2>
                            <Link href="/dashboard/provider/p_quotes" className="text-sm text-blue-600 hover:underline">View all</Link>
                        </div>
                        {quotes.length === 0 ? (
                            <p className="text-sm text-gray-400">You have not sent any quotes yet.</p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {quotes.slice(0, 4).map(q => (
                                    <li key={q.id} className="flex items-center justify-between gap-2 py-2">
                                        <span className="min-w-0">
                                            <span className="block text-sm font-medium truncate">{q.title}</span>
                                            <span className="block text-xs text-gray-500">{formatMoney(Number(q.price) || 0)} · {formatDate(q.created_at)}</span>
                                        </span>
                                        <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${quoteColors[q.status]}`}>{q.status}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </main>
    )
}