-- ============================================================================
-- UKHE Global LLC / Thornfield — Full Website & Multi-Site CMS Schema
-- Paste and run this script once in Supabase -> SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Managed Websites Table (Compatible with multi-site CMS)
create table if not exists public.websites (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  domain text unique,
  name text not null,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Section-by-Section Content Table (Hero, Reasons, Orbit/Marquee, Services, FAQs)
create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  site_slug text not null references public.websites(slug) on delete cascade,
  section_key text not null, -- 'hero', 'reasons', 'orbit_marquee', 'services', 'faqs', 'settings'
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (site_slug, section_key)
);

-- 3. Wholesale Catalog Products Table
create table if not exists public.products (
  id text primary key,
  site_slug text not null default 'ukhegloballlc',
  name text not null,
  category text not null,
  moq text not null,
  wholesale_price numeric(10, 2) not null,
  msrp numeric(10, 2) not null,
  image_src text not null,
  description text not null,
  tagline_top text,
  tagline_bottom text,
  highlights jsonb not null default '[]'::jsonb,
  tiers jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 4. Contact & Wholesale Quote Inquiries Table
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  site_slug text not null default 'ukhegloballlc',
  name text not null,
  email text not null,
  topic text not null default 'Wholesale Inquiry',
  message text not null default '',
  status text not null default 'New' check (status in ('New', 'Reviewed')),
  created_at timestamptz not null default now()
);

-- Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_websites_updated_at on public.websites;
create trigger trg_websites_updated_at
  before update on public.websites
  for each row execute function public.set_updated_at();

drop trigger if exists trg_site_content_updated_at on public.site_content;
create trigger trg_site_content_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Enable RLS
alter table public.websites enable row level security;
alter table public.site_content enable row level security;
alter table public.products enable row level security;
alter table public.inquiries enable row level security;

-- Public Read Policies
drop policy if exists "Public read websites" on public.websites;
create policy "Public read websites" on public.websites for select using (true);

drop policy if exists "Public read site_content" on public.site_content;
create policy "Public read site_content" on public.site_content for select using (true);

drop policy if exists "Public read products" on public.products;
create policy "Public read products" on public.products for select using (true);

-- Public Inquiry Submission (Contact Form)
drop policy if exists "Public insert inquiries" on public.inquiries;
create policy "Public insert inquiries" on public.inquiries for insert with check (true);

-- Authenticated Admin Full Access
drop policy if exists "Auth full websites" on public.websites;
create policy "Auth full websites" on public.websites for all to authenticated using (true) with check (true);

drop policy if exists "Auth full site_content" on public.site_content;
create policy "Auth full site_content" on public.site_content for all to authenticated using (true) with check (true);

drop policy if exists "Auth full products" on public.products;
create policy "Auth full products" on public.products for all to authenticated using (true) with check (true);

drop policy if exists "Auth full inquiries" on public.inquiries;
create policy "Auth full inquiries" on public.inquiries for all to authenticated using (true) with check (true);

-- ============================================================================
-- Seed Default Data for UKHE Global LLC (ukhegloballlc.com)
-- ============================================================================

insert into public.websites (slug, domain, name, config)
values (
  'ukhegloballlc',
  'ukhegloballlc.com',
  'UKHE Global LLC',
  '{
    "companyName": "UKHE Global LLC",
    "email": "info@ukhegloballlc.com",
    "phonePrimary": "+966 50 9592864",
    "heroTitle": "The skin remembers what the body forgets."
  }'::jsonb
)
on conflict (slug) do nothing;

insert into public.products (id, site_slug, name, category, moq, wholesale_price, msrp, image_src, description, sort_order)
values
  ('thornfield-cream', 'ukhegloballlc', 'Thornfield Body Cream', 'Skincare', 'MOQ 12 units', 22.00, 54.00, '/images/thornfield-jar.png', 'Wildcrafted botanicals and rich shea butter in recyclable apothecary glass.', 1),
  ('headphones', 'ukhegloballlc', 'Studio Wireless Headphones', 'Audio & Tech', 'Min 24 units', 48.00, 129.00, '/images/wholesale/headphones.png', 'Popular wireless headphones with strong profit margins and year-round Amazon demand.', 2),
  ('watch', 'ukhegloballlc', 'Heritage Leather Watch', 'Accessories', 'MOQ 20 units', 36.50, 95.00, '/images/wholesale/smartwatch.png', 'Brushed alloy case with full-grain leather strap.', 3),
  ('sunglasses', 'ukhegloballlc', 'Classic Matte Sunglasses', 'Accessories', 'MOQ 36 units', 16.00, 45.00, '/images/wholesale/sunglasses.png', 'Polarized UV400 lenses with cellulose acetate frame.', 4),
  ('sneakers', 'ukhegloballlc', 'Court Edition Sneakers', 'Footwear', 'MOQ 18 units', 52.00, 135.00, '/images/wholesale/sneaker.png', 'Full-grain leather uppers over cushioned natural rubber cupsole.', 5),
  ('speaker', 'ukhegloballlc', 'Echo Smart Speaker', 'Audio & Tech', 'MOQ 15 units', 34.00, 89.00, '/images/wholesale/tumbler.png', '360-degree room-filling acoustics with minimalist fabric wrap.', 6)
on conflict (id) do nothing;
