'use client'

import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { useAuth } from "@/lib/auth-context"
import { deleteJobImage, getJobImages, setImageVisibility, uploadJobImages, type JobImage, type PhotoPhase } from "@/services/jobs.service"
import { checkPhotos, MAX_PHOTOS, PHOTO_ACCEPT } from "@/lib/photo-rules"

type Props = {
    jobId: string
    jobStatus?: string        // job_requests.status
    bookingStatus?: string    // bookings.status (when there is a booking)
    canUpload?: boolean       // true only for the customer who owns it and the booked provider
}

// This component works for 3 kinds of visitors:
//  - not logged in / any other user : sees only PUBLIC photos, read-only
//  - the booked provider            : sees everything of this job, can add / delete their own
//  - the customer who owns the job  : same + can publish or hide any photo (their consent)

/**
 * Shared photo area for a job: "Before" and "After" photos from BOTH people.
 * Put it on the customer and provider booking detail pages:
 *   <JobPhotos jobId={booking.job_request_id} jobStatus={booking.job_status} bookingStatus={booking.status} canUpload />
 */
export default function JobPhotos({ jobId, jobStatus, bookingStatus, canUpload = false }: Props) {
    const { token, isLoading } = useAuth()
    const t = useTranslations('JobPhotos')

    const [images, setImages] = useState<JobImage[]>([])
    const [isOwner, setIsOwner] = useState(false)
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState<PhotoPhase | null>(null)
    const [error, setError] = useState<string | null>(null)
    const beforeInput = useRef<HTMLInputElement>(null)
    const afterInput = useRef<HTMLInputElement>(null)

    const load = useCallback(async () => {
        try {
            // token is optional: visitors who are not logged in still get the public photos
            const data = await getJobImages(jobId, token)
            setImages(data.images)
            setIsOwner(data.isOwner)
        } catch (err) {
            setError(err instanceof Error ? err.message : t('loadFailed'))
        } finally {
            setLoading(false)
        }
    }, [token, jobId, t])

    useEffect(() => {
        if (isLoading) return
        load()
    }, [isLoading, load])

    // Same rules as the server: before = until completed/cancelled, after = work started
    const closed = jobStatus === 'completed' || jobStatus === 'cancelled'
    const canAddBefore = canUpload && !closed
    const canAddAfter = canUpload && (bookingStatus === 'in_progress' || bookingStatus === 'completed') && jobStatus !== 'cancelled'

    const handlePick = async (e: React.ChangeEvent<HTMLInputElement>, phase: PhotoPhase) => {
        const picked = Array.from(e.target.files ?? [])
        e.target.value = ''                       // lets the user pick the same file again later
        if (picked.length === 0 || !token) return

        const mine = images.filter(i => i.phase === phase && i.can_delete).length
        const { ok, badType, tooBig } = checkPhotos(picked)

        if (ok.length === 0) {
            setError(badType > 0 ? t('invalidType') : t('tooBig'))
            return
        }
        if (mine + ok.length > MAX_PHOTOS) {
            setError(t('tooMany', { max: MAX_PHOTOS }))
            return
        }

        setBusy(phase)
        setError(badType + tooBig > 0 ? t('someSkipped', { count: badType + tooBig }) : null)
        try {
            await uploadJobImages(jobId, ok, token, phase)
            await load()
        } catch (err) {
            setError(err instanceof Error ? err.message : t('uploadFailed'))
        } finally {
            setBusy(null)
        }
    }

    const handleVisibility = async (img: JobImage) => {
        if (!token) return
        const next = img.visibility === 'public' ? 'private' : 'public'
        setError(null)
        try {
            await setImageVisibility(jobId, img.id, next, token)
            setImages(prev => prev.map(i => i.id === img.id ? { ...i, visibility: next } : i))
        } catch (err) {
            setError(err instanceof Error ? err.message : t('visibilityFailed'))
        }
    }

    const handleDelete = async (img: JobImage) => {
        if (!token || !window.confirm(t('removeConfirm'))) return
        setError(null)
        try {
            await deleteJobImage(jobId, img.id, token)
            setImages(prev => prev.filter(i => i.id !== img.id))
        } catch (err) {
            setError(err instanceof Error ? err.message : t('deleteFailed'))
        }
    }

    const section = (phase: PhotoPhase, canAdd: boolean, inputRef: React.RefObject<HTMLInputElement | null>) => {
        const list = images.filter(i => i.phase === phase)
        // Hide an empty section nobody can add to
        if (list.length === 0 && !canAdd) return null

        return (
            <div key={phase}>
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-gray-700">{t(phase)}</h3>
                    {canAdd && (
                        <>
                            <input
                                ref={inputRef}
                                type="file"
                                multiple
                                accept={PHOTO_ACCEPT}
                                className="hidden"
                                onChange={e => handlePick(e, phase)}
                            />
                            <button
                                type="button"
                                disabled={busy !== null}
                                onClick={() => inputRef.current?.click()}
                                className="text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50 cursor-pointer">
                                {busy === phase ? t('uploading') : t('add')}
                            </button>
                        </>
                    )}
                </div>

                {canAdd && (
                    <p className="text-xs text-gray-400 mb-2">
                        {isOwner
                            ? (phase === 'before' ? t('publicHint') : t('ownerAfterHint'))
                            : t('providerHint')}
                    </p>
                )}

                {list.length === 0 ? (
                    <p className="text-sm text-gray-400">{t('empty')}</p>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {list.map((img, i) => (
                            <div key={img.id} className="flex flex-col items-center gap-1">
                              <div className="relative group">
                                <a href={img.image_url} target="_blank" rel="noopener noreferrer">
                                    {/* plain <img>: user uploads come from other hosts, so next/image would need extra config */}
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={img.image_url}
                                        alt={t('photoN', { n: i + 1 })}
                                        className="w-24 h-24 object-cover rounded-xl border border-gray-200 hover:opacity-80 transition"
                                    />
                                </a>
                                {img.uploader_role && (
                                    <span className="absolute bottom-1 left-1 text-[10px] bg-black/60 text-white rounded px-1.5 py-0.5">
                                        {img.uploader_role === 'provider' ? t('byProvider') : t('byCustomer')}
                                    </span>
                                )}
                                {img.can_delete && (
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(img)}
                                        aria-label={t('remove')}
                                        className="absolute top-1 right-1 bg-black/70 text-white text-xs w-6 h-6 rounded-full md:opacity-0 md:group-hover:opacity-100 transition cursor-pointer">
                                        ✕
                                    </button>
                                )}
                              </div>

                              {/* Who can see it: shown only to the people involved (everyone else only gets public photos anyway) */}
                              {(isOwner || canUpload) && (
                                  isOwner ? (
                                      <button
                                          type="button"
                                          onClick={() => handleVisibility(img)}
                                          className={`text-[11px] font-medium rounded-full px-2 py-0.5 cursor-pointer ${
                                              img.visibility === 'public'
                                                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                  : 'bg-gray-100 text-gray-600 hover:bg-blue-100 hover:text-blue-700'
                                          }`}>
                                          {img.visibility === 'public' ? t('publicTap') : t('privateTap')}
                                      </button>
                                  ) : (
                                      <span className={`text-[11px] rounded-full px-2 py-0.5 ${
                                          img.visibility === 'public' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                                      }`}>
                                          {img.visibility === 'public' ? t('public') : t('private')}
                                      </span>
                                  )
                              )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )
    }

    const before = section('before', canAddBefore, beforeInput)
    const after = section('after', canAddAfter, afterInput)

    // Nothing to show and nothing to add: do not render an empty card
    if (loading || (!before && !after && !error)) return null

    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
            <h2 className="font-bold mb-3">{t('title')}</h2>
            <div className="flex flex-col gap-4">
                {before}
                {after}
            </div>
            {error && <p className="text-sm text-red-500 mt-3">{error}</p>}
        </div>
    )
}