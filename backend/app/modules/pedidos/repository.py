from datetime import datetime

from sqlalchemy.orm import selectinload
from sqlmodel import func, select

from app.core.base_repository import BaseRepository
from app.modules.pedidos.models import Pedido


class PedidoRepository(BaseRepository[Pedido]):
    model = Pedido

    def list_by_usuario(self, usuario_id: int | None, estado: str | None,
                        skip: int, limit: int) -> tuple[int, list[Pedido]]:
        filtros = []
        if usuario_id is not None:
            filtros.append(Pedido.usuario_id == usuario_id)
        if estado is not None:
            filtros.append(Pedido.estado == estado)
        total = self.session.exec(select(func.count()).select_from(Pedido).where(*filtros)).one()
        consulta = (select(Pedido).where(*filtros).options(selectinload(Pedido.items))
                    .order_by(Pedido.id.desc()).offset(skip).limit(limit))
        return total, list(self.session.exec(consulta).all())

    def count_by_estado(self) -> dict[str, int]:
        consulta = select(Pedido.estado, func.count(Pedido.id)).group_by(Pedido.estado)
        return dict(self.session.exec(consulta).all())

    def contar_periodo(self, desde: datetime, hasta: datetime) -> int:
        consulta = select(func.count(Pedido.id)).where(Pedido.created_at >= desde, Pedido.created_at < hasta)
        return self.session.exec(consulta).one()

    def ingresos_entregados(self) -> float:
        consulta = select(func.coalesce(func.sum(Pedido.total), 0.0)).where(Pedido.estado == "ENTREGADO")
        return self.session.exec(consulta).one()
