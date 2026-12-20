/** Two linked boxes: one drawn, one filled in. The same mark is the favicon. */
export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
      <rect x="3.5" y="4.5" width="11" height="11" />
      <path d="M9 15.5V23h8" />
      <rect x="17.5" y="17.5" width="11" height="11" fill="currentColor" className="logo-box" />
    </svg>
  )
}

export const Brand = () => <a className="wordmark" href="/" aria-label="FlowMind home"><Logo />FlowMind</a>
