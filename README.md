# Food Store

Trabajo Práctico Integrador de Programación 4.

Repositorio público de GitHub: pendiente de publicación.

Enlace al video: [TPI PROGRAMACION](https://drive.google.com/file/d/1QuL2C3Pi-5fq8UeIHG_LEyTjdsyxdLmz/view?usp=drive_link)

Enlace al Github: [Github](https://github.com/Axel3890/TPI_PROGRAMACION)

## Requisitos

Python 3.11, 3.12 o 3.13, PostgreSQL 15 o superior, Node.js 20.19+ de la rama 20 o 22.12+ y pnpm 9 o superior. Para desarrollo también se admite SQLite. Los comandos siguientes son para PowerShell con dos terminales abiertas en la carpeta del proyecto.

## 1. Backend

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(48))"
```

Si tenes otra version de phyon 3.11 o 3.13, usá esa versión en el primer comando. Abrí `.env`, pegá la clave generada en `SECRET_KEY` y configurá `DATABASE_URL` con el nombre y las credenciales de una base PostgreSQL **ya creada**. Para una demostración local con SQLite, usá `DATABASE_URL=sqlite:///./foodstore.db`. Luego, desde `backend`:

```powershell
.\.venv\Scripts\python.exe -m app.db.seed
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

El seed crea el usuario **admin**, contraseña **Admin1234!**, tres categorías y ocho productos. Podés volver a ejecutarlo sin duplicar los registros ni reponer stock vendido. La API queda en `http://localhost:8000/api/v1` y su documentación en `/docs` y `/redoc`.

## 2. Frontend

En la segunda terminal:

```powershell
cd frontend
Copy-Item .env.example .env
pnpm install
pnpm build
pnpm dev
```

Abrí `http://localhost:5173`. Usá `localhost` también en la URL de la API para que ambas aplicaciones compartan el mismo sitio para la cookie.

## Variables de entorno

| Archivo | Variable | Valor o uso |
| --- | --- | --- |
| backend/.env | DATABASE_URL | PostgreSQL: `postgresql://usuario:clave@localhost:5432/foodstore_db`. |
| backend/.env | SECRET_KEY | Clave aleatoria de al menos 32 caracteres. |
| backend/.env | ALGORITHM | `HS256`. |
| backend/.env | ACCESS_TOKEN_EXPIRE_MINUTES | `30`. |
| backend/.env | FRONTEND_ORIGIN | `http://localhost:5173`, origen autorizado por CORS. |
| backend/.env | COOKIE_SECURE | `false` con HTTP local, `true` con HTTPS. |
| frontend/.env | VITE_API_URL | `http://localhost:8000/api/v1`. |

## Recorrido

1. Abrí el catálogo, buscá por nombre o categoría y agregá productos al carrito. Sus cantidades se conservan al recargar.
2. Registrá una cuenta, iniciá sesión y confirmá el pedido con dirección y forma de pago. En **Mis pedidos** podés abrir el detalle o cancelar un pedido pendiente.
3. Ingresá como **admin**. En **Administración** podés editar categorías y productos, ajustar stock, gestionar usuarios y consultar el resumen.
4. En **Pedidos**, pasá un pedido de pendiente a preparación y luego a entregado. Para demostrar la restitución, anotá el stock de otro producto, comprá dos unidades y cancelá ese pedido. El stock vuelve a su valor anterior.

## Estructura

`backend/app/modules` organiza los dominios de autenticación, usuarios, categorías, productos y pedidos. Los servicios de catálogo y pedidos abren el Unit of Work, que confirma o revierte las operaciones sobre una única sesión. Las líneas de cada pedido conservan el nombre y el precio de la compra.

`frontend/src/features` contiene las páginas, componentes y acceso a la API de cada dominio. TanStack Query gestiona los datos del servidor. Zustand conserva el usuario y el carrito. La aplicación revalida la sesión contra `/auth/me` al iniciarse y envía la cookie HttpOnly con Axios.
