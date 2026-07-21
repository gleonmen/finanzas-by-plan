-- Initial schema for the personal finance app.
-- All identifiers are in English. User-facing labels live in the frontend i18n layer.

create extension if not exists pgcrypto;

-- Reusable trigger to keep updated_at fresh on every row update.
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ---------------------------------------------------------------------------
-- categories: fixed reference data (seeded, not user-editable).
-- ---------------------------------------------------------------------------
create table if not exists categories (
    id               uuid primary key default gen_random_uuid(),
    code             text not null unique,
    transaction_type text not null check (transaction_type in ('INCOME', 'EXPENSE')),
    sort_order       integer not null default 0,
    -- Composite unique key lets child tables enforce that a category
    -- belongs to the declared transaction_type via a composite FK.
    unique (id, transaction_type)
);

-- ---------------------------------------------------------------------------
-- transaction_templates: the user-configured "types" (plantillas).
-- ---------------------------------------------------------------------------
create table if not exists transaction_templates (
    id               uuid primary key default gen_random_uuid(),
    transaction_type text not null check (transaction_type in ('INCOME', 'EXPENSE')),
    category_id      uuid not null,
    name             varchar(159) not null,
    is_essential     boolean,
    default_amount   numeric(14, 2) not null check (default_amount > 0),
    frequency        text not null check (frequency in
                        ('WEEKLY', 'MONTHLY', 'BIMONTHLY', 'QUARTERLY',
                         'SEMIANNUAL', 'ANNUAL', 'ONE_TIME')),
    is_active        boolean not null default true,
    created_at       timestamptz not null default now(),
    updated_at       timestamptz not null default now(),
    -- Category must belong to the same transaction_type.
    foreign key (category_id, transaction_type)
        references categories (id, transaction_type),
    -- Expenses must declare essential/non-essential; incomes must not.
    constraint essential_only_for_expense check (
        (transaction_type = 'EXPENSE' and is_essential is not null)
        or (transaction_type = 'INCOME' and is_essential is null)
    )
);

create index if not exists idx_templates_type on transaction_templates (transaction_type);
create index if not exists idx_templates_active on transaction_templates (is_active);

create trigger trg_templates_updated_at
    before update on transaction_templates
    for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- transactions: monthly movements. Category/type/name/essential/frequency are
-- snapshotted from the template so historical reports stay correct even if the
-- template later changes or is deactivated.
-- ---------------------------------------------------------------------------
create table if not exists transactions (
    id               uuid primary key default gen_random_uuid(),
    template_id      uuid references transaction_templates (id) on delete set null,
    transaction_type text not null check (transaction_type in ('INCOME', 'EXPENSE')),
    category_id      uuid not null,
    name             varchar(159) not null,
    is_essential     boolean,
    frequency        text not null check (frequency in
                        ('WEEKLY', 'MONTHLY', 'BIMONTHLY', 'QUARTERLY',
                         'SEMIANNUAL', 'ANNUAL', 'ONE_TIME')),
    amount           numeric(14, 2) not null check (amount > 0),
    period_year      integer not null check (period_year between 2000 and 2100),
    period_month     integer not null check (period_month between 1 and 12),
    created_at       timestamptz not null default now(),
    updated_at       timestamptz not null default now(),
    foreign key (category_id, transaction_type)
        references categories (id, transaction_type),
    constraint tx_essential_only_for_expense check (
        (transaction_type = 'EXPENSE' and is_essential is not null)
        or (transaction_type = 'INCOME' and is_essential is null)
    )
);

create index if not exists idx_transactions_period on transactions (period_year, period_month);
create index if not exists idx_transactions_type on transactions (transaction_type);
create index if not exists idx_transactions_category on transactions (category_id);

create trigger trg_transactions_updated_at
    before update on transactions
    for each row execute function set_updated_at();
