/* Supabase. Plans are encrypted in the browser first; the key only ever lives in the person's link. */
import { siteUrl } from './native'
import type { Catalogue } from './types'
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined, key = import.meta.env.VITE_SUPABASE_KEY as string | undefined
export const cloudReady = !!(url && key)
let client: Promise<any> | null = null
const db = () => (client ??= import('@supabase/supabase-js').then((m) => m.createClient(url!, key!, { auth: { persistSession: false, autoRefreshToken: false } })))

const b64 = (b: ArrayBuffer | Uint8Array) => { let s = ''; for (const x of new Uint8Array(b as ArrayBuffer)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const un64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

export async function encrypt(x: unknown) {
  const k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']), iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(x)))
  return { iv: b64(iv), data: b64(data), secret: b64(await crypto.subtle.exportKey('raw', k)) }
}
export async function decrypt(iv: string, data: string, secret: string) {
  const k = await crypto.subtle.importKey('raw', un64(secret), 'AES-GCM', false, ['decrypt'])
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(iv) }, k, un64(data))))
}
export async function savePlan(x: unknown) {
  const e = await encrypt(x), { data, error } = await (await db()).rpc('save_plan', { p_iv: e.iv, p_data: e.data })
  if (error) throw error
  return `${siteUrl()}#/open/${data}.${e.secret}`
}
export async function openPlan(code: string) {
  const [id, secret] = code.split('.'), { data, error } = await (await db()).rpc('load_plan', { p_id: id })
  if (error) throw error
  return data?.[0] ? decrypt(data[0].iv, data[0].data, secret) : null
}
export async function deletePlan(code: string) { const { error } = await (await db()).rpc('delete_plan', { p_id: code.split('.')[0] }); if (error) throw error }
export async function fetchCatalogue(): Promise<Catalogue | null> {
  if (!cloudReady) return null
  const { data } = await (await db()).from('catalogue').select('value').eq('key', 'insurers').maybeSingle()
  const v = data?.value
  return v && ['car', 'house', 'contents', 'health', 'life', 'income', 'trauma', 'pet', 'travel'].every((k) => Array.isArray(v[k]?.list)) ? v : null
}
