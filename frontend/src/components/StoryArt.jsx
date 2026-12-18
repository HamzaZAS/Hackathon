const petals = Array.from({ length: 13 }, (_, i) => i * 360 / 13)

export function Sunflowers() {
  return <div className="sunflowers" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => (
    <div className={'sunflower flower-' + i} key={i}>
      <i className="flower-stem" /><i className="flower-leaf" /><i className="flower-leaf opposite" />
      <div className="flower-head">{petals.map((angle) => <i className="petal" style={{ '--angle': angle + 'deg' }} key={angle} />)}<i className="flower-center" /></div>
    </div>
  ))}</div>
}

export function Meadow() {
  return <div className="meadow art-frame" aria-hidden="true">
    <i className="meadow-sun" /><div className="meadow-bank" /><Sunflowers />
    <div className="rabbit-track"><div className="rabbit"><i /><i /><b /><span /></div></div>
    <div className="bird-track"><div className="field-bird"><i /><b /><span /></div></div>
    <div className="bee-track"><div className="field-bee"><i /><i /></div></div>
  </div>
}

export function LeafPrint() {
  return <div className="leaf-print art-frame" aria-hidden="true">
    <div className="leaf-study"><i /><i /><i /><i /><i /><i /></div>
    <div className="study-lens" />
  </div>
}

export function FieldLens() {
  return <div className="field-lens art-frame" aria-hidden="true">
    <Sunflowers /><div className="lens-brackets"><i /><i /><i /><i /></div>
  </div>
}