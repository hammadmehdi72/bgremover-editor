-- Run this in the Supabase SQL editor for your project.

create table if not exists public.conversions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  original_path text not null,
  processed_path text not null,
  original_url text not null,
  processed_url text not null,
  created_at timestamptz not null default now()
);

alter table public.conversions enable row level security;

create policy "Users can view their own conversions"
  on public.conversions for select
  using (auth.uid() = user_id);

create policy "Users can insert their own conversions"
  on public.conversions for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own conversions"
  on public.conversions for delete
  using (auth.uid() = user_id);

-- Storage bucket for original + processed images.
insert into storage.buckets (id, name, public)
values ('conversions', 'conversions', true)
on conflict (id) do nothing;

create policy "Users can upload to their own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'conversions'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can read their own files"
  on storage.objects for select
  using (
    bucket_id = 'conversions'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Public can view conversion images"
  on storage.objects for select
  using (bucket_id = 'conversions');

create policy "Users can delete their own files"
  on storage.objects for delete
  using (
    bucket_id = 'conversions'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
