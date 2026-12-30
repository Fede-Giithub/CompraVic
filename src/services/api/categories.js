// Categorías (/categories). Las altas y ediciones son multipart (campo img).

import http from "../http"

// GET /categories -> categorías activas
export const list = () => http.get("/categories")

// GET /categories/:id -> acepta ObjectId o slug
export const getById = (idOrSlug) => http.get(`/categories/${idOrSlug}`)

// GET /categories/admin/all (solo admin) -> incluye las inactivas
export const listAdmin = () => http.get("/categories/admin/all")

// POST /categories (solo admin): body FormData (name, description?, parent?, order?, active?, img)
export const create = (formData) => http.post("/categories", formData)

// PATCH /categories/:id (solo admin): body FormData con los campos a cambiar
export const update = (id, formData) => http.patch(`/categories/${id}`, formData)

// DELETE /categories/:id (solo admin)
export const remove = (id) => http.remove(`/categories/${id}`)

export default { list, getById, listAdmin, create, update, remove }
