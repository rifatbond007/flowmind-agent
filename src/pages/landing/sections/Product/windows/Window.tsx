import type { ReactNode, Ref } from 'react'
import { MotionButton } from '../../../ui/index.tsx'
import './windows.css'

/** An app window that plays one step of the product. Everything in it is a written example. */
export function Window({ title, children, ref }: { title: string; children: ReactNode; ref: Ref<HTMLDivElement> }) {
  return (
    <div className="window" ref={ref}>
      <div className="window-head">
        <div><p>{title}</p><p>Example, not a live answer</p></div>
        <MotionButton />
      </div>
      {children}
    </div>
  )
}
