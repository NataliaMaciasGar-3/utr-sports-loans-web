# UTR Sports · Web

Aplicación web para el **préstamo de material deportivo** de Coordinación Deportiva de la Universidad Tecnológica de El Retoño. En la web trabaja el **administrador**: altas de material, devoluciones y control de usuarios. Los alumnos también pueden usarla para solicitar préstamos.

| | |
|---|---|
| Sitio publicado | https://utr-sports-loans-web.vercel.app/ |
| API (documentación) | https://proyecto-idgs9-v1.onrender.com/api/docs/ |
| Prototipo en Figma | https://www.figma.com/design/UVMci1N8Mh0GTAAZkOkzY0/Project-2--Sport?node-id=0-1&t=suAwnZXd9dePGcxk-1 |
| App móvil | https://github.com/NataliaMaciasGar-3/utr-sports-loans-mobile |

## Integrantes

| Nombre | Matrícula |
|---|---|
| Natalia Macías García | 4441 |

## Funcionalidades

**Alumno (USER)**
- Registro e inicio de sesión.
- Catálogo con filtros por deporte, "solo disponibles" y búsqueda.
- Solicitud de préstamo con validación de cantidad según el stock disponible.
- Mis préstamos, con filtro Todos, Activos y Finalizados.

**Administrador (ADMIN)**
- Inventario: alta y edición de material, con búsqueda.
- Devoluciones: registro como BUENO o DAÑADO (el material dañado se da de baja del inventario), con búsqueda.
- Usuarios: filtros, cambio de rol y activación o desactivación de cuentas.
- No tiene pantallas de alumno: su navegación contiene solo Inventario, Devoluciones y Usuarios.

## Tecnologías

React · Vite · React Router DOM · Axios (instancia con interceptores) · CSS · Vercel

## Seguridad: doble token

Cada petición a la API incluye dos encabezados:

| Encabezado | Propósito |
|---|---|
| `x-api-token` | Identifica a la aplicación cliente. Se lee de `VITE_API_APP_TOKEN` |
| `Authorization: Bearer <jwt>` | Sesión del usuario. Se obtiene en `POST /api/auth/login` y lleva id, matrícula y rol |

El JWT se guarda en `sessionStorage`.

Manejo de errores en el cliente HTTP (`src/services/apiClient.js`):

- **401:** limpia la sesión y redirige a `/login` (excepto en el propio login y el registro, donde se muestra el error).
- **403:** redirige a la pantalla de acceso restringido.
- Los demás errores (400, 404, 409, 500) llegan a cada pantalla con el mensaje de la API.

Las rutas están protegidas por rol con `ProtectedRoute`. La API también valida el rol en el servidor.

## Rutas

| Ruta | Acceso |
|---|---|
| `/login`, `/register` | Público |
| `/inventory`, `/loans` | USER (el ADMIN es redirigido a su panel) |
| `/admin/inventory`, `/admin/returns`, `/admin/users` | ADMIN (el USER ve el error 403) |
| `/forbidden` | Con sesión |
| `*` | Pantalla 404 |

## Estructura

```
src/
├── components/      # Navbar, modales, tarjetas, layouts
│   └── admin/       # Tablas y modales del panel de administración
├── context/         # AuthContext (sesión y rol)
├── pages/           # Una pantalla por ruta
├── services/        # apiClient + authService, itemsService, loansService, usersService
└── utils/           # Formato de fechas, texto, roles y constantes
```

## Instalación

```bash
git clone <URL_DEL_REPO_WEB>
cd utr-sports-loans-web
npm install
cp .env.example .env     # en Windows: copy .env.example .env
npm run dev
```

Completa `.env` con los datos entregados por el profesor:

```
VITE_API_URL=https://proyecto-idgs9-v1.onrender.com
VITE_API_APP_TOKEN=<token de aplicación>
```

El archivo `.env` no se sube a Git. Si cambias una variable, reinicia `npm run dev`.

> La API está en un plan gratuito de Render: la primera petición puede tardar hasta un minuto en despertarla.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run preview` | Sirve la compilación localmente |

## Despliegue

Desplegado en **Vercel** desde la rama `main`.

1. Importar el repositorio y dejar la detección de Vite (build `npm run build`, salida `dist`).
2. Definir `VITE_API_URL` y `VITE_API_APP_TOKEN` en *Environment Variables* y volver a desplegar si se cambian.
3. `vercel.json` redirige todas las rutas a `index.html`, para que React Router funcione al recargar.

## Flujo de trabajo (GitFlow)

| Rama | Uso |
|---|---|
| `main` | Producción. Solo recibe Pull Requests desde `develop` |
| `develop` | Integración y rama por defecto |
| `feature/*` | Nuevas funcionalidades |
| `fix/*` | Correcciones |

Commits con prefijo: `feat:`, `fix:`, `chore:`, `docs:`, `style:`, `refactor:`.

## Limitaciones conocidas

- El `x-api-token` queda dentro del código publicado en el navegador, por diseño del esquema de doble token. La protección real depende del JWT y de los roles de la API.
- La separación de roles en pantalla es de la aplicación. El servidor acepta préstamos de un ADMIN si se llama directamente a la API.