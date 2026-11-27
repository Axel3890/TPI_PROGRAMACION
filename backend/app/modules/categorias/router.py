from fastapi import APIRouter, Depends, HTTPException, Response

from app.core.deps import require_role
from app.core.http import errores
from app.modules.categorias.schemas import CategoriaCreate, CategoriaRead, CategoriaUpdate
from app.modules.categorias.service import CategoriaNoEncontrada, CategoriaService, NombreDuplicado
from app.modules.categorias.unit_of_work import CategoriaUnitOfWork

router = APIRouter(prefix="/categorias", tags=["Categorías"])
admin = [Depends(require_role(["admin"]))]


def get_categoria_service() -> CategoriaService:
    return CategoriaService(CategoriaUnitOfWork())


@router.get("", response_model=list[CategoriaRead])
def listar(service: CategoriaService = Depends(get_categoria_service)):
    return service.listar()


@router.get("/{id}", response_model=CategoriaRead,
            responses=errores(404))
def obtener(id: int, service: CategoriaService = Depends(get_categoria_service)):
    try:
        return service.obtener(id)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(404, str(exc)) from exc


@router.post("", status_code=201, response_model=CategoriaRead, dependencies=admin,
             responses=errores(400, 401, 403, 409))
def crear(datos: CategoriaCreate, service: CategoriaService = Depends(get_categoria_service)):
    try:
        return service.crear(datos)
    except NombreDuplicado as exc:
        raise HTTPException(409, str(exc)) from exc


@router.put("/{id}", response_model=CategoriaRead, dependencies=admin,
            responses=errores(400, 401, 403, 404, 409))
def actualizar(id: int, datos: CategoriaUpdate, service: CategoriaService = Depends(get_categoria_service)):
    try:
        return service.actualizar(id, datos)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(404, str(exc)) from exc
    except NombreDuplicado as exc:
        raise HTTPException(409, str(exc)) from exc


@router.delete("/{id}", status_code=204, response_class=Response, dependencies=admin,
               responses=errores(400, 401, 403, 404))
def eliminar(id: int, service: CategoriaService = Depends(get_categoria_service)):
    try:
        service.eliminar(id)
        return Response(status_code=204)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(404, str(exc)) from exc
