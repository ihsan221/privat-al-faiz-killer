import { localTryoutRepository } from './localTryoutRepository'
import { supabase } from './supabase/client'
import { createSupabaseTryoutRepository } from './supabase/supabaseTryoutRepository'
import type { TryoutRepository } from './tryoutRepository'

/** Satu-satunya tempat memilih sumber data. */
export const repository: TryoutRepository = supabase ? createSupabaseTryoutRepository(supabase) : localTryoutRepository
