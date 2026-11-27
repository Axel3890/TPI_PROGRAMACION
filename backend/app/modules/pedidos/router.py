from contextlib import contextmanager

from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.deps import get_current_active_user, require_role
from app.core.http import errores
from app.modules.pedidos.schemas import CambioEstado, Estado, PedidoCreate, PedidoRead, PedidosPaginados, ResumenPedidos
from app.modules.pedidos.service import PedidoAjeno, PedidoNoEncontrado, PedidoService, ReglaPedido
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork
from app.modules.productos.service import ProductoNoEncontrado
from app.modules.usuarios.schemas import UserPublic

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])
admin = [Depends(require_role(["admin"]))]


def get_pedido_service() -> PedidoService:
    return PedidoService(PedidoUnitOfWork())


@contextmanager
def errores_pedido():
    try:
        yield
    except (PedidoNoEncontrado, ProductoNoEncontrado) as exc:
        raise HTTPException(404, str(exc)) from exc
    except PedidoAjeno as exc:
        raise HTTPException(403, str(exc)) from exc
    except ReglaPedido as exc:
        raise HTTPException(400, str(exc)) from exc


@router.post("", status_code=201, response_model=PedidoRead,
             responses=errores(400, 401, 404))
def crear(datos: PedidoCreate, usuario: UserPublic = Depends(get_current_active_user),
          service: PedidoService = Depends(get_pedido_service)):
    with errores_pedido():
        return service.crear(datos, usuario.id)


@router.get("", response_model=PedidosPaginados,
            responses=errores(400, 401))
def listar(skip: int = Query(0, ge=0), limit: int = Query(20, ge=1, le=100), estado: Estado | None = None, propios: bool = False,
           usuario: UserPublic = Depends(get_current_active_user), service: PedidoService = Depends(get_pedido_service)):
    return service.listar(usuario, estado, skip, limit, propios)


@router.get("/resumen", response_model=ResumenPedidos, dependencies=admin,
            responses=errores(400, 401, 403))
def resumen(service: PedidoService = Depends(get_pedido_service)):
    return service.resumen()


@router.get("/{id}", response_model=PedidoRead,
            responses=errores(400, 401, 403, 404))
def obtener(id: int, usuario: UserPublic = Depends(get_current_active_user),
            service: PedidoService = Depends(get_pedido_service)):
    with errores_pedido():
        return service.obtener(id, usuario)


@router.patch("/{id}/estado", response_model=PedidoRead, dependencies=admin,
              responses=errores(400, 401, 403, 404))
def cambiar_estado(id: int, datos: CambioEstado, service: PedidoService = Depends(get_pedido_service)):
    with errores_pedido():
        return service.cambiar_estado(id, datos.estado)


@router.patch("/{id}/cancelar", response_model=PedidoRead,
              responses=errores(400, 401, 403, 404))
def cancelar(id: int, usuario: UserPublic = Depends(get_current_active_user),
             service: PedidoService = Depends(get_pedido_service)):
    with errores_pedido():
        return service.cambiar_estado(id, "CANCELADO", propietario_id=usuario.id)
