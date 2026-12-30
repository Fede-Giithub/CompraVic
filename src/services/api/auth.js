// Autenticación y cuenta propia (/auth).
// Todas las funciones devuelven { success: true, ... } o { success: false, error, status }.

import http from "../http"

// POST /auth/register -> { success, message, data: usuario }
export const register = (credentials) => http.post("/auth/register", credentials, { auth: false })

// POST /auth/login -> { success, token, role }
export const login = (credentials) => http.post("/auth/login", credentials, { auth: false })

// POST /auth/create-admin (solo admin) -> crea otro administrador
export const createAdmin = (credentials) => http.post("/auth/create-admin", credentials)

// GET /auth/me -> { success, data: usuario }
export const me = () => http.get("/auth/me")

// PATCH /auth/me -> { success, data: usuario } (name, phone)
export const updateMe = (changes) => http.patch("/auth/me", changes)

// POST /auth/change-password -> { currentPassword, newPassword }
export const changePassword = (passwords) => http.post("/auth/change-password", passwords)

// POST /auth/forgot-password -> { email }
export const forgotPassword = (email) => http.post("/auth/forgot-password", { email }, { auth: false })

// POST /auth/reset-password -> { token, password }
export const resetPassword = (payload) => http.post("/auth/reset-password", payload, { auth: false })

export default {
  register,
  login,
  createAdmin,
  me,
  updateMe,
  changePassword,
  forgotPassword,
  resetPassword
}
