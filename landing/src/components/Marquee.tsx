import './Marquee.css'

const items = [
  'T. Nagar',
  'Anna Nagar',
  'Adyar',
  'Velachery',
  'Nungambakkam',
  'Mylapore',
  'OMR',
  'ECR',
  'Guindy',
  'Porur',
  'Besant Nagar',
  'Alwarpet',
]

export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((dup) => (
          <div className="marquee__group" key={dup}>
            {items.map((it) => (
              <span className="marquee__item" key={it}>
                <span className="marquee__dot" />
                {it}
              </span>
            ))}
            <span className="marquee__item marquee__item--tag">Now booking</span>
          </div>
        ))}
      </div>
    </div>
  )
}
