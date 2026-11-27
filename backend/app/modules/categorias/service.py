from sqlalchemy.exc import IntegrityError

from app.modules.categorias.models import Categoria
from app.modules.categorias.schemas import CategoriaCreate, CategoriaRead, CategoriaUpdate
from app.modules.categorias.unit_of_work import CategoriaUnitOfWork


class CategoriaNoEncontrada(Exception):
    pass


class NombreDuplicado(Exception):
    pass


class CategoriaService:
    def __init__(self, uow: CategoriaUnitOfWork):
        self.uow = uow

    def listar(self) -> list[CategoriaRead]:
        with self.uow as uow:
            return [CategoriaRead.model_validate(c) for c in uow.categorias.listar_activas()]

    @staticmethod
    def _activa(uow, id: int, lock: bool = False) -> Categoria:
        categoria = uow.categorias.get_by_id(id, lock=lock)
        if categoria is None or not categoria.activo:
            raise CategoriaNoEncontrada("Categoría inexistente o dada de baja")
        return categoria

    def obtener(self, id: int) -> CategoriaRead:
        with self.uow as uow:
            return CategoriaRead.model_validate(self._activa(uow, id))

    def crear(self, datos: CategoriaCreate) -> CategoriaRead:
        try:
            with self.uow as uow:
                uow.prepare_write()
                if uow.categorias.get_by_nombre(datos.nombre):
                    raise NombreDuplicado("El nombre de la categoría ya existe")
                categoria = uow.categorias.add(Categoria(**datos.model_dump()))
                return CategoriaRead.model_validate(categoria)
        except IntegrityError as exc:
            raise NombreDuplicado("El nombre de la categoría ya existe") from exc

    def actualizar(self, id: int, datos: CategoriaUpdate) -> CategoriaRead:
        try:
            with self.uow as uow:
                uow.prepare_write()
                categoria = self._activa(uow, id, lock=True)
                if datos.nombre is not None and datos.nombre != categoria.nombre:
                    if uow.categorias.get_by_nombre(datos.nombre):
                        raise NombreDuplicado("El nombre de la categoría ya existe")
                categoria.sqlmodel_update(datos.model_dump(exclude_unset=True))
                return CategoriaRead.model_validate(categoria)
        except IntegrityError as exc:
            raise NombreDuplicado("El nombre de la categoría ya existe") from exc

    def eliminar(self, id: int) -> None:
        with self.uow as uow:
            uow.prepare_write()
            self._activa(uow, id, lock=True).activo = False
