-- Seed the fixed categories. Codes are in English; Spanish labels live in the
-- frontend i18n dictionary (keyed by code). Idempotent via ON CONFLICT.

insert into categories (code, transaction_type, sort_order) values
    -- Expense categories
    ('HOME',               'EXPENSE', 1),
    ('FOOD',               'EXPENSE', 2),
    ('TRANSPORT',          'EXPENSE', 3),
    ('CREDIT_DEBT',        'EXPENSE', 4),
    ('ENTERTAINMENT',      'EXPENSE', 5),
    ('TAXES_SCHEDULED',    'EXPENSE', 6),
    ('CAR',                'EXPENSE', 7),
    ('SAVINGS_INVESTMENT', 'EXPENSE', 8),
    ('FAMILY',             'EXPENSE', 9),
    -- Income categories
    ('SALARY',             'INCOME',  1),
    ('RENTALS',            'INCOME',  2),
    ('INVESTMENTS',        'INCOME',  3),
    ('OTHER',              'INCOME',  4)
on conflict (code) do nothing;
