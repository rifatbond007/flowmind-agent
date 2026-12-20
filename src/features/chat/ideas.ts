/** Starter prompts, used by the empty chat and the landing page. */
export const IDEAS = [
  'I want to build an ecommerce backend',
  'Design a ride sharing app like Uber',
  'A chat app with file sharing and push notifications',
]

/** Opens the app and sends `prompt`. It travels after the #, which browsers never send, so it stays out of server logs. */
export const appLink = (prompt: string) => `/app/#q=${encodeURIComponent(prompt)}`
