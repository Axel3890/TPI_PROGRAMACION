from sqlalchemy.orm import selectinload
from sqlmodel import func, select

from app.core.base_repository import BaseRepository
from app.modules.productos.models import Producto


class ProductoRepository(BaseRepository[Producto]):
    model = Producto

    def search(self, skip: int, limit: int, search: str | None,
               categoria_id: int | None, disponible: bool | None) -> tuple[int, list[Producto]]:
        filtros = [Producto.activo]
        if search:
            filtros.append(Producto.nombre.icontains(search, autoescape=True))
        if categoria_id is not None:
            filtros.append(Producto.categoria_id == categoria_id)
        if disponible is not None:
            filtros.append(Producto.disponible == disponible)

        total = self.session.exec(select(func.count()).select_from(Producto).where(*filtros)).one()
        consulta = (select(Producto).where(*filtros).options(selectinload(Producto.categoria))
                    .order_by(Producto.id).offset(skip).limit(limit))
        return total, list(self.session.exec(consulta).all())
