from app.modules.categorias.service import CategoriaNoEncontrada
from app.modules.productos.models import Producto
from app.modules.productos.schemas import (
    ProductoCreate, ProductoRead, ProductosPaginados, ProductoStockUpdate, ProductoUpdate,
)
from app.modules.productos.unit_of_work import ProductoUnitOfWork


class ProductoNoEncontrado(Exception):
    pass


class ProductoService:
    def __init__(self, uow: ProductoUnitOfWork):
        self.uow = uow

    @staticmethod
    def _activo(uow, id: int, lock: bool = False) -> Producto:
        producto = uow.productos.get_by_id(id, lock=lock)
        if producto is None or not producto.activo:
            raise ProductoNoEncontrado("Producto inexistente o dado de baja")
        return producto

    @staticmethod
    def _verificar_categoria(uow, id: int) -> None:
        categoria = uow.categorias.get_by_id(id, lock=True)
        if categoria is None or not categoria.activo:
            raise CategoriaNoEncontrada("Categoría inexistente o dada de baja")

    def listar(self, skip: int, limit: int, search: str | None, categoria_id: int | None,
               disponible: bool | None) -> ProductosPaginados:
        with self.uow as uow:
            total, productos = uow.productos.search(skip, limit, search, categoria_id, disponible)
            return ProductosPaginados(total=total, items=[ProductoRead.model_validate(p) for p in productos])

    def obtener(self, id: int) -> ProductoRead:
        with self.uow as uow:
            return ProductoRead.model_validate(self._activo(uow, id))

    def crear(self, datos: ProductoCreate) -> ProductoRead:
        with self.uow as uow:
            uow.prepare_write()
            self._verificar_categoria(uow, datos.categoria_id)
            producto = uow.productos.add(Producto(**datos.model_dump()))
            return ProductoRead.model_validate(producto)

    def actualizar(self, id: int, datos: ProductoUpdate | ProductoStockUpdate) -> ProductoRead:
        with self.uow as uow:
            uow.prepare_write()
            producto = self._activo(uow, id, lock=True)
            cambios = datos.model_dump(exclude_unset=True)
            if "categoria_id" in cambios:
                self._verificar_categoria(uow, cambios["categoria_id"])
            producto.sqlmodel_update(cambios)
            return ProductoRead.model_validate(producto)

    def eliminar(self, id: int) -> None:
        with self.uow as uow:
            uow.prepare_write()
            self._activo(uow, id, lock=True).activo = False
