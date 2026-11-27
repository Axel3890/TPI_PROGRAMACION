from pydantic import FiniteFloat
from sqlmodel import Field, SQLModel

from app.core.schemas import ActualizacionParcial
from app.modules.categorias.schemas import CategoriaRead


class ProductoCreate(SQLModel):
    categoria_id: int
    nombre: str = Field(min_length=1)
    descripcion: str | None = None
    precio_base: FiniteFloat = Field(ge=0)
    imagen_url: str | None = None
    stock: int = Field(default=0, ge=0)
    disponible: bool = True


class ProductoUpdate(ActualizacionParcial):
    campos_anulables = frozenset({"descripcion", "imagen_url"})
    categoria_id: int | None = None
    nombre: str | None = Field(default=None, min_length=1)
    descripcion: str | None = None
    precio_base: FiniteFloat | None = Field(default=None, ge=0)
    imagen_url: str | None = None
    stock: int | None = Field(default=None, ge=0)
    disponible: bool | None = None


class ProductoStockUpdate(SQLModel):
    stock: int = Field(ge=0)
    disponible: bool


class ProductoRead(ProductoCreate):
    id: int
    activo: bool
    categoria: CategoriaRead


class ProductosPaginados(SQLModel):
    total: int
    items: list[ProductoRead]
