export default function Botanical({ compact = false }) {
  return (
    <div className={compact ? 'botanical compact' : 'botanical'} aria-hidden="true">
      <span className="orbit orbit-one" />
      <span className="orbit orbit-two" />
      <div className="plant">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => <i className={'leaf leaf-' + n} key={n} />)}
        <i className="stem" />
      </div>
      <span className="spark spark-one" />
      <span className="spark spark-two" />
      <span className="spark spark-three" />
    </div>
  )
}