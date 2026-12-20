import { appLink, IDEAS } from '../../../../features/chat/index.ts'
import './Closing.css'

export function Closing() {
  return (
    <section className="closing">
      <div className="closing-panel grain">
        <h2>Describe your system.<br />See it drawn.</h2>
        <a className="button" href="/app/">Open the app</a>
        <ul aria-label="Or start with an example">
          {IDEAS.map((idea) => <li key={idea}><a className="tlink" href={appLink(idea)}>{idea}</a></li>)}
        </ul>
      </div>
    </section>
  )
}
