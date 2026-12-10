import { getRequestConfig } from 'next-intl/server'
import { cookies } from 'next/headers'

export default getRequestConfig(async () => {
    const store = await cookies()
    const saved = store.get('locale')?.value
    const locale = saved === 'mn' ? 'mn' : 'en'

    return {
        locale,
        messages: (await import(`../messages/${locale}.json`)).default,
    }
})