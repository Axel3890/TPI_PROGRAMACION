from fastapi import APIRouter, Depends, HTTPException, Query, Response

from app.core.deps import require_role
from app.core.http import errores
from app.modules.categorias.service import CategoriaNoEncontrada
from app.modules.productos.schemas import (
    ProductoCreate, ProductoRead, ProductosPaginados, ProductoStockUpdate, ProductoUpdate,
)
from app.modules.productos.service import ProductoNoEncontrado, ProductoService
from app.modules.productos.unit_of_work import ProductoUnitOfWork

router = APIRouter(prefix="/productos", tags=["Productos"])
admin = [Depends(require_role(["admin"]))]


def get_producto_service() -> ProductoService:
    return ProductoService(ProductoUnitOfWork())


@router.get("", response_model=ProductosPaginados)
def listar(skip: int = Query(0, ge=0), limit: int = Query(20, ge=1, le=100),
           search: str | None = None, categoria_id: int | None = None, disponible: bool | None = None,
           service: ProductoService = Depends(get_producto_service)):
    return service.listar(skip, limit, search, categoria_id, disponible)


@router.get("/{id}", response_model=ProductoRead,
            responses=errores(404))
def obtener(id: int, service: ProductoService = Depends(get_producto_service)):
    try:
        return service.obtener(id)
    except ProductoNoEncontrado as exc:
        raise HTTPException(404, str(exc)) from exc


@router.post("", status_code=201, response_model=ProductoRead, dependencies=admin,
             responses=errores(400, 401, 403, 404))
def crear(datos: ProductoCreate, service: ProductoService = Depends(get_producto_service)):
    try:
        return service.crear(datos)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(404, str(exc)) from exc


@router.put("/{id}", response_model=ProductoRead, dependencies=admin,
            responses=errores(400, 401, 403, 404))
def actualizar(id: int, datos: ProductoUpdate, service: ProductoService = Depends(get_producto_service)):
    try:
        return service.actualizar(id, datos)
    except (ProductoNoEncontrado, CategoriaNoEncontrada) as exc:
        raise HTTPException(404, str(exc)) from exc


@router.patch("/{id}/stock", response_model=ProductoRead, dependencies=admin,
              responses=errores(400, 401, 403, 404))
def actualizar_stock(id: int, datos: ProductoStockUpdate, service: ProductoService = Depends(get_producto_service)):
    try:
        return service.actualizar(id, datos)
    except ProductoNoEncontrado as exc:
        raise HTTPException(404, str(exc)) from exc


@router.delete("/{id}", status_code=204, response_class=Response, dependencies=admin,
               responses=errores(400, 401, 403, 404))
def eliminar(id: int, service: ProductoService = Depends(get_producto_service)):
    try:
        service.eliminar(id)
        return Response(status_code=204)
    except ProductoNoEncontrado as exc:
        raise HTTPException(404, str(exc)) from exc
