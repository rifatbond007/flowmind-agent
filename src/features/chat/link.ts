/** Opens the app and sends `prompt`. It travels after the #, which browsers never send, so it stays out of server logs. */
export const appLink = (prompt: string) => `/app/#q=${encodeURIComponent(prompt)}`
