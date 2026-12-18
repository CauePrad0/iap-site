-- Depoimentos anônimos (sem nome) e traduções automáticas guardadas por idioma:
-- { "en": { "message": "...", "relation": "..." }, "es": { ... } }
alter table testimonials alter column name drop not null;
alter table testimonials add column if not exists translations jsonb not null default '{}'::jsonb;
