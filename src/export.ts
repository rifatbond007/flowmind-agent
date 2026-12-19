// Saves the diagram as a file. Styles live in CSS, so they are copied onto a clone of the SVG first.
const PROPS = ['fill', 'stroke', 'stroke-width', 'font-family', 'font-size', 'font-weight', 'text-anchor']

function standalone(svg: SVGSVGElement): { text: string; width: number; height: number } {
  const { width, height } = svg.viewBox.baseVal
  const copy = svg.cloneNode(true) as SVGSVGElement
  const from = svg.querySelectorAll<SVGElement>('path, rect, text')
  copy.querySelectorAll<SVGElement>('path, rect, text').forEach((el, i) => {
    const source = from[i]
    if (!source) return
    const style = getComputedStyle(source)
    for (const p of PROPS) el.setAttribute(p, style.getPropertyValue(p))
    if (source.classList.contains('async') || source.parentElement?.classList.contains('external')) {
      if (source.tagName !== 'text') el.setAttribute('stroke-dasharray', '5 4')
    }
    el.removeAttribute('pathLength')
  })
  copy.querySelectorAll('.packet').forEach((el) => el.remove())
  copy.setAttribute('width', String(width)) // the size on screen depends on the zoom
  copy.setAttribute('height', String(height))
  copy.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'))
  copy.querySelectorAll('[tabindex]').forEach((el) => el.removeAttribute('tabindex'))

  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
  bg.setAttribute('width', '100%')
  bg.setAttribute('height', '100%')
  bg.setAttribute('fill', getComputedStyle(document.body).backgroundColor)
  copy.prepend(bg)
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  return { text: new XMLSerializer().serializeToString(copy), width, height }
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const fileName = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'diagram'

export async function exportDiagram(svg: SVGSVGElement, title: string, type: 'svg' | 'png') {
  const { text, width, height } = standalone(svg)
  const blob = new Blob([text], { type: 'image/svg+xml' })
  if (type === 'svg') return save(blob, `${fileName(title)}.svg`)

  const url = URL.createObjectURL(blob)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = width * 2
    canvas.height = height * 2
    canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
    const png = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
    if (!png) throw new Error('PNG export failed')
    save(png, `${fileName(title)}.png`)
  } finally {
    URL.revokeObjectURL(url)
  }
}
