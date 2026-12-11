
'use client'

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { getProviderPortfolio, type PortfolioPhoto } from "@/services/jobs.service"

const LOCALES: Record<string, string> = { en: 'en-CA', mn: 'mn-MN' }

/**
 * PUBLIC gallery of a provider's finished work (customer-approved photos only).
 * Put it on the provider's public profile:  <ProviderPortfolio providerId={provider.id} />
 * providerId = provider_profiles.id. Renders nothing while loading or when there are no photos.
 */
export default function ProviderPortfolio({ providerId }: { providerId: string }) {
    const t = useTranslations('Portfolio')
    const loc = LOCALES[useLocale()] ?? 'en-CA'
    const [photos, setPhotos] = useState<PortfolioPhoto[]>([])

    useEffect(() => {
        let cancelled = false
        getProviderPortfolio(providerId)
            .then(data => { if (!cancelled) setPhotos(data) })
            .catch(() => { /* optional section: fail silently */ })
        return () => { cancelled = true }
    }, [providerId])

    if (photos.length === 0) return null

    return (
        <section className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
            <h2 className="font-bold">{t('title')}</h2>
            <p className="text-xs text-gray-400 mb-3">{t('subtitle')}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {photos.map(p => (
                    <a key={p.id} href={p.image_url} target="_blank" rel="noopener noreferrer" className="group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.image_url} alt={p.title} loading="lazy"
                             className="w-full h-32 object-cover rounded-xl border border-gray-200 group-hover:opacity-80 transition" />
                        <p className="text-sm font-medium mt-1 truncate">{p.title}</p>
                        <p className="text-xs text-gray-500 truncate">
                            {[p.category_name, p.completed_at ? new Date(p.completed_at).toLocaleDateString(loc, { year: 'numeric', month: 'short' }) : null].filter(Boolean).join(' · ')}
                        </p>
                    </a>
                ))}
            </div>
        </section>
    )
}