"""Carga de demostración. Ejecutar desde backend con python -m app.db.seed."""
from sqlmodel import select

from app.core.database import create_all_tables
from app.core.security import hash_password
from app.core.unit_of_work import UnitOfWork
from app.modules.categorias.models import Categoria
from app.modules.categorias.repository import CategoriaRepository
from app.modules.productos.models import Producto
from app.modules.productos.repository import ProductoRepository
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.repository import UsuarioRepository

CATALOGO = {
    "Pizzas": [
        ("Muzzarella", "Salsa de tomate, muzzarella y orégano.", 8500, 15),
        ("Napolitana", "Tomate fresco, ajo y muzzarella.", 9500, 12),
        ("Fugazzeta", "Cebolla y doble muzzarella.", 10000, 10),
    ],
    "Empanadas": [
        ("Carne", "Carne cortada a cuchillo.", 1500, 40),
        ("Jamón y queso", "Jamón cocido y queso.", 1400, 35),
        ("Humita", "Choclo y salsa blanca.", 1450, 25),
    ],
    "Bebidas": [
        ("Agua mineral", "Botella sin gas de 500 ml.", 1200, 20),
        ("Limonada", "Limón y menta, botella de 500 ml.", 2000, 16),
    ],
}


def seed() -> None:
    create_all_tables()
    with UnitOfWork() as uow:
        uow.prepare_write()
        usuarios = UsuarioRepository(uow.session)
        categorias = CategoriaRepository(uow.session)
        productos = ProductoRepository(uow.session)
        if usuarios.get_by_username("admin") is None:
            usuarios.add(Usuario(
                username="admin", full_name="Administrador", email="admin@foodstore.example",
                hashed_password=hash_password("Admin1234!"), role="admin",
            ))
        for nombre_categoria, menu in CATALOGO.items():
            categoria = categorias.get_by_nombre(nombre_categoria)
            if categoria is None:
                categoria = categorias.add(Categoria(nombre=nombre_categoria))
            for nombre, descripcion, precio, stock in menu:
                consulta = select(Producto.id).where(
                    Producto.categoria_id == categoria.id, Producto.nombre == nombre,
                )
                if uow.session.exec(consulta).first() is None:
                    productos.add(Producto(
                        categoria_id=categoria.id, nombre=nombre, descripcion=descripcion,
                        precio_base=precio, stock=stock,
                    ))


if __name__ == "__main__":
    seed()
    print("Datos iniciales de Food Store disponibles.")
