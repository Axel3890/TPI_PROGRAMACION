from sqlmodel import select

from app.core.base_repository import BaseRepository
from app.modules.categorias.models import Categoria


class CategoriaRepository(BaseRepository[Categoria]):
    model = Categoria

    def get_by_nombre(self, nombre: str) -> Categoria | None:
        return self.session.exec(select(Categoria).where(Categoria.nombre == nombre)).first()

    def listar_activas(self) -> list[Categoria]:
        consulta = select(Categoria).where(Categoria.activo).order_by(Categoria.id)
        return list(self.session.exec(consulta).all())
