// Turns /s/Ab3x9K into /app/#s=Ab3x9K, where the app opens the shared diagram.
var match = /^\/s\/([A-Za-z0-9]{6})\/?$/.exec(location.pathname)
if (match) location.replace('/app/#s=' + match[1])
