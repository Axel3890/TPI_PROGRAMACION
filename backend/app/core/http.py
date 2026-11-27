from sqlmodel import SQLModel


class ErrorHTTP(SQLModel):
    detail: str


def errores(*codigos: int) -> dict:
    descripciones = {
        400: "Cuenta desactivada o regla de negocio incumplida. El detalle indica el motivo.",
        401: "Credenciales incorrectas o sesión ausente, inválida o vencida.",
        403: "El usuario carece de permisos sobre esta operación o este pedido.",
        404: "El recurso solicitado no existe o fue dado de baja.",
        409: "El nombre, el username o el email ya está registrado.",
    }
    return {codigo: {"model": ErrorHTTP, "description": descripciones[codigo]} for codigo in codigos}
