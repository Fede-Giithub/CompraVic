// Órdenes (/orders) y preferencia de pago de Mercado Pago (/payments/preference).
//
// POST /orders se arma desde el carrito del servidor (no recibe productos): vacía el
// carrito y descuenta stock. Estados: "pending" | "paid" | "delivered" | "cancelled".

import http from "../http"

// POST /orders -> { buyer, shippingAddress, paymentMethod, paymentId?, couponCode? }
// Funciona con o sin token: el invitado se identifica con el x-session-id
export const create = (order) => http.post("/orders", order)

// GET /orders/my -> órdenes del usuario logueado
export const getMyOrders = (query = {}) => http.get("/orders/my", { query })

// GET /orders/:id -> orden puntual (dueño de la orden o admin)
export const getById = (id) => http.get(`/orders/${id}`)

// GET /orders (solo admin) -> { status?, page?, limit? }
export const list = (query = {}) => http.get("/orders", { query })

// PATCH /orders/:id/status (solo admin) -> { status, note? }
export const updateStatus = (id, payload) => http.patch(`/orders/${id}/status`, payload)

// POST /payments/preference -> { orderId } devuelve el link de pago de Mercado Pago
export const createPaymentPreference = (orderId) => http.post("/payments/preference", { orderId })

export default { create, getMyOrders, getById, list, updateStatus, createPaymentPreference }
