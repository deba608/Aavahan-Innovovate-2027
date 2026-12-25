-- Everything lives in its own schema, so hosted Postgres services that expose "public" over the web cannot reach it.
create schema if not exists fest;
set search_path to fest;

create table if not exists settings (key text primary key, value jsonb not null);
create table if not exists assets (name text primary key, type text not null, data bytea not null, updated_at timestamptz not null default now());

create table if not exists users (
  id bigint generated always as identity primary key,
  email text not null unique check (email = lower(email)),
  name text, phone text, college text, roll_no text,
  is_suiit boolean not null default false,
  role text not null default 'student' check (role in ('student', 'desk', 'coordinator', 'admin')),
  created_at timestamptz not null default now());
create table if not exists sessions (token_hash text primary key, user_id bigint not null references users on delete cascade, expires_at timestamptz not null);
create index if not exists sessions_user on sessions (user_id);
create table if not exists login_codes (
  id bigint generated always as identity primary key, email text not null, code_hash text not null,
  attempts int not null default 0, used boolean not null default false, expires_at timestamptz not null, created_at timestamptz not null default now());
create index if not exists login_codes_email on login_codes (email, created_at desc);

create table if not exists events (
  id bigint generated always as identity primary key,
  slug text not null unique, name text not null, kingdom text not null check (kingdom in ('aavahan', 'innovovate')),
  grp text not null, group_name text not null, position int not null default 0,
  status text not null default 'soon' check (status in ('soon', 'open', 'closed', 'hidden')),
  suiit_only boolean not null, team_min int not null default 1 check (team_min >= 1), team_max int not null default 1, seats int check (seats > 0),
  fee_suiit int not null default 0 check (fee_suiit >= 0), fee_outside int not null default 0 check (fee_outside >= 0),
  description text, rules text, prize text, venue text, coordinator text, coordinator_phone text, starts_at timestamptz, ends_at timestamptz,
  check (team_max >= team_min), check (ends_at is null or starts_at is null or ends_at > starts_at));
create table if not exists event_coordinators (event_id bigint not null references events on delete cascade, user_id bigint not null references users on delete cascade, primary key (event_id, user_id));
create index if not exists event_coordinators_user on event_coordinators (user_id);

create table if not exists registrations (
  id bigint generated always as identity primary key,
  event_id bigint not null references events, leader_id bigint not null references users, team_name text, invite_code text not null unique,
  status text not null default 'forming' check (status in ('forming', 'payment', 'checking', 'confirmed', 'cancelled', 'expired')),
  hold_until timestamptz, created_at timestamptz not null default now());
create index if not exists registrations_event on registrations (event_id, status);
create index if not exists registrations_leader on registrations (leader_id);
create index if not exists registrations_hold on registrations (hold_until) where status = 'payment';
create table if not exists members (
  registration_id bigint not null references registrations on delete cascade, user_id bigint not null references users, event_id bigint not null references events,
  active boolean not null default true, pass_token text unique, checked_in_at timestamptz, checked_in_by bigint references users, primary key (registration_id, user_id));
-- One student, one team per event. The database enforces it even if two requests arrive together.
create unique index if not exists members_one_team on members (event_id, user_id) where active;
create index if not exists members_user on members (user_id);

create table if not exists orders (
  id bigint generated always as identity primary key, code text not null unique, user_id bigint not null references users,
  kind text not null check (kind in ('event', 'shirt')), registration_id bigint unique references registrations, size text, amount int not null check (amount > 0),
  status text not null default 'due' check (status in ('due', 'checking', 'paid', 'ready', 'collected', 'cancelled', 'refund_due', 'refunded')),
  pickup_token text unique, created_at timestamptz not null default now(), check ((kind = 'event') = (registration_id is not null)), check ((kind = 'shirt') = (size is not null)));
create index if not exists orders_user on orders (user_id);
create index if not exists orders_kind on orders (kind, status);
create table if not exists payments (
  id bigint generated always as identity primary key, order_id bigint not null references orders, utr text not null, image bytea not null, image_type text not null,
  status text not null default 'checking' check (status in ('checking', 'approved', 'rejected')), reason text, reviewed_by bigint references users, reviewed_at timestamptz, created_at timestamptz not null default now());
-- A transaction ID can only back one live payment.
create unique index if not exists payments_utr on payments (utr) where status <> 'rejected';
create unique index if not exists payments_one_open on payments (order_id) where status = 'checking';
create index if not exists payments_order on payments (order_id);
create index if not exists payments_queue on payments (created_at) where status = 'checking';

create table if not exists mail (id bigint generated always as identity primary key, recipient text not null, subject text not null, body text not null, tries int not null default 0, sent_at timestamptz, created_at timestamptz not null default now());
create index if not exists mail_waiting on mail (id) where sent_at is null;
create table if not exists activity (id bigint generated always as identity primary key, actor_id bigint references users, action text not null, target text, detail text, at timestamptz not null default now());
create index if not exists activity_at on activity (at desc);
