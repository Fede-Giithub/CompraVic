// Datos del usuario logueado: favoritos y direcciones de envío (/users/me/*).
// El perfil (/auth/me) está en auth.js.

import http from "../http"

// --- Favoritos ---

// GET /users/me/favorites -> productos favoritos del usuario
export const getFavorites = () => http.get("/users/me/favorites")

// POST /users/me/favorites/:productId -> alterna el favorito (lo agrega o lo quita)
export const toggleFavorite = (productId) => http.post(`/users/me/favorites/${productId}`)

// --- Direcciones ---

// GET /users/me/addresses -> { alias, street, number, apartment?, postalCode, city, province, isDefault }
export const listAddresses = () => http.get("/users/me/addresses")

// POST /users/me/addresses -> crea una dirección (isDefault reemplaza a la anterior)
export const createAddress = (address) => http.post("/users/me/addresses", address)

// PATCH /users/me/addresses/:addressId -> solo los campos a cambiar
export const updateAddress = (addressId, changes) => http.patch(`/users/me/addresses/${addressId}`, changes)

// DELETE /users/me/addresses/:addressId
export const removeAddress = (addressId) => http.remove(`/users/me/addresses/${addressId}`)

export default {
  getFavorites,
  toggleFavorite,
  listAddresses,
  createAddress,
  updateAddress,
  removeAddress
}
