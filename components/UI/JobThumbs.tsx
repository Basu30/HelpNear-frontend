import { useTranslations } from "next-intl"

/**
 * Tiny photo strip for job cards and lists. No extra request: it uses job.images
 * (the list of public "before" photo URLs your job queries now return).
 *   <JobThumbs images={job.images} />
 */
export default function JobThumbs({ images, max = 3 }: { images?: string[] | null; max?: number }) {
    const t = useTranslations('JobPhotos')
    if (!images || images.length === 0) return null

    const shown = images.slice(0, max)
    const extra = images.length - shown.length

    return (
        <div className="flex items-center gap-1.5">
            {shown.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={t('photoN', { n: i + 1 })}
                     loading="lazy" className="w-12 h-12 object-cover rounded-lg border border-gray-200" />
            ))}
            {extra > 0 && <span className="text-xs text-gray-500 font-medium">+{extra}</span>}
        </div>
    )
}