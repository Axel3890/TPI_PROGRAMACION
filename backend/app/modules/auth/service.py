from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError

from app.core.security import create_access_token, hash_password, verify_password
from app.modules.auth.schemas import UserCreate
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


class AuthService:
    def __init__(self, uow: UsuarioUnitOfWork):
        self.uow = uow

    def registrar(self, datos: UserCreate) -> UserPublic:
        try:
            with self.uow as uow:
                uow.prepare_write()
                if uow.usuarios.get_by_username(datos.username) or uow.usuarios.get_by_email(datos.email):
                    raise HTTPException(409, "El username o el email ya existe")
                usuario = Usuario(username=datos.username, full_name=datos.full_name,
                                  email=datos.email, hashed_password=hash_password(datos.password))
                return UserPublic.model_validate(uow.usuarios.add(usuario))
        except IntegrityError as exc:
            raise HTTPException(409, "El username o el email ya existe") from exc

    def login(self, username: str, password: str) -> str:
        with self.uow as uow:
            usuario = uow.usuarios.get_by_username(username)
            if usuario is None or not verify_password(password, usuario.hashed_password):
                raise HTTPException(401, "Credenciales incorrectas")
            if usuario.disabled:
                raise HTTPException(400, "Cuenta de usuario desactivada")
            return create_access_token(usuario.id)
