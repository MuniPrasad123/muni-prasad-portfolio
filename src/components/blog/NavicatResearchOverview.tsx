import styles from './NavicatResearchOverview.module.css'

const context = [
  ['1,000,000', 'Synthetic orders'],
  ['200,411', 'Qualifying orders'],
  ['3', 'SQL optimization experiments'],
  ['4', 'Navicat feature areas evaluated'],
]

function Flow({ steps }: { steps: string[] }) {
  return <ol className={styles.flow}>{steps.map(step => <li key={step}>{step}</li>)}</ol>
}

function Comparison({ label, before, after, values }: {
  label: string
  before: string
  after: string
  values: [number, number]
}) {
  return <div className={styles.comparison}>
    <h4>{label}</h4>
    {([['Before', before], ['After', after]] as const).map(([name, value], index) =>
      <div className={styles.measurement} key={name}>
        <span>{name}</span><strong>{value}</strong>
        <div className={styles.track} aria-hidden="true"><span style={{ width: `${100 * values[index] / values[0]}%` }}/></div>
      </div>
    )}
  </div>
}

export function NavicatResearchOverview() {
  return <section className={styles.research} aria-labelledby="navicat-research-heading">
    <div className={styles.overview} id="navicat-overview">
      <h2 id="navicat-research-heading">One Million Orders. Three PostgreSQL Performance Problems.</h2>
      <p>PostgreSQL 18.7 · Navicat Premium 18 Enterprise · Controlled synthetic e-commerce dataset</p>
      <dl className={styles.context}>{context.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <h3>Conceptual customer journey</h3>
      <Flow steps={['Customer opens order history', 'Order History API', 'PostgreSQL query', 'Latest 20 orders']}/>
      <p>Measurements were taken in PostgreSQL. Java and Spring Boot runtime performance was outside the scope of this evaluation.</p>
    </div>
    <h2>What changed in each query plan</h2>
    <p>Illustrative execution flows. The captured Navicat plans appear alongside the SQL below.</p>
    <div className={styles.results}>
      <section id="navicat-date-card" className={styles.card}>
        <h3>1. Non-SARGable date filtering</h3>
        <p>A shopper filters orders by date. Applying a date expression to the timestamp makes PostgreSQL evaluate the date separately in the tested plan. Direct UTC bounds let the index apply the range.</p>
        <div className={styles.flows}>
          <div><h4>Before</h4><Flow steps={['Index Only Scan', 'Separate Filter', 'Limit']}/></div>
          <div><h4>After</h4><Flow steps={['Index Only Scan with timestamp Index Cond', 'Limit']}/></div>
        </div>
        <div className={styles.neutral}><Comparison label="Median execution time" before="0.083 ms" after="0.074 ms" values={[0.083, 0.074]}/></div>
        <p className={styles.note}>Five alternating measurement pairs had overlapping timing ranges. The stronger finding is the move from Filter to Index Cond.</p>
      </section>
      <section id="navicat-index-card" className={styles.card}>
        <h3>2. Composite covering index</h3>
        <p>A shopper wants the latest 20 orders. Without a suitable index, PostgreSQL scans and sorts before returning the page. A covering index matches the customer filter and sort order and supplies the requested columns.</p>
        <div className={styles.flows}>
          <div><h4>Before</h4><Flow steps={['Parallel Sequential Scan', 'Top-N Sort', 'Gather Merge', 'Limit']}/></div>
          <div><h4>After</h4><Flow steps={['Index Only Scan', 'Limit']}/></div>
        </div>
        <div className={styles.charts}>
          <Comparison label="Execution time" before="278.733 ms" after="0.464 ms" values={[278.733, 0.464]}/>
          <Comparison label="Shared buffer hits" before="9,019" after="4" values={[9019, 4]}/>
        </div>
        <p className={styles.note}>99.83% lower execution time in the controlled single runs. Both plans returned the same 20 ordered records.</p>
      </section>
      <section id="navicat-pagination-card" className={styles.card}>
        <h3>3. Deep OFFSET pagination</h3>
        <p>A shopper navigates deep into order history. OFFSET walks past earlier rows. Keyset pagination starts from the available <code>created_at</code> and <code>order_id</code> cursor.</p>
        <div className={styles.flows}>
          <div><h4>Before · OFFSET 100000 LIMIT 20</h4><Flow steps={['Index scan produces 100,020 rows', 'Discard the first 100,000', 'Return 20']}/></div>
          <div><h4>After · Keyset pagination</h4><Flow steps={['Start from the available cursor', 'Return 20']}/></div>
        </div>
        <div className={styles.charts}>
          <Comparison label="Execution time" before="977.196 ms" after="15.566 ms" values={[977.196, 15.566]}/>
          <Comparison label="Scan output rows" before="100,020" after="20" values={[100020, 20]}/>
        </div>
        <p className={styles.note}>98.41% lower execution time in single runs. Both queries returned the same 20 ordered records. Cursor discovery took 110.917 ms and was measured separately.</p>
      </section>
    </div>
  </section>
}

export function NavicatWalkthrough({ src, captions }: { src: string; captions?: string }) {
  return <section id="lesson-video" className={styles.walkthrough}>
    <h2>Watch the 4:17 technical walkthrough</h2>
    <p>Follow the original SQL, actual Navicat execution plans, and PostgreSQL measurements.</p>
    <video controls playsInline preload="metadata" width={1280} height={720} src={src}
      poster="/research/navicat/covering-index-plans.png" aria-label="Navicat PostgreSQL performance walkthrough">
      {captions && <track kind="captions" src={captions} srcLang="en" label="English"/>}
    </video>
    <p><a href={src}>Open the video separately</a>{captions && <> · <a href={captions} download>Download captions</a></>}</p>
  </section>
}
