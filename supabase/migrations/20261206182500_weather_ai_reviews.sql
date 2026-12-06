alter table public.weather_attempts
  add column ai_reviews jsonb not null default '{}';
