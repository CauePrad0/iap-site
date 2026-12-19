-- Contribuidores recorrentes: pessoas que pediram lembretes de contribuição.
-- Só o contato do canal escolhido é guardado. Ao clicar em "parar de receber",
-- o cadastro é apagado.
create table if not exists contributors (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  channel text not null check (channel in ('email', 'whatsapp')),
  email text check (email is null or char_length(email) <= 254),
  phone text check (phone is null or phone ~ '^[0-9]{10,15}$'),
  amount_cents integer not null check (amount_cents between 100 and 100000000),
  currency text not null check (currency in ('BRL', 'USD')),
  start_date date not null,
  frequency_months smallint not null check (frequency_months in (1, 2, 3, 6, 12)),
  language text not null check (language in ('pt', 'es', 'en')),
  next_reminder_on date not null,
  last_reminded_at timestamptz,
  check ((channel = 'email' and email is not null) or (channel = 'whatsapp' and phone is not null))
);

create index if not exists contributors_next_reminder_idx on contributors (next_reminder_on);
