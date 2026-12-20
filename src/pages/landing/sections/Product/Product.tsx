import { Hl, Icon, on } from '../../ui/index.tsx'
import './Product.css'
import type { ProductProps } from './products.tsx'

export function Product({ id, title, tone, flip = false, body, cta, features, window }: ProductProps) {
  return (
    <section id={id} className={`product narrow ${tone}` + on(flip, 'flip')}>
      <div className="product-head" data-reveal>
        <div>
          <h3><Hl tone={tone}>{title}</Hl></h3>
          <p>{body}</p>
        </div>
        <a className="button soft" href={cta[1]}>{cta[0]}</a>
      </div>
      <div className="product-box" data-reveal>
        <div className="features">
          {features.map(({ icon, label, text, link }) => (
            <div key={label}>
              <h4><Icon name={icon} />{label}</h4>
              <p>{text}</p>
              <a className="tlink" href={link[1]}>{link[0]}</a>
            </div>
          ))}
        </div>
        <div className="art grain">{window}</div>
      </div>
    </section>
  )
}
