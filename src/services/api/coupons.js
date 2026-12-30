// Cupones: validación pública en el checkout y administración (/coupons, /admin/coupons).
// Tipos de cupón: "percent" | "fixed".

import http from "../http"

// POST /coupons/validate -> { code, subtotal } devuelve el descuento aplicable o el motivo del rechazo
export const validate = (code, subtotal) => http.post("/coupons/validate", { code, subtotal })

// GET /admin/coupons (solo admin) -> filtros q, active, page, limit
export const list = (query = {}) => http.get("/admin/coupons", { query })

// GET /admin/coupons/:id (solo admin)
export const getById = (id) => http.get(`/admin/coupons/${id}`)

// POST /admin/coupons (solo admin)
export const create = (coupon) => http.post("/admin/coupons", coupon)

// PATCH /admin/coupons/:id (solo admin)
export const update = (id, changes) => http.patch(`/admin/coupons/${id}`, changes)

// DELETE /admin/coupons/:id (solo admin)
export const remove = (id) => http.remove(`/admin/coupons/${id}`)

export default { validate, list, getById, create, update, remove }
