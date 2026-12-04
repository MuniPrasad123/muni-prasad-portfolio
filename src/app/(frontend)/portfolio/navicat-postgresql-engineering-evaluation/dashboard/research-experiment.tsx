'use client'

import { useState } from 'react'
import type { researchExperiments } from './research-data'
import styles from './research.module.css'

export function ResearchExperiment({ experiments }: { experiments: typeof researchExperiments }) {
  const [active, setActive] = useState(0)
  const experiment = experiments[active]
  return (
    <>
      <div className={styles.controls} role="group" aria-label="Choose an experiment">
        {experiments.map((item, i) => (
          <button className={active === i ? 'button button-gold' : 'button button-outline'} type="button"
            aria-pressed={active === i} key={item.id} onClick={() => setActive(i)}>
            {item.title}
          </button>
        ))}
      </div>
      <div className={styles.result} aria-live="polite">
        <h3>{experiment.title}</h3>
        <p className={experiment.id === 'NAV-R001' ? styles.median : styles.metric}>{experiment.metric}</p>
        <p>{experiment.scope}</p>
        <p>{experiment.plan}</p>
      </div>
      <details key={experiment.id} className={styles.details}>
        <summary>Compare the SQL and execution plans</summary>
        <div className={styles.comparison}>
          <section><h3>Original SQL</h3><pre><code>{experiment.before}</code></pre></section>
          <section><h3>{experiment.id === 'NAV-R002' ? 'Covering index · same SELECT' : 'Optimized SQL'}</h3><pre><code>{experiment.after}</code></pre></section>
        </div>
        <ul className={styles.evidence}>
          {experiment.evidence.map(([label, file]) => <li key={file}><a className="text-link" href={'/research/navicat/' + file}>{label} ↗</a></li>)}
        </ul>
      </details>
    </>
  )
}
