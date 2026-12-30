// Carrito del servidor (/cart).
//
// Funciona con token (carrito del usuario) o sin él (carrito del invitado, usando
// el header x-session-id que http.js manda siempre). Las respuestas traen el
// carrito completo, con subtotal y warnings de stock.

import http from "../http"

// GET /cart -> { success, data: { items, subtotal, total, warnings, ... } }
export const getCart = () => http.get("/cart")

// POST /cart/items -> { productId, quantity } (suma si el producto ya estaba)
export const addItem = ({ productId, quantity = 1 }) => http.post("/cart/items", { productId, quantity })

// PATCH /cart/items/:productId -> { quantity } (fija la cantidad; 0 o menos no se envía)
export const updateItem = (productId, quantity) => http.patch(`/cart/items/${productId}`, { quantity })

// DELETE /cart/items/:productId
export const removeItem = (productId) => http.remove(`/cart/items/${productId}`)

// DELETE /cart -> vacía el carrito
export const clear = () => http.remove("/cart")

// POST /cart/merge (logueado) -> { sessionId } fusiona el carrito de invitado con el del usuario
export const merge = (sessionId) => http.post("/cart/merge", { sessionId })

export default { getCart, addItem, updateItem, removeItem, clear, merge }
