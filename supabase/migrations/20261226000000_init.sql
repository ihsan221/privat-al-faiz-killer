-- Ruang SKD: katalog soal (dibaca semua pengguna yang login) dan progres (milik masing-masing akun).

-- ---------- Katalog ----------

create table public.questions (
  id text primary key,
  subtest text not null check (subtest in ('TWK', 'TIU', 'TKP')),
  topic text not null,
  stem text not null,
  options jsonb not null check (options ?& array['A', 'B', 'C', 'D', 'E']),
  answer text check (answer in ('A', 'B', 'C', 'D', 'E')),
  weights jsonb check (weights ?& array['A', 'B', 'C', 'D', 'E']),
  explanation text not null,
  figure jsonb,
  option_figures jsonb,
  position integer not null,
  -- TWK dan TIU punya satu kunci, TKP punya bobot.
  constraint questions_scoring check (
    (subtest = 'TKP' and weights is not null and answer is null)
    or (subtest <> 'TKP' and answer is not null and weights is null)
  )
);

create table public.tryouts (
  id text primary key,
  title text not null,
  duration_min integer not null check (duration_min > 0),
  position integer not null
);

create table public.tryout_questions (
  tryout_id text not null references public.tryouts on delete cascade,
  question_id text not null references public.questions,
  position integer not null,
  primary key (tryout_id, question_id),
  unique (tryout_id, position)
);
create index on public.tryout_questions (question_id);

create table public.packages (
  id text primary key,
  title text not null,
  description text not null,
  subtests text[] not null,
  updated_on date not null,
  position integer not null
);

create table public.package_tryouts (
  package_id text not null references public.packages on delete cascade,
  tryout_id text not null references public.tryouts,
  position integer not null,
  primary key (package_id, tryout_id)
);
create index on public.package_tryouts (tryout_id);

-- ---------- Progres pengguna ----------

create table public.cat_sessions (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  tryout_id text not null references public.tryouts,
  -- Salinan urutan soal, supaya sesi tidak berubah jika katalog diperbarui.
  question_ids text[] not null,
  answers jsonb not null default '{}' check (jsonb_typeof(answers) = 'object'),
  doubtful text[] not null default '{}',
  time_spent jsonb not null default '{}' check (jsonb_typeof(time_spent) = 'object'),
  current_index integer not null default 0 check (current_index >= 0),
  remaining_sec double precision not null check (remaining_sec >= 0),
  started_at timestamptz not null,
  updated_at timestamptz not null,
  primary key (user_id, tryout_id)
);
create index on public.cat_sessions (tryout_id);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  tryout_id text not null references public.tryouts,
  title text not null,
  question_ids text[] not null,
  answers jsonb not null check (jsonb_typeof(answers) = 'object'),
  doubtful text[] not null default '{}',
  time_spent jsonb not null check (jsonb_typeof(time_spent) = 'object'),
  used_sec double precision not null check (used_sec >= 0),
  finished_at timestamptz not null default now()
);
create index on public.attempts (user_id, finished_at);
create index on public.attempts (tryout_id);

create table public.drill_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  question_id text not null references public.questions,
  answer text not null check (answer in ('A', 'B', 'C', 'D', 'E')),
  answered_at timestamptz not null default now()
);
create index on public.drill_logs (user_id, id);
create index on public.drill_logs (question_id);

create table public.bookmarks (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  question_id text not null references public.questions on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
create index on public.bookmarks (question_id);

-- ---------- Hak akses ----------

revoke all on
  public.questions, public.tryouts, public.tryout_questions, public.packages, public.package_tryouts,
  public.cat_sessions, public.attempts, public.drill_logs, public.bookmarks
from anon, authenticated;

grant select on
  public.questions, public.tryouts, public.tryout_questions, public.packages, public.package_tryouts
to authenticated;
grant select, insert, update, delete on public.cat_sessions to authenticated;
-- Riwayat tidak bisa diubah setelah tersimpan.
grant select, insert on public.attempts, public.drill_logs to authenticated;
grant select, insert, delete on public.bookmarks to authenticated;

alter table public.questions enable row level security;
alter table public.tryouts enable row level security;
alter table public.tryout_questions enable row level security;
alter table public.packages enable row level security;
alter table public.package_tryouts enable row level security;
alter table public.cat_sessions enable row level security;
alter table public.attempts enable row level security;
alter table public.drill_logs enable row level security;
alter table public.bookmarks enable row level security;

create policy "baca katalog" on public.questions for select to authenticated using (true);
create policy "baca katalog" on public.tryouts for select to authenticated using (true);
create policy "baca katalog" on public.tryout_questions for select to authenticated using (true);
create policy "baca katalog" on public.packages for select to authenticated using (true);
create policy "baca katalog" on public.package_tryouts for select to authenticated using (true);

create policy "milik sendiri" on public.cat_sessions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "milik sendiri" on public.attempts for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "milik sendiri" on public.drill_logs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "milik sendiri" on public.bookmarks for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------- Fungsi ----------

-- Menyimpan hasil dan menutup sesi dalam satu transaksi. Aman dipanggil ulang dengan id yang sama.
create function public.submit_session(p_attempt_id uuid, p_session jsonb)
returns setof public.attempts
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.attempts
    (id, tryout_id, title, question_ids, answers, doubtful, time_spent, used_sec)
  select
    p_attempt_id, t.id, t.title,
    array(select jsonb_array_elements_text(p_session -> 'question_ids')),
    p_session -> 'answers',
    array(select jsonb_array_elements_text(p_session -> 'doubtful')),
    p_session -> 'time_spent',
    greatest(0, t.duration_min * 60 - (p_session ->> 'remaining_sec')::double precision)
  from public.tryouts t
  where t.id = p_session ->> 'tryout_id'
  on conflict (id) do nothing;

  delete from public.cat_sessions s
  where s.user_id = (select auth.uid()) and s.tryout_id = p_session ->> 'tryout_id';

  return query select a.* from public.attempts a where a.id = p_attempt_id;
end;
$$;

-- Memindahkan progres dari localStorage. Semua masuk atau tidak sama sekali.
create function public.import_progress(p_data jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.attempts
    (tryout_id, title, question_ids, answers, doubtful, time_spent, used_sec, finished_at)
  select
    a ->> 'tryout_id', a ->> 'title',
    array(select jsonb_array_elements_text(a -> 'question_ids')),
    a -> 'answers',
    array(select jsonb_array_elements_text(a -> 'doubtful')),
    a -> 'time_spent',
    (a ->> 'used_sec')::double precision,
    (a ->> 'finished_at')::timestamptz
  from jsonb_array_elements(p_data -> 'attempts') a;

  insert into public.drill_logs (question_id, answer, answered_at)
  select d ->> 'question_id', d ->> 'answer', (d ->> 'answered_at')::timestamptz
  from jsonb_array_elements(p_data -> 'drill_logs') d;

  insert into public.bookmarks (question_id)
  select jsonb_array_elements_text(p_data -> 'bookmarks')
  on conflict do nothing;
end;
$$;

revoke execute on function public.submit_session(uuid, jsonb) from public, anon;
revoke execute on function public.import_progress(jsonb) from public, anon;
grant execute on function public.submit_session(uuid, jsonb) to authenticated;
grant execute on function public.import_progress(jsonb) to authenticated;
