export type Kind = 'car' | 'house' | 'contents' | 'health' | 'life' | 'income' | 'trauma' | 'pet' | 'travel'
export type Answers = Record<string, any>
export interface Quote { id: string; kind: Kind; insurer: string; price: number; freq: number; excess: number }
export interface Insurer {
  id: string; url: string; stars?: number[]; star?: number; sat?: number; satSrc?: string; rev?: [number, number]
  awards?: string[]; over50?: string; claim?: number; strength?: [string, number]; sample?: [number, number]; shared?: boolean; plus: string; minus: string
}
export interface Catalogue { [k: string]: { kind: string; same?: string; list: Insurer[] } }
export interface Field {
  id: string; label: string; type: 'number' | 'money' | 'choice' | 'yesno' | 'range'; options?: [string | number, string][]
  why?: string; hint?: string; min?: number; max?: number; step?: number; unit?: string; desc?: Record<string, string>; show?: (a: Answers) => boolean; shared?: boolean
}
export interface Lever { label: string; patch: Answers }
export interface Estimate {
  low: number; high: number; unit: 'month' | 'trip'; cover?: { label: string; value: string; how: string }
  byInsurer: Record<string, number>; notes: string[]; levers: Lever[]; basis: string; unavailable?: string
}
