# CompraVic — Frontend

Tienda online CompraVic: catálogo, carrito, órdenes, cupones, chat con IA y panel de administración.
Este repo es **solo el front** (React + Vite) y consume la API del backend que vive en `../back/CompraVicBackEnd`.

## Stack

| Herramienta | Uso |
| --- | --- |
| React 19 | UI (componentes `.jsx`, sin TypeScript en `src/`) |
| Vite 7 | dev server y build |
| React Router 7 | ruteo (`src/router/router.jsx`) |
| Bootstrap 5 + Tailwind 4 | estilos |
| ESLint 9 | `npm run lint` (la config actual solo analiza `**/*.{ts,tsx}`) |

## Puesta en marcha

```bash
npm install
Copy-Item .env.example .env   # en bash: cp .env.example .env
npm run dev
```

El backend tiene que estar corriendo en la URL de `VITE_API_URL` (por defecto `http://localhost:3000`).

### Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Vite en modo desarrollo con HMR |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve el build de `dist/` |
| `npm run lint` | ESLint |

### Variables de entorno

| Variable | Default | Descripción |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3000` | URL base del backend. Se lee en `src/config/env.js` y la usa `src/services/http.js`. |

Solo las variables con prefijo `VITE_` llegan al código del navegador. Si se cambia el `.env` hay que reiniciar `npm run dev`.

## Estructura

```
src/
├─ components/   Layout, ProtectedRoutes, ToastMessage, UpdateProduct
├─ config/       env.js (API_URL)
├─ context/      AuthContext (token + usuario), CartContext (carrito en localStorage)
├─ imagenes/     logo y assets
├─ pages/        Home, AboutUs, ProductPage, CartPage, ChatPopup, AddProduct, Login, Register
├─ router/       router.jsx
└─ services/
   ├─ http.js    cliente HTTP central
   └─ api/       auth, products, categories, cart, orders, coupons, users, admin, ai
```

## Rutas

| Ruta | Pantalla | Acceso |
| --- | --- | --- |
| `/` | Home (listado de productos) | público |
| `/sobre-nosotros` | AboutUs | público |
| `/login` | Login | público |
| `/registro` | Register | público |
| `/carrito` | CartPage | usuario con rol `user` |
| `/agregar-producto` | AddProduct | admin |

`ChatPopup` se monta en todas las rutas.

## Capa de servicios (Etapa 0B)

Regla: **las pantallas no hacen `fetch` directo**; todo pasa por `src/services/http.js` y por los módulos de `src/services/api/`.

### `src/services/http.js`

Se encarga de:

- **URL base**: `API_URL` (de `src/config/env.js`).
- **Headers** en cada petición:
  - `Accept: application/json`.
  - `Content-Type: application/json` cuando hay body JSON. Con `FormData` **no** se setea, así el navegador arma el `boundary` del multipart.
  - `Authorization: Bearer <token>`: el token se lee de `sessionStorage` (clave `"token"`, la misma que usa `AuthContext`) en cada request, por lo que login y logout se reflejan solos. Se omite con `{ auth: false }` o se reemplaza con `{ token: "..." }`.
  - `x-session-id`: identifica al invitado (carrito, órdenes y chat sin login). Se genera una sola vez (`guest-<uuid>`) y se guarda en `localStorage` (clave `"sessionId"`), con fallback en memoria si el navegador bloquea el storage. Viaja siempre.
- **Query string**: la opción `query` se arma con `buildQuery`, que descarta `undefined`, `null` y `""` (sí manda `0` y `false`) y repite la clave en los arrays (`?tags=a&tags=b`).
- **Manejo de errores**: ninguna función lanza excepciones, siempre resuelven a un objeto.

| Resultado | Forma |
| --- | --- |
| Éxito | `{ success: true, data, meta?, ...resto del body del backend }` |
| Error HTTP / del backend | `{ success: false, error, status }` |
| Error de red o petición abortada | `{ success: false, error: "No se pudo conectar con el servidor", status: 0 }` |

`error` puede ser:

- un string (lo habitual), o
- un mapa de campos de Zod, por ejemplo `{ email: ["Email inválido"], password: ["Mínimo 6"] }` (HTTP 422).

`getErrorMessage(result)` aplana cualquiera de las dos formas a un texto listo para mostrar en la UI.

#### Uso

```js
import http, { getErrorMessage } from "../services/http"

http.get(path, options)          // GET
http.post(path, body, options)   // POST
http.patch(path, body, options)  // PATCH
http.put(path, body, options)    // PUT
http.remove(path, options)       // DELETE
http.request(path, options)      // opciones completas
```

| Opción | Default | Uso |
| --- | --- | --- |
| `query` | – | objeto para el query string |
| `headers` | – | cabeceras extra |
| `auth` | `true` | `false` para no mandar el token |
| `token` | – | fuerza un token puntual |
| `sessionId` | – | fuerza un `x-session-id` puntual |
| `signal` | – | `AbortSignal` para cancelar la petición |

También se exportan `buildQuery`, `normalizeError`, `getErrorMessage`, `getSessionId`, `getToken` y `API_URL` (útil para armar URLs de `/uploads`).

```js
import { login } from "../services/api/auth"
import { getErrorMessage } from "../services/http"

const res = await login({ email, password })

if (!res.success) {
  setError(getErrorMessage(res))
  return
}

sessionStorage.setItem("token", res.token) // lo que ya hace AuthContext
```

### Módulos `src/services/api/`

Cada módulo importa `http` y exporta sus funciones por nombre y también como `export default`:

```js
import products from "../services/api/products"           // objeto con todas las funciones
import { list, getById } from "../services/api/products"  // o funciones sueltas
```

| Módulo | Funciones | Endpoints |
| --- | --- | --- |
| `auth.js` | `register`, `login`, `createAdmin`, `me`, `updateMe`, `changePassword`, `forgotPassword`, `resetPassword` | `/auth/*` |
| `products.js` | `list`, `suggestions`, `getById`, `related`, `listAdmin`, `create`, `update`, `restore`, `remove`, `listReviews`, `createReview`, `updateReview`, `removeReview`, `recommendations`, `imageUrl` | `/products/*`, `/reviews/:id`, `/recommendations` |
| `categories.js` | `list`, `getById`, `listAdmin`, `create`, `update`, `remove` | `/categories/*` |
| `cart.js` | `getCart`, `addItem`, `updateItem`, `removeItem`, `clear`, `merge` | `/cart/*` |
| `orders.js` | `create`, `getMyOrders`, `getById`, `list`, `updateStatus`, `createPaymentPreference` | `/orders/*`, `/payments/preference` |
| `coupons.js` | `validate`, `list`, `getById`, `create`, `update`, `remove` | `/coupons/validate`, `/admin/coupons/*` |
| `users.js` | `getFavorites`, `toggleFavorite`, `listAddresses`, `createAddress`, `updateAddress`, `removeAddress` | `/users/me/*` |
| `admin.js` | `getDashboard`, `listUsers`, `updateUserStatus`, `updateUserRole` | `/admin/dashboard`, `/admin/users/*` |
| `ai.js` | `chat`, `getHistory`, `deleteSession`, `generateProductCopy` | `/ai/*`, `/admin/ai/generate-product-copy` |

#### Contratos que conviene tener a mano

- `auth.login({ email, password })` → `{ success, token, role }`. `auth.register({ email, password })` crea la cuenta y devuelve el usuario.
- `products.list({ q, name, category, stock, inStock, minPrice, maxPrice, featured, tags, page, limit, sort })` → `{ success, data, meta: { page, limit, total, totalPages } }`. `sort` acepta `price | -price | createdAt | -createdAt | name`.
- `products.create` / `products.update` y `categories.create` / `categories.update` reciben un `FormData` (campos + archivos `img` / `images`, según `MAX_PRODUCT_IMAGES`). En productos el campo de categoría se llama `category` y acepta id, slug o nombre.
- `products.imageUrl(path)` arma `${API_URL}/uploads/<archivo>` para las imágenes que devuelve el backend.
- `cart.*` devuelven el carrito completo (`items`, `subtotal`, `warnings`). `cart.addItem({ productId, quantity })` suma si el producto ya estaba; `cart.merge(sessionId)` requiere sesión iniciada.
- `orders.create({ buyer, shippingAddress, paymentMethod, paymentId?, couponCode? })` **no** recibe productos: se arma con el carrito del servidor, lo vacía y descuenta stock. Estados: `pending | paid | delivered | cancelled`. `orders.updateStatus(id, { status, note? })` es solo admin.
- `coupons.validate(code, subtotal)` es público; el CRUD de cupones es admin y `coupons.list({ q, active, page, limit })`.
- Direcciones: `{ alias, street, number, apartment?, postalCode, city, province, isDefault }`. `users.toggleFavorite(productId)` alterna el favorito.
- `ai.chat({ message, sessionId })` → `{ success, reply, sessionId, referencedProducts }`. Guardar el `sessionId` que devuelve para seguir la conversación; `ai.getHistory(sessionId)` y `ai.deleteSession(sessionId)` usan ese mismo id.
- `ai.generateProductCopy({ name, category, keywords? })` (admin) → `{ success, data: { description, tags, suggestedDiscountText } }`.

#### Formato de respuesta del backend

Éxito: `{ success: true, data, meta? }`. Error: `{ success: false, error }` con status HTTP 400/401/403/404/409/422/500. El front no repite esa lógica: la resuelve `http.js`.

#### Pendiente (fuera de la Etapa 0B)

Estas partes todavía usan `fetch` directo o contratos viejos y hay que migrarlas a los módulos de `api/`:

- `pages/Home.jsx` → `products.list` / `products.remove`
- `pages/Login.jsx` y `pages/Register.jsx` → `auth.login` / `auth.register`
- `pages/ProductPage.jsx` → `products.getById` (+ `products.imageUrl`)
- `pages/CartPage.jsx` → hoy hace `POST /orders` con `{ products: [{ productId, quantity }] }`; debe usar `cart.*`, `coupons.validate` y `orders.create`
- `pages/AddProduct.jsx` y `components/UpdateProduct.jsx` → `products.create` / `products.update`
- `pages/ChatPopup.jsx` → `ai.chat` (hoy apunta a `http://localhost:3000/ai/chat` hardcodeado y solo lee `reply`)
- `context/CartContext.jsx` → maneja el carrito en `localStorage`; el carrito real es el del backend (`cart.js`), con `cart.merge` al iniciar sesión
