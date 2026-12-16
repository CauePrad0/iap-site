-- Administradores convidados entram com uma senha provisória e precisam
-- criar a própria senha no primeiro acesso.
alter table admins add column if not exists must_change_password boolean not null default false;
