// Runs before the page is painted, so dark mode never flashes white.
var theme
try { theme = localStorage.getItem('theme') } catch (e) { /* private mode */ }
if (theme !== 'light' && theme !== 'dark') theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
document.documentElement.dataset.theme = theme
