from sqlmodel import Field, SQLModel

from app.core.schemas import ActualizacionParcial


class CategoriaCreate(SQLModel):
    nombre: str = Field(min_length=2, max_length=100)
    descripcion: str | None = None


class CategoriaUpdate(ActualizacionParcial):
    campos_anulables = frozenset({"descripcion"})
    nombre: str | None = Field(default=None, min_length=2, max_length=100)
    descripcion: str | None = None


class CategoriaRead(CategoriaCreate):
    id: int
    activo: bool
