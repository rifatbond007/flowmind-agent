/** Empty when one server runs the pages and the API. GitHub Pages cannot run the API, so there it is another address. */
const API = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export const apiUrl = (path: string) => `${API}${path}`
