from datetime import datetime, date, timedelta
import json
from typing import Optional
from app.extensions import db


DATE_FORMATS = [
    # Full month / abbreviated month
    "%B %Y",           # January 2025
    "%b %Y",           # Jan 2025
    "%B %d, %Y",       # January 15, 2025
    "%b %d, %Y",       # Jan 15, 2025

    # ISO formats
    "%Y-%m-%d",        # 2025-01-15
    "%Y/%m/%d",        # 2025/01/15

    # Common numeric formats
    "%d-%m-%Y",        # 15-01-2025
    "%d/%m/%Y",        # 15/01/2025
    "%m-%d-%Y",        # 01-15-2025
    "%m/%d/%Y",        # 01/15/2025

    # Datetime formats
    "%Y-%m-%d %H:%M:%S",
    "%Y-%m-%d %H:%M",
    "%d/%m/%Y %H:%M:%S",
    "%d/%m/%Y %H:%M",

    # ISO datetime
    "%Y-%m-%dT%H:%M:%S",
    "%Y-%m-%dT%H:%M:%S.%f",
]

def _parse_epoch(value: float) -> Optional[date]:
    """Interpret a numeric timestamp as seconds or milliseconds since epoch."""
    try:
        # Values above this threshold are almost certainly milliseconds, not seconds
        if abs(value) > 1e12:
            value = value / 1000
        return datetime.utcfromtimestamp(value).date()
    except (ValueError, OverflowError, OSError):
        return None


def parse_date(value) -> Optional[date]:
    """
    Convert a value containing a common date format into datetime.date.

    Examples:
        parse_date("January 2025")       -> 2025-01-01
        parse_date("Jan 2025")           -> 2025-01-01
        parse_date("2025-01-15")         -> 2025-01-15
        parse_date("15/01/2025")         -> 2025-01-15
        parse_date("January 15, 2025")   -> 2025-01-15

    Returns:
        datetime.date if parsing succeeds, otherwise None.
    """

    if value is None:
        return None

    # Already a date
    if isinstance(value, date) and not isinstance(value, datetime):
        return value

    # datetime
    if isinstance(value, datetime):
        return value.date()
    
    # Numeric epoch timestamp (seconds or milliseconds since epoch)
    if isinstance(value, (int, float)):
        print(f"Parsing numeric epoch timestamp: {value}")
        return _parse_epoch(value)

    # Convert to string
    value = str(value).strip()

    if not value:
        return None

    # Try known formats
    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(value, fmt).date()
        except ValueError:
            continue

    return None



def get_period_start(value) -> Optional[date]:
    """
    Convert a value containing a common date format into the start date of the period.

    Examples:
        get_period_start("January 2025")       -> 2025-01-01
        get_period_start("Jan 2025")           -> 2025-01-01
        get_period_start("2025-01-15")         -> 2025-01-15
        get_period_start("15/01/2025")         -> 2025-01-15
        get_period_start("January 15, 2025")   -> 2025-01-15

    Returns:
        datetime.date if parsing succeeds, otherwise None.
    """
    return parse_date(value)



def get_period_end(value) -> Optional[date]:
    """
    Convert a value containing a common date format into the end date of the period.

    Examples:
        get_period_end("January 2025")       -> 2025-01-31
        get_period_end("Jan 2025")           -> 2025-01-31
        get_period_end("2025-01-15")         -> 2025-01-15
        get_period_end("15/01/2025")         -> 2025-01-15
        get_period_end("January 15, 2025")   -> 2025-01-15

    Returns:
        datetime.date if parsing succeeds, otherwise None.
    """
    dt = parse_date(value)
    if dt is None:
        return None
    if dt.day == 1 and dt.month != 12:
        # If only month and year are provided, return the last day of the month
        next_month = dt.replace(day=28) + timedelta(days=4)  # this will never fail
        return next_month - timedelta(days=next_month.day)
    return dt


def get_organisation_unit_id(value) -> Optional[int]:
    """
    Convert a value representing an organisation unit into its corresponding ID.

    Examples:
        get_organisation_unit_id("Unit A") -> 1
        get_organisation_unit_id("Unit B") -> 2

    Returns:
        int if the organisation unit exists, otherwise None.
    """
    if value is None:
        return None

    from .models import OrganisationUnit
    org_unit = db.session.query(OrganisationUnit).filter_by(organisation_unit_code=value).first()
    return org_unit.id if org_unit else None





VALUES_TABLE = "data_values"
ELEMENT_COL = "element_id"
VALUE_COL = "value"
ALLOWED_OPERATORS = {"+", "-", "*", "/", "(", ")"}

def q(text):
    """Escape a string for a SQL literal."""
    return str(text).replace("'", "''")


def blocks_to_sql(blocks):
    """Turn a list of blocks into one SQL arithmetic expression."""
    parts = []
    for b in blocks:
        btype, val, label = b.get("type"), str(b.get("value", "")).strip(), b.get("label")
        if btype == "element":
            parts.append(f"'{label}'")
        elif btype == "operator":
            if val not in ALLOWED_OPERATORS:
                raise ValueError(f"Unsupported operator: {val!r}")
            parts.append(val)
        elif btype in ("number", "constant"):
            parts.append(str(float(val)).rstrip("0").rstrip("."))
        else:
            raise ValueError(f"Unknown block type: {btype!r}")
    return " ".join(parts)


def indicator_to_sql(indicator):
    num = blocks_to_sql(indicator.numerator)
    den = blocks_to_sql(indicator.denominator)
    factor = indicator.factor or "1"

    return (f'(({num}) / NULLIF(({den}), 0) * {factor}.0)')
 

def element_ids(indicator):
    ids = set()
    for col in ("numerator", "denominator"):
        for b in getattr(indicator, col):
            if b.get("type") == "element":
                ids.add(int(b["value"]))
    return sorted(ids)