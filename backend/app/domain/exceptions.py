"""Domain-level exceptions, mapped to HTTP responses at the interface layer."""


class DomainError(Exception):
    """Base class for expected, business-rule errors."""


class NotFoundError(DomainError):
    """A requested entity does not exist."""


class ValidationError(DomainError):
    """A business rule was violated (e.g. category/type mismatch)."""
