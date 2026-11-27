from fastapi import Depends, HTTPException, Security
from fastapi.security import APIKeyCookie

from app.core.security import decode_access_token
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork

cookie_sesion = APIKeyCookie(name="access_token", auto_error=False)


def get_current_user(token: str | None = Security(cookie_sesion)) -> UserPublic:
    usuario_id = decode_access_token(token) if token else None
    if usuario_id is not None:
        with UsuarioUnitOfWork() as uow:
            usuario = uow.usuarios.get_by_id(usuario_id)
            if usuario is not None:
                return UserPublic.model_validate(usuario)
    raise HTTPException(401, "Sesión inválida o vencida")


def get_current_active_user(usuario: UserPublic = Depends(get_current_user)) -> UserPublic:
    if usuario.disabled:
        raise HTTPException(400, "Cuenta de usuario desactivada")
    return usuario


def require_role(roles: list[str]):
    def verificar(usuario: UserPublic = Depends(get_current_active_user)) -> UserPublic:
        if usuario.role not in roles:
            raise HTTPException(403, "Permisos insuficientes")
        return usuario
    return verificar
