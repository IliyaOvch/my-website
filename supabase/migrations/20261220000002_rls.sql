-- ─────────────────────────────────────────────────────────────────────────
-- Row Level Security on EVERY table.
--   Visitors (anon) and signed-in non-admins: read published content only.
--   Admins (listed in public.admins): full access.
--   inquiries + admins: no anonymous access at all.
-- Inquiry INSERTs come from the server with the service role key, which
-- bypasses RLS, so there is deliberately no public insert policy.
-- ─────────────────────────────────────────────────────────────────────────

-- Helper lives in a schema the API does NOT expose, so it can't be called over REST.
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

alter table public.projects         enable row level security;
alter table public.pricing_features enable row level security;
alter table public.inquiries        enable row level security;
alter table public.testimonials     enable row level security;
alter table public.admins           enable row level security;

-- Belt and braces: the anon role gets no table privileges beyond reading public content.
revoke all on public.inquiries from anon;
revoke all on public.admins    from anon;
revoke insert, update, delete, truncate on public.projects, public.pricing_features, public.testimonials from anon;

-- ── projects ────────────────────────────────────────────────────────────
create policy "Published projects are public"
  on public.projects for select
  to anon, authenticated
  using (is_published or (select private.is_admin()));

create policy "Admins can insert projects"
  on public.projects for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "Admins can update projects"
  on public.projects for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete projects"
  on public.projects for delete
  to authenticated
  using ((select private.is_admin()));

-- ── pricing_features ────────────────────────────────────────────────────
create policy "Published pricing is public"
  on public.pricing_features for select
  to anon, authenticated
  using (is_published or (select private.is_admin()));

create policy "Admins can insert pricing"
  on public.pricing_features for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "Admins can update pricing"
  on public.pricing_features for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete pricing"
  on public.pricing_features for delete
  to authenticated
  using ((select private.is_admin()));

-- ── testimonials ────────────────────────────────────────────────────────
create policy "Published testimonials are public"
  on public.testimonials for select
  to anon, authenticated
  using (is_published or (select private.is_admin()));

create policy "Admins can insert testimonials"
  on public.testimonials for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "Admins can update testimonials"
  on public.testimonials for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete testimonials"
  on public.testimonials for delete
  to authenticated
  using ((select private.is_admin()));

-- ── inquiries: admins only (no anon policy = no anon access) ────────────
create policy "Admins can read inquiries"
  on public.inquiries for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins can update inquiries"
  on public.inquiries for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete inquiries"
  on public.inquiries for delete
  to authenticated
  using ((select private.is_admin()));

-- ── admins: a signed-in user may only see their OWN row ─────────────────
-- (Adding/removing admins is done in the Supabase dashboard / SQL editor.)
create policy "Users can see their own admin row"
  on public.admins for select
  to authenticated
  using (user_id = (select auth.uid()));
