// Configuración de entorno del front.
// El valor real se define en .env (VITE_API_URL); .env.example documenta la variable.
const FALLBACK_API_URL = "http://localhost:3000"

export const API_URL = import.meta.env.VITE_API_URL || FALLBACK_API_URL
