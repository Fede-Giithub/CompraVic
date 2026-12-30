// Catálogo de productos, reseñas y recomendaciones (/products, /reviews, /recommendations).
//
// Filtros aceptados por list(): q, name, category, stock, inStock, minPrice, maxPrice,
// featured, tags, page, limit, sort ("price" | "-price" | "createdAt" | "-createdAt" | "name").

import http, { API_URL } from "../http"

// URL absoluta de una imagen subida al backend (/uploads). Las URLs externas se devuelven tal cual
export const imageUrl = (path) => {
  if (!path) return ""
  if (/^(https?:|data:|blob:)/.test(path)) return path

  return `${API_URL}/uploads/${String(path).replace(/^\/+/, "")}`
}

// GET /products -> { success, data: producto[], meta: { page, limit, total, totalPages } }
export const list = (query = {}) => http.get("/products", { query })

// GET /products/suggestions?q=&limit= -> autocomplete (mínimo 2 caracteres)
export const suggestions = (q, limit) => http.get("/products/suggestions", { query: { q, limit } })

// GET /products/:id -> { success, data: producto }
export const getById = (id) => http.get(`/products/${id}`)

// GET /products/:id/related -> productos de la misma categoría
export const related = (id) => http.get(`/products/${id}/related`)

// GET /products/admin/all (solo admin): mismos filtros que list(), sin paginación
export const listAdmin = (query = {}) => http.get("/products/admin/all", { query })

// POST /products (solo admin): body FormData con los campos del producto + img/images
export const create = (formData) => http.post("/products", formData)

// PATCH /products/:id (solo admin): body FormData con los campos a cambiar
export const update = (id, formData) => http.patch(`/products/${id}`, formData)

// PATCH /products/:id/restore (solo admin): revierte un borrado lógico
export const restore = (id) => http.patch(`/products/${id}/restore`)

// DELETE /products/:id (solo admin). hard=true borra también las imágenes del disco
export const remove = (id, { hard = false } = {}) =>
  http.remove(`/products/${id}`, { query: hard ? { hard } : {} })

// --- Reseñas ---

// GET /products/:id/reviews -> { success, data: reseña[], meta }
export const listReviews = (productId, query = {}) => http.get(`/products/${productId}/reviews`, { query })

// POST /products/:id/reviews (usuario logueado) -> { rating, comment }
export const createReview = (productId, review) => http.post(`/products/${productId}/reviews`, review)

// PATCH /reviews/:id -> { rating?, comment? } (autor o admin)
export const updateReview = (reviewId, changes) => http.patch(`/reviews/${reviewId}`, changes)

// DELETE /reviews/:id (autor o admin)
export const removeReview = (reviewId) => http.remove(`/reviews/${reviewId}`)

// --- Recomendaciones ---

// GET /recommendations -> { success, data, meta: { strategy, personalized } }
// Si hay token usa el historial del usuario; si no, devuelve lo destacado/popular
export const recommendations = () => http.get("/recommendations")

export default {
  imageUrl,
  list,
  suggestions,
  getById,
  related,
  listAdmin,
  create,
  update,
  restore,
  remove,
  listReviews,
  createReview,
  updateReview,
  removeReview,
  recommendations
}
