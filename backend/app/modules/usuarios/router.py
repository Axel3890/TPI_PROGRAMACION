from fastapi import APIRouter, Depends

from app.core.deps import require_role
from app.core.http import errores
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import UsuarioService
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork

router = APIRouter(prefix="/admin/usuarios", tags=["Usuarios"])
solo_admin = require_role(["admin"])


def get_usuario_service() -> UsuarioService:
    return UsuarioService(UsuarioUnitOfWork())


@router.get("", response_model=list[UserPublic], dependencies=[Depends(solo_admin)],
            responses=errores(400, 401, 403))
def listar(service: UsuarioService = Depends(get_usuario_service)):
    return service.listar()


@router.post("/{id}/activar", response_model=UserPublic,
             responses=errores(400, 401, 403, 404))
def activar(id: int, admin: UserPublic = Depends(solo_admin),
            service: UsuarioService = Depends(get_usuario_service)):
    return service.cambiar_actividad(id, False, admin.id)


@router.post("/{id}/desactivar", response_model=UserPublic,
             responses=errores(400, 401, 403, 404))
def desactivar(id: int, admin: UserPublic = Depends(solo_admin),
               service: UsuarioService = Depends(get_usuario_service)):
    return service.cambiar_actividad(id, True, admin.id)
