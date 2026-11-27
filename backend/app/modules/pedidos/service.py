from datetime import timedelta

from app.core.time import utc_now
from app.modules.pedidos.models import DetallePedido, Pedido
from app.modules.pedidos.schemas import Estado, PedidoCreate, PedidoRead, PedidosPaginados, ResumenPedidos
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork
from app.modules.productos.service import ProductoNoEncontrado
from app.modules.usuarios.schemas import UserPublic


class PedidoNoEncontrado(Exception):
    pass


class PedidoAjeno(Exception):
    pass


class ReglaPedido(Exception):
    pass


class ProductoRepetido(ReglaPedido):
    pass


class ProductoNoDisponible(ReglaPedido):
    pass


class StockInsuficiente(ReglaPedido):
    pass


class TransicionInvalida(ReglaPedido):
    pass


class PedidoService:
    transiciones = {
        "PENDIENTE": {"EN_PREPARACION", "CANCELADO"},
        "EN_PREPARACION": {"ENTREGADO", "CANCELADO"},
        "ENTREGADO": set(),
        "CANCELADO": set(),
    }

    def __init__(self, uow: PedidoUnitOfWork):
        self.uow = uow

    def crear(self, datos: PedidoCreate, usuario_id: int) -> PedidoRead:
        with self.uow as uow:
            ids = [item.producto_id for item in datos.items]
            if len(ids) != len(set(ids)):
                raise ProductoRepetido("Un producto no puede repetirse en el pedido")
            uow.prepare_write()
            pedido = uow.pedidos.add(Pedido(usuario_id=usuario_id, forma_pago=datos.forma_pago,
                                            direccion_entrega=datos.direccion_entrega, notas=datos.notas))
            for item in sorted(datos.items, key=lambda item: item.producto_id):
                producto = uow.productos.get_by_id(item.producto_id, lock=True)
                if producto is None or not producto.activo:
                    raise ProductoNoEncontrado(f"Producto {item.producto_id} inexistente o dado de baja")
                if not producto.disponible:
                    raise ProductoNoDisponible(f"{producto.nombre} no está disponible")
                if producto.stock < item.cantidad:
                    raise StockInsuficiente(f"Stock insuficiente para {producto.nombre}")
                producto.stock -= item.cantidad
                subtotal = producto.precio_base * item.cantidad
                pedido.items.append(DetallePedido(
                    producto_id=producto.id, nombre_producto=producto.nombre,
                    precio_unitario=producto.precio_base, cantidad=item.cantidad, subtotal=subtotal,
                ))
                pedido.total += subtotal
            return PedidoRead.model_validate(pedido)

    def listar(self, usuario: UserPublic, estado: Estado | None, skip: int, limit: int, propios: bool = False) -> PedidosPaginados:
        with self.uow as uow:
            propietario = usuario.id if propios or usuario.role != "admin" else None
            total, pedidos = uow.pedidos.list_by_usuario(propietario, estado, skip, limit)
            return PedidosPaginados(total=total, items=[PedidoRead.model_validate(p) for p in pedidos])

    @staticmethod
    def _pedido(uow, id: int, lock: bool = False) -> Pedido:
        pedido = uow.pedidos.get_by_id(id, lock=lock)
        if pedido is None:
            raise PedidoNoEncontrado("Pedido no encontrado")
        return pedido

    def obtener(self, id: int, usuario: UserPublic) -> PedidoRead:
        with self.uow as uow:
            pedido = self._pedido(uow, id)
            if usuario.role != "admin" and pedido.usuario_id != usuario.id:
                raise PedidoAjeno("El pedido pertenece a otro usuario")
            return PedidoRead.model_validate(pedido)

    def cambiar_estado(self, id: int, destino: Estado, propietario_id: int | None = None) -> PedidoRead:
        with self.uow as uow:
            uow.prepare_write()
            pedido = self._pedido(uow, id, lock=True)
            if propietario_id is not None:
                if pedido.usuario_id != propietario_id:
                    raise PedidoAjeno("El pedido pertenece a otro usuario")
                if pedido.estado != "PENDIENTE" or destino != "CANCELADO":
                    raise TransicionInvalida("Solo podés cancelar un pedido pendiente")
            if destino not in self.transiciones[pedido.estado]:
                raise TransicionInvalida(f"No se puede pasar de {pedido.estado} a {destino}")
            if destino == "CANCELADO":
                for item in sorted(pedido.items, key=lambda item: item.producto_id):
                    producto = uow.productos.get_by_id(item.producto_id, lock=True)
                    producto.stock += item.cantidad
            pedido.estado = destino
            pedido.updated_at = utc_now()
            return PedidoRead.model_validate(pedido)

    def resumen(self) -> ResumenPedidos:
        with self.uow as uow:
            conteos = uow.pedidos.count_by_estado()
            inicio = utc_now().replace(hour=0, minute=0, second=0, microsecond=0)
            return ResumenPedidos(
                pendientes=conteos.get("PENDIENTE", 0),
                en_preparacion=conteos.get("EN_PREPARACION", 0),
                entregados=conteos.get("ENTREGADO", 0),
                cancelados=conteos.get("CANCELADO", 0),
                pedidos_hoy=uow.pedidos.contar_periodo(inicio, inicio + timedelta(days=1)),
                ingresos_entregados=uow.pedidos.ingresos_entregados(),
            )
