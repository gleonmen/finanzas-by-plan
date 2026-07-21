"""Domain enums shared across all layers."""
from enum import Enum


class TransactionType(str, Enum):
    INCOME = "INCOME"
    EXPENSE = "EXPENSE"


class Frequency(str, Enum):
    WEEKLY = "WEEKLY"
    MONTHLY = "MONTHLY"
    BIMONTHLY = "BIMONTHLY"
    QUARTERLY = "QUARTERLY"
    SEMIANNUAL = "SEMIANNUAL"
    ANNUAL = "ANNUAL"
    ONE_TIME = "ONE_TIME"


# Fixed category codes per transaction type. Categories are seeded reference
# data; this mapping lets the application validate category/type coherence.
EXPENSE_CATEGORY_CODES = (
    "HOME",
    "FOOD",
    "TRANSPORT",
    "CREDIT_DEBT",
    "ENTERTAINMENT",
    "TAXES_SCHEDULED",
    "CAR",
    "SAVINGS_INVESTMENT",
    "FAMILY",
)

INCOME_CATEGORY_CODES = (
    "SALARY",
    "RENTALS",
    "INVESTMENTS",
    "OTHER",
)

# Category code whose transactions represent savings/investment outflows.
SAVINGS_CATEGORY_CODE = "SAVINGS_INVESTMENT"
