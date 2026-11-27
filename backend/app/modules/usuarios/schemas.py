from datetime import datetime
from typing import Literal

from sqlmodel import SQLModel


class UserPublic(SQLModel):
    id: int
    username: str
    full_name: str
    email: str
    role: Literal["user", "admin"]
    disabled: bool
    created_at: datetime
