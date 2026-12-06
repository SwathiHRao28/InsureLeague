-- ============================================================================
-- InsureLeague — Blog posts written from the admin portal (/admin/blogs)
-- Run this in the Supabase SQL editor after 0003_callback_date.sql.
-- ============================================================================

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 3 and 200),
  excerpt text check (excerpt is null or char_length(excerpt) <= 300),
  content text not null check (char_length(content) between 1 and 50000),
  cover_image_url text,
  image_urls text[] not null default '{}',
  published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blog_posts_published_at on public.blog_posts (published, published_at desc);

drop trigger if exists trg_blog_posts_updated_at on public.blog_posts;
create trigger trg_blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

alter table public.blog_posts enable row level security;
-- Deny-all by default: the public site reads and the admin portal writes through the
-- service-role client on the server only.

-- ----------------------------------------------------------------------------
-- Storage bucket for blog photos.
-- Public = anyone can VIEW a photo by its URL (needed to show it on the site).
-- Nobody can upload with the public key: uploads only work with a one-time signed
-- upload URL that the server hands to a logged-in admin.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog-images', 'blog-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
