// Chat de IA (/ai) y copiloto del panel (/admin/ai).
// El chat funciona con o sin token: el invitado se identifica con el x-session-id.

import http from "../http"

// POST /ai/chat -> { message, sessionId? } devuelve { success, reply, sessionId, referencedProducts }
export const chat = ({ message, sessionId }) => http.post("/ai/chat", { message, sessionId })

// GET /ai/chat/:sessionId -> historial de la conversación
export const getHistory = (sessionId) => http.get(`/ai/chat/${sessionId}`)

// DELETE /ai/chat/:sessionId -> borra la conversación
export const deleteSession = (sessionId) => http.remove(`/ai/chat/${sessionId}`)

// POST /admin/ai/generate-product-copy (solo admin) -> { name, category, keywords? }
// devuelve { description, tags, suggestedDiscountText }
export const generateProductCopy = (input) => http.post("/admin/ai/generate-product-copy", input)

export default { chat, getHistory, deleteSession, generateProductCopy }
