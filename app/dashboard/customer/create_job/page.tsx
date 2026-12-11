'use client'
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useAuth } from "@/lib/auth-context"
import createJob, { type Category, getCategories, getJobIdFromResponse, uploadJobImages } from "@/services/jobs.service"
import { checkPhotos, MAX_PHOTOS, MAX_PHOTO_BYTES, PHOTO_ACCEPT } from "@/lib/photo-rules"

const CreateJob = () => {
    const { token, isLoading } = useAuth()
    const router = useRouter()
    const t = useTranslations('CreateJob')

    // UI STATE
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [categories, setCategories] = useState<Category[]>([])
    const [categoriesError, setCategoriesError] = useState(false)

    // PHOTOS (they are sent AFTER the job exists, because they need the new job id)
    const [files, setFiles] = useState<File[]>([])
    const [previews, setPreviews] = useState<string[]>([])
    const [photoNote, setPhotoNote] = useState<string | null>(null)
    const [dragging, setDragging] = useState(false)
    // set once the job row exists, so a failed photo upload is retried WITHOUT creating a second job
    const [createdJobId, setCreatedJobId] = useState<string | null>(null)

    // FORM STATE
    const [formData, setFormData] = useState({
        category_id:    '',
        title:          '',
        description:    '',
        city:           '',
        district:       '',
        budget_min:     '',
        budget_max:     '',
        preferred_date: '',
        preferred_time: '',
    })

    // dropdown needs real UUIDs from the DB
    useEffect(() => {
        if (isLoading) return    // wait for session restore

        getCategories()
            .then(data => setCategories(data.categories))
            .catch(() => setCategoriesError(true))
    }, [isLoading])

    // Preview URLs: create them when files change, and FREE them (revoke) otherwise the browser keeps every image in memory
    useEffect(() => {
        const urls = files.map(f => URL.createObjectURL(f))
        setPreviews(urls)
        return () => urls.forEach(u => URL.revokeObjectURL(u))
    }, [files])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    // IMAGE HANDLER
    const addFiles = (list: File[]) => {
        const { ok, badType, tooBig } = checkPhotos(list)
        const known = new Set(files.map(f => `${f.name}-${f.size}-${f.lastModified}`))
        const fresh = ok.filter(f => !known.has(`${f.name}-${f.size}-${f.lastModified}`))
        const room = MAX_PHOTOS - files.length
        const accepted = fresh.slice(0, Math.max(room, 0))

        const notes: string[] = []
        if (badType > 0) notes.push(t('photoBadType', { count: badType }))
        if (tooBig > 0) notes.push(t('photoTooBig', { count: tooBig, mb: MAX_PHOTO_BYTES / 1024 / 1024 }))
        if (fresh.length > accepted.length) notes.push(t('photoMax', { max: MAX_PHOTOS }))
        setPhotoNote(notes.length ? notes.join(' ') : null)

        if (accepted.length) setFiles(prev => [...prev, ...accepted])
    }

    const removeImage = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index))
        setPhotoNote(null)
    }

    // Same limits as the database (title/description/city are NOT NULL there)
    const validate = (): string | null => {
        if (!formData.category_id) return t('errCategory')
        if (formData.title.trim().length < 5) return t('errTitle')
        if (formData.description.trim().length < 10) return t('errDescription')
        if (!formData.city.trim()) return t('errCity')
        const min = formData.budget_min ? Number(formData.budget_min) : null
        const max = formData.budget_max ? Number(formData.budget_max) : null
        if ((min !== null && min < 0) || (max !== null && max < 0)) return t('errBudgetNegative')
        if (min !== null && max !== null && min > max) return t('errBudgetRange')
        return null
    }

    // HANDLE SUBMIT
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!token) return
        setError(null)

        if (!createdJobId) {
            const problem = validate()
            if (problem) { setError(problem); return }
        }

        setLoading(true)
        let jobId = createdJobId
        try {
            if (!jobId) {
                const res = await createJob({
                    ...formData,
                    budget_min: formData.budget_min ? Number(formData.budget_min) : undefined,
                    budget_max: formData.budget_max ? Number(formData.budget_max) : undefined,
                }, token)
                jobId = files.length > 0 ? getJobIdFromResponse(res) : null
                if (jobId) setCreatedJobId(jobId)
            }

            if (jobId && files.length > 0) await uploadJobImages(jobId, files, token, 'before')

            router.push('/dashboard/customer/c_jobs')
        } catch (err) {
            const message = err instanceof Error ? err.message : t('errGeneric')
            // job exists but photos failed -> say so clearly, button becomes "retry photos"
            setError(jobId ? t('errPhotos', { message }) : message)
        } finally {
            setLoading(false)
        }
    }

    const posted = createdJobId !== null

    return (
        <main className="h-full overflow-auto bg-gradient-to-br from-slate-50 via-blue-200 to-indigo-100 flex items-start md:items-center justify-center text-black p-2 md:p-4">
            <div className="w-full max-w-4xl">
                <div className="bg-white/90 backdrop-blur-xl border border-white/60 shadow-2xl rounded-[2rem] overflow-hidden">

                    <div className="px-6 md:px-10 pt-4 pb-4 border-b border-slate-200">
                        <p className="text-sm font-medium text-blue-600 mb-2">{t('eyebrow')}</p>
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                            {t('title')}
                        </h1>
                        <p className="text-slate-500 mt-2 text-sm md:text-base">
                            {t('subtitle')}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="px-6 md:px-10 py-8 space-y-8">
                        {/* After the job row exists, the fields are locked so the retry cannot change them */}
                        <fieldset disabled={posted || loading} className="grid grid-cols-1 md:grid-cols-2 gap-6 min-w-0">

                            <div className="md:col-span-2">
                                <label htmlFor="category_id" className="block text-sm font-semibold text-slate-700 mb-2">
                                    {t('category')}
                                </label>
                                <select
                                    id="category_id"
                                    name="category_id"
                                    value={formData.category_id}
                                    onChange={handleChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                >
                                    <option value="">{t('categoryPlaceholder')}</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                {categoriesError && <p className="text-sm text-red-500 mt-1">{t('categoriesFailed')}</p>}
                            </div>

                            <div className="md:col-span-2">
                                <label htmlFor="title" className="block text-sm font-semibold text-slate-700 mb-2">
                                    {t('jobTitle')}
                                </label>
                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder={t('jobTitlePlaceholder')}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-2">
                                    {t('description')}
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder={t('descriptionPlaceholder')}
                                    rows={4}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none resize-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="budget_min" className="block text-sm font-semibold text-slate-700 mb-2">
                                    {t('budgetMin')}
                                </label>
                                <input
                                    id="budget_min"
                                    name="budget_min"
                                    type="number"
                                    value={formData.budget_min}
                                    onChange={handleChange}
                                    placeholder={t('budgetMinPlaceholder')}
                                    min={0}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="budget_max" className="block text-sm font-semibold text-slate-700 mb-2">
                                    {t('budgetMax')}
                                </label>
                                <input
                                    id="budget_max"
                                    name="budget_max"
                                    type="number"
                                    value={formData.budget_max}
                                    onChange={handleChange}
                                    placeholder={t('budgetMaxPlaceholder')}
                                    min={0}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="city" className="block text-sm font-semibold text-slate-700 mb-2">
                                    {t('city')}
                                </label>
                                <input
                                    id="city"
                                    name="city"
                                    type="text"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder={t('cityPlaceholder')}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="district" className="block text-sm font-semibold text-slate-700 mb-2">
                                    {t('district')}
                                </label>
                                <input
                                    id="district"
                                    name="district"
                                    type="text"
                                    value={formData.district}
                                    onChange={handleChange}
                                    placeholder={t('districtPlaceholder')}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="preferred_date" className="block text-sm font-semibold text-slate-700 mb-2">
                                    {t('preferredDate')}
                                </label>
                                <input
                                    id="preferred_date"
                                    name="preferred_date"
                                    type="date"
                                    value={formData.preferred_date}
                                    onChange={handleChange}
                                    min={new Date().toLocaleDateString('en-CA')}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="preferred_time" className="block text-sm font-semibold text-slate-700 mb-2">
                                    {t('preferredTime')}
                                </label>
                                <input
                                    id="preferred_time"
                                    name="preferred_time"
                                    type="time"
                                    value={formData.preferred_time}
                                    onChange={handleChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                />
                            </div>

                        </fieldset>

                        {/* PHOTOS */}
                        <div className="space-y-3">
                            <label className="block text-sm font-semibold text-slate-700">
                                {t('photos')} <span className="font-normal text-slate-400">({t('optional')})</span>
                            </label>

                            {files.length < MAX_PHOTOS && (
                                <div
                                    onDragOver={e => { e.preventDefault(); setDragging(true) }}
                                    onDragLeave={() => setDragging(false)}
                                    onDrop={e => {
                                        e.preventDefault()
                                        setDragging(false)
                                        addFiles(Array.from(e.dataTransfer.files))
                                    }}
                                    className={`border-2 border-dashed rounded-2xl p-6 bg-slate-50 transition ${
                                        dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400'
                                    }`}
                                >
                                    <input
                                        type="file"
                                        multiple
                                        accept={PHOTO_ACCEPT}
                                        onChange={e => { addFiles(Array.from(e.target.files ?? [])); e.target.value = '' }}
                                        className="hidden"
                                        id="imageUpload"
                                    />
                                    <label
                                        htmlFor="imageUpload"
                                        className="flex flex-col items-center justify-center cursor-pointer text-center"
                                    >
                                        <div className="text-3xl mb-2">📷</div>
                                        <p className="text-sm text-slate-600">{t('photoDrop')}</p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            {t('photoHint', { max: MAX_PHOTOS, mb: MAX_PHOTO_BYTES / 1024 / 1024 })}
                                        </p>
                                        <p className="text-xs text-blue-600 mt-1">{t('photoPublicNote')}</p>
                                    </label>
                                </div>
                            )}

                            {photoNote && <p className="text-sm text-amber-600">{photoNote}</p>}

                            {files.length > 0 && (
                                <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                                    {previews.map((src, index) => (
                                        <div key={src} className="relative group rounded-xl overflow-hidden border">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={src} alt={t('photoN', { n: index + 1 })} className="w-full h-24 object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                disabled={posted || loading}
                                                aria-label={t('removePhoto')}
                                                className="absolute top-1 right-1 bg-black/70 text-white text-xs px-2 py-1 rounded md:opacity-0 md:group-hover:opacity-100 transition disabled:hidden cursor-pointer"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {error && (
                            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
                                <p className="text-sm text-red-600">{error}</p>
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-4 pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-blue-600 text-white font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
                            >
                                {loading ? t('posting') : posted ? t('retryPhotos') : t('postJob')}
                            </button>

                            {posted && (
                                <button
                                    type="button"
                                    onClick={() => router.push('/dashboard/customer/c_jobs')}
                                    className="w-full sm:w-auto px-8 py-3 rounded-2xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition cursor-pointer"
                                >
                                    {t('skipPhotos')}
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </main>
    )
}

export default CreateJob