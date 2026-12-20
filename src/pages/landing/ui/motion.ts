// One switch for everything that moves on the landing page. It starts off for people who prefer reduced
// motion, and anyone can stop the page with the motion button. `data-motion="off"` does the same in the CSS.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

const prefersLess = matchMedia('(prefers-reduced-motion: reduce)')
const listeners = new Set<() => void>()
let still = false

export function setStill(next: boolean) {
  still = next
  document.documentElement.dataset.motion = next ? 'off' : 'on'
  listeners.forEach((tell) => tell())
}
setStill(prefersLess.matches)
prefersLess.addEventListener('change', (e) => setStill(e.matches))

const subscribe = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell) } }
export const useStill = () => useSyncExternalStore(subscribe, () => still)

/**
 * Plays steps 0, 1, 2 … in a loop while `ref` is on screen; `durations[n]` is how long step n shows (ms).
 * The last step is the finished state, so that is what people see when motion is off.
 */
export function useSteps(durations: readonly number[], threshold = 0.3) {
  const ref = useRef<HTMLDivElement>(null)
  const last = durations.length - 1
  const isStill = useStill()
  const [visible, setVisible] = useState(false)
  const [step, setStep] = useState(isStill ? last : 0)
  const [run, setRun] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), { threshold })
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [threshold])

  useEffect(() => {
    if (isStill) {
      if (!started.current) setStep(last) // stopped before it ever played
      return
    }
    if (!visible) return
    started.current = true
    const id = setTimeout(() => {
      setStep(step === last ? 0 : step + 1)
      if (step === last) setRun(run + 1)
    }, durations[step])
    return () => clearTimeout(id)
  }, [isStill, visible, step, run, last, durations])

  return { ref, step, setStep, run, playing: visible && !isStill }
}

/** Adds `in` to every [data-reveal] element when it scrolls into view. */
export function useReveal() {
  useEffect(() => {
    const watch = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        target.classList.add('in')
        watch.unobserve(target)
      }
    }, { threshold: 0.08 })
    document.querySelectorAll('[data-reveal]').forEach((el) => watch.observe(el))
    return () => watch.disconnect()
  }, [])
}
