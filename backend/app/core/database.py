from sqlalchemy import event
from sqlmodel import Session, SQLModel, create_engine

from app.core.config import settings

is_sqlite = settings.DATABASE_URL.startswith("sqlite")
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False, "timeout": 30} if is_sqlite else {},
)

if is_sqlite:
    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, _record):
        connection.execute("PRAGMA foreign_keys=ON")


def session_factory() -> Session:
    return Session(engine)


def create_all_tables() -> None:
    from app.modules.categorias import models as categorias
    from app.modules.pedidos import models as pedidos
    from app.modules.productos import models as productos
    from app.modules.usuarios import models as usuarios

    SQLModel.metadata.create_all(engine)
