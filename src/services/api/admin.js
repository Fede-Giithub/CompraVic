// Panel de administración: métricas y gestión de usuarios (/admin/dashboard, /admin/users).
// Los listados de productos y categorías del panel están en products.js y categories.js;
// los cupones, en coupons.js; la copia con IA, en ai.js.

import http from "../http"

// GET /admin/dashboard?from=&to= -> ventas, órdenes, stock bajo, etc.
export const getDashboard = (query = {}) => http.get("/admin/dashboard", { query })

// GET /admin/users -> filtros q, role, active, page, limit
export const listUsers = (query = {}) => http.get("/admin/users", { query })

// PATCH /admin/users/:id/status -> { active: true | false }
export const updateUserStatus = (userId, active) => http.patch(`/admin/users/${userId}/status`, { active })

// PATCH /admin/users/:id/role -> { role: "user" | "admin" }
export const updateUserRole = (userId, role) => http.patch(`/admin/users/${userId}/role`, { role })

export default { getDashboard, listUsers, updateUserStatus, updateUserRole }
