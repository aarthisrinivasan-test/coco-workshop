-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Departments (static, populated by app)
create table if not exists departments (
  id text primary key,
  name text not null,
  slug text unique not null,
  description text,
  color text,
  bg_color text,
  border_color text,
  icon text,
  created_at timestamptz default now()
);

-- Agents (static, populated by app)
create table if not exists agents (
  id text primary key,
  department_id text references departments(id),
  department_slug text not null,
  name text not null,
  slug text not null,
  description text,
  capabilities text[],
  status text default 'active',
  created_at timestamptz default now(),
  unique(department_slug, slug)
);

-- Agent runs (per-user usage tracking)
create table if not exists agent_runs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  agent_id text references agents(id),
  session_id uuid,
  user_prompt text not null,
  response text,
  routing_path text,
  tokens_input integer default 0,
  tokens_output integer default 0,
  cost_usd numeric(10, 6) default 0,
  duration_ms integer default 0,
  created_at timestamptz default now()
);

-- User saved agents
create table if not exists user_agents (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  agent_id text references agents(id) not null,
  added_at timestamptz default now(),
  unique(user_id, agent_id)
);

-- Nova sessions
create table if not exists nova_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text default 'New conversation',
  created_at timestamptz default now()
);

-- Row Level Security
alter table agent_runs enable row level security;
alter table user_agents enable row level security;
alter table nova_sessions enable row level security;

create policy "Users see own runs" on agent_runs
  for all using (auth.uid() = user_id);

create policy "Users see own saved agents" on user_agents
  for all using (auth.uid() = user_id);

create policy "Users see own sessions" on nova_sessions
  for all using (auth.uid() = user_id);

-- Departments and agents are public (read-only from app)
alter table departments enable row level security;
alter table agents enable row level security;

create policy "Departments are public" on departments
  for select using (true);

create policy "Agents are public" on agents
  for select using (true);

-- Analytics view
create or replace view agent_run_stats as
select
  ar.user_id,
  ar.agent_id,
  a.name as agent_name,
  a.department_slug,
  count(*) as total_runs,
  sum(ar.tokens_input + ar.tokens_output) as total_tokens,
  sum(ar.cost_usd) as total_cost,
  avg(ar.duration_ms) as avg_duration_ms,
  max(ar.created_at) as last_run_at
from agent_runs ar
left join agents a on a.id = ar.agent_id
group by ar.user_id, ar.agent_id, a.name, a.department_slug;
