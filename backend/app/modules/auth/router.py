from fastapi import APIRouter, Depends, Response
from fastapi.security import OAuth2PasswordRequestForm

from app.core.config import settings
from app.core.deps import get_current_active_user
from app.core.http import errores
from app.modules.auth.schemas import Mensaje, UserCreate
from app.modules.auth.service import AuthService
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork

router = APIRouter(prefix="/auth", tags=["Autenticación"])


def get_auth_service() -> AuthService:
    return AuthService(UsuarioUnitOfWork())


@router.post("/register", status_code=201, response_model=UserPublic,
             responses=errores(409))
def registrar(datos: UserCreate, service: AuthService = Depends(get_auth_service)):
    return service.registrar(datos)


@router.post("/token", response_model=Mensaje,
             responses=errores(400, 401))
def login(response: Response, form: OAuth2PasswordRequestForm = Depends(),
          service: AuthService = Depends(get_auth_service)):
    token = service.login(form.username, form.password)
    response.set_cookie("access_token", token, httponly=True, secure=settings.COOKIE_SECURE,
                        samesite="lax", path="/", max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60)
    return Mensaje(message="Login exitoso")


@router.post("/logout", response_model=Mensaje)
def logout(response: Response):
    response.delete_cookie("access_token", path="/", httponly=True,
                           secure=settings.COOKIE_SECURE, samesite="lax")
    return Mensaje(message="Sesión cerrada")


@router.get("/me", response_model=UserPublic,
            responses=errores(400, 401))
def perfil(usuario: UserPublic = Depends(get_current_active_user)):
    return usuario
