/* Links to the phone when the site runs inside the Android app. */
interface Bridge { ready(): void; copy(t: string): void; share(t: string): void; remind(title: string, note: string, at: string): void }
export const phone = (window as unknown as { App?: Bridge }).App
/** App layout: inside the Android app, or added to the Home Screen. */
export const isApp = !!phone || matchMedia('(display-mode: standalone)').matches || !!(navigator as any).standalone
export const siteUrl = () => (import.meta.env.VITE_SITE as string | undefined) || location.origin + location.pathname
export async function copyText(t: string) { if (phone) phone.copy(t); else await navigator.clipboard.writeText(t) }
