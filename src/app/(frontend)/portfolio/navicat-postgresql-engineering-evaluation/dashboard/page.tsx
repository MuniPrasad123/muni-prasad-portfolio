import Link from 'next/link'
import type { Metadata } from 'next'
import { ResearchExperiment } from './research-experiment'
import { researchExperiments } from './research-data'
import styles from './research.module.css'

const project = '/portfolio/navicat-postgresql-engineering-evaluation'
const assets = '/research/navicat'

export const metadata: Metadata = {
  title: 'Navicat PostgreSQL Research Dashboard | Muni Prasad',
  description: 'Compare three PostgreSQL query plans and measured results from an independent one-million-order lab.',
  alternates: { canonical: project + '/dashboard' },
}

export default function NavicatResearchDashboard() {
  return (
    <article className="page">
      <header className="page-hero">
        <Link className="text-link" href={project}>← Back to the case study</Link>
        <h1>How PostgreSQL found the latest 20 orders</h1>
        <p>Compare three query changes from my independent Navicat Premium 18 evaluation.</p>
        <div className="hero-actions">
          <a className="button button-gold" href="#experiments">Compare the experiments</a>
          <a className="button button-outline" href="#demonstration">Watch technical demonstration</a>
        </div>
      </header>
      <div className="article-body case-study">
        <section className="detail-block" id="experiments">
          <h2>Performance laboratory</h2>
          <p>One customer and a three-day UTC window matched 200,411 of the lab’s 1,000,000 synthetic orders. Both alternatives in each comparison returned the same 20 records in order.</p>
          <ResearchExperiment experiments={researchExperiments} />
        </section>
        <section className="detail-block" id="demonstration">
          <h2>Technical demonstration</h2>
          <p>4:17 · English captions appear in the video.</p>
          <video className={styles.video} controls preload="none" playsInline width={1920} height={1080} aria-label="PostgreSQL performance demonstration">
            <source src={assets + '/performance-review.mp4'} type="video/mp4" />
            <track kind="captions" src={assets + '/performance-review.vtt'} srcLang="en" label="English" />
          </video>
        </section>
        <section className="detail-block">
          <h2>Navicat features evaluated</h2>
          <dl className={styles.features}>
            <div><dt>Explain and Visual Explain</dt><dd>I compared plan structure in Navicat with analyzed PostgreSQL output for actual rows, buffers, and execution time.</dd></div>
            <div><dt>Real-Time Error Detection</dt><dd>I compared editor warnings with PostgreSQL results on valid and invalid statements.</dd></div>
            <div><dt>Code Insight</dt><dd>I reviewed completions for tables, joins, and CTEs, along with metadata and navigation.</dd></div>
            <div><dt>Fill with AI</dt><dd>I tested local Ollama generation, preview review, and database validation in a separate sandbox.</dd></div>
          </dl>
        </section>
        <section className="detail-block">
          <h2>Method and limits</h2>
          <p>I ran Navicat Premium 18.0.8 Enterprise against PostgreSQL 18.7 in Docker. PostgreSQL executed the queries. Navicat helped me inspect, compare, and validate the plans.</p>
          <p>The date experiment used five alternating pairs with overlapping timing ranges. Index and pagination timings were single lab runs. Cursor discovery was measured separately. Java and Spring Boot runtime performance was outside the evaluation.</p>
          <p><strong>Disclosure.</strong> Navicat provided complimentary evaluation access and offered an annual subscription in connection with publication.</p>
          <a className="text-link" href={assets + '/research-completion.webp'}>Open the research infographic ↗</a>
        </section>
      </div>
    </article>
  )
}
