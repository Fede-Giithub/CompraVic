// Cliente HTTP central del front (Etapa 0B).
//
// Todas las peticiones al backend pasan por aquí: se encarga de la URL base, del
// Content-Type, del token (Authorization: Bearer) y del x-session-id del invitado.
// Nunca lanza excepciones: siempre devuelve un objeto con la misma forma, así las
// pantallas no necesitan try/catch ni parsear errores del backend.
//
//   Éxito -> { success: true, data, meta?, ...resto de la respuesta del back }
//   Error -> { success: false, error, status }   (ver normalizeError)

import { API_URL } from "../config/env"

// Se re-exporta para que los módulos de api/ armen URLs de archivos (/uploads) sin
// tener que importar config/env por su cuenta
export { API_URL }

// Misma clave que usa el AuthContext para guardar el token en sessionStorage
const TOKEN_KEY = "token"
// Clave local para identificar al invitado (carrito, órdenes y chat sin login)
const SESSION_ID_KEY = "sessionId"
// El backend acepta de 8 a 80 caracteres: letras, números, ".", "_", ":" o "-"
const SESSION_ID_REGEX = /^[A-Za-z0-9._:-]{8,80}$/

// Si el navegador bloquea localStorage, el id de sesión vive en memoria mientras
// dure la pestaña
let memorySessionId = null

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value)
const isFormData = (value) => typeof FormData !== "undefined" && value instanceof FormData

// El token lo guarda el AuthContext: se lee en cada petición para que login y
// logout se reflejen sin tocar el cliente HTTP
export const getToken = () => {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

const generateSessionId = () => {
  // crypto.randomUUID() solo existe en contextos seguros (https o localhost)
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `guest-${crypto.randomUUID()}`
  }

  return `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

// Id del invitado: se crea una sola vez y se reutiliza en cada petición
export const getSessionId = () => {
  try {
    const saved = localStorage.getItem(SESSION_ID_KEY)

    if (saved && SESSION_ID_REGEX.test(saved)) return saved

    const created = generateSessionId()
    localStorage.setItem(SESSION_ID_KEY, created)
    return created
  } catch {
    if (!memorySessionId) memorySessionId = generateSessionId()
    return memorySessionId
  }
}

// Arma el query string ignorando filtros vacíos (name="", stock=null, etc.).
// Los arrays se envían repetidos: ?tags=a&tags=b
export const buildQuery = (query = {}) => {
  const params = new URLSearchParams()

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item !== undefined && item !== null && item !== "") params.append(key, String(item))
      })
      return
    }

    params.append(key, String(value))
  })

  const queryString = params.toString()
  return queryString ? `?${queryString}` : ""
}

// Lee el cuerpo de la respuesta: JSON si viene como JSON, texto si no, null si está vacío
const parseResponseBody = async (response) => {
  if (response.status === 204 || response.status === 205) return null

  const contentType = response.headers?.get?.("content-type") || ""

  if (contentType.includes("application/json")) {
    try {
      return await response.json()
    } catch {
      // JSON corrupto: se trata como respuesta vacía y manda el status HTTP
      return null
    }
  }

  const text = await response.text()
  return text.trim() === "" ? null : text
}

// Devuelve siempre { success: false, error, status } a partir de cualquier falla:
// una excepción de fetch, un payload del backend ({ success: false, error }) o el
// error tal cual (texto, o el mapa de campos de Zod: { campo: ["mensaje"] })
export const normalizeError = (error, { status = 0, statusText = "" } = {}) => {
  if (error instanceof Error) {
    const message =
      error.name === "AbortError" ? "La petición fue cancelada" : "No se pudo conectar con el servidor"

    return { success: false, error: message, status }
  }

  // Payload del backend o resultado ya normalizado: se usa su campo error
  if (isPlainObject(error) && "success" in error && "error" in error) {
    error = error.error
  }

  // Error de validación (Zod): se conserva el mapa para poder marcar los campos
  if (isPlainObject(error)) return { success: false, error, status }

  if (typeof error === "string" && error.trim() !== "") return { success: false, error, status }

  const detail = statusText ? `: ${statusText}` : ""

  return {
    success: false,
    error: status ? `Error ${status}${detail}` : "Ocurrió un error inesperado",
    status
  }
}

// Texto legible para mostrar en la UI a partir de cualquier error del cliente
export const getErrorMessage = (result, fallback = "Ocurrió un error inesperado") => {
  const error = isPlainObject(result) && "success" in result && "error" in result ? result.error : result

  if (!error) return fallback
  if (typeof error === "string") return error
  if (Array.isArray(error)) return error.filter((item) => typeof item === "string").join(" · ") || fallback

  if (isPlainObject(error)) {
    const messages = Object.values(error)
      .flat()
      .filter((item) => typeof item === "string")

    return messages.join(" · ") || fallback
  }

  return fallback
}

// Petición al backend. Opciones:
//   method     verbo HTTP ("GET" por defecto)
//   body       se serializa a JSON; si es un FormData viaja tal cual (multipart)
//   query      objeto de filtros para el query string (ver buildQuery)
//   headers    cabeceras extra
//   auth       false para no mandar el token (login, registro, recuperación)
//   token      fuerza un token puntual (pisa el de la sesión)
//   sessionId  fuerza un x-session-id puntual (pisa el del invitado)
//   signal     AbortSignal para cancelar la petición
export const request = async (path, options = {}) => {
  const { method = "GET", body, query, headers, auth = true, token, sessionId, signal } = options

  const url = `${API_URL}${path}${buildQuery(query)}`
  const requestHeaders = { Accept: "application/json", ...headers }

  const hasBody = body !== undefined && body !== null

  // Los FormData no llevan Content-Type: el navegador arma el boundary del multipart
  if (hasBody && !isFormData(body)) requestHeaders["Content-Type"] = "application/json"

  const authToken = token !== undefined ? token : auth ? getToken() : null
  if (authToken) requestHeaders.Authorization = `Bearer ${authToken}`

  // El x-session-id viaja siempre: es lo que identifica al invitado en /cart, /orders y /ai/chat
  const guestSessionId = sessionId || getSessionId()
  if (guestSessionId) requestHeaders["x-session-id"] = guestSessionId

  let response

  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: hasBody ? (isFormData(body) ? body : JSON.stringify(body)) : undefined,
      signal
    })
  } catch (error) {
    // Sin conexión, CORS, DNS, petición abortada...
    return normalizeError(error)
  }

  const payload = await parseResponseBody(response)
  const statusOptions = { status: response.status, statusText: response.statusText }

  if (!response.ok) {
    // El backend responde { success: false, error } (texto o mapa de campos)
    const backendError = isPlainObject(payload) ? payload.error ?? payload.message : payload
    return normalizeError(backendError, statusOptions)
  }

  // Algunos endpoints pueden responder 2xx con success: false
  if (isPlainObject(payload) && payload.success === false) {
    return normalizeError(payload, statusOptions)
  }

  if (isPlainObject(payload)) return { ...payload, success: true }

  // Respuestas sin JSON (texto plano o cuerpo vacío)
  return { success: true, data: payload }
}

export const get = (path, options = {}) => request(path, { ...options, method: "GET" })

export const post = (path, body, options = {}) => request(path, { ...options, method: "POST", body })

export const patch = (path, body, options = {}) => request(path, { ...options, method: "PATCH", body })

export const put = (path, body, options = {}) => request(path, { ...options, method: "PUT", body })

export const remove = (path, options = {}) => request(path, { ...options, method: "DELETE" })

export default {
  request,
  get,
  post,
  patch,
  put,
  remove,
  buildQuery,
  normalizeError,
  getErrorMessage,
  getSessionId,
  getToken,
  API_URL
}
