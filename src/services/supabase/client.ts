import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined

/** `null` jika kunci belum diisi; aplikasi lalu memakai penyimpanan lokal. */
export const supabase = url && key ? createClient(url, key) : null
