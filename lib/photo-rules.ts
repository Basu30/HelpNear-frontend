// one place for the upload limits, used by create_job AND JobPhotos
export const MAX_PHOTOS = 5
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const PHOTO_ACCEPT = PHOTO_TYPES.join(',')

export type PhotoCheck = { ok: File[]; badType: number; tooBig: number }

/** Splits picked files into valid ones and counts of rejected ones (client-side convenience only;
 *  the server checks again, because the client can always be bypassed). */
export function checkPhotos(list: File[]): PhotoCheck {
    const out: PhotoCheck = { ok: [], badType: 0, tooBig: 0 }
    for (const f of list) {
        if (!PHOTO_TYPES.includes(f.type)) out.badType++
        else if (f.size > MAX_PHOTO_BYTES) out.tooBig++
        else out.ok.push(f)
    }
    return out
}