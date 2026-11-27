from datetime import datetime, timezone


def utc_now() -> datetime:
    """Las fechas de la aplicación se almacenan en UTC."""
    return datetime.now(timezone.utc)
