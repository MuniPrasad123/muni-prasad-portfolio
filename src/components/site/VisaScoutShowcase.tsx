import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import styles from './VisaScoutShowcase.module.css'

const assets = '/project-thumbnails/visascout'
const stack = [
  ['Java 21 & Spring Boot', 'Owns the versioned HTTP API, request validation, the owner bearer check and paginated reads of the public snapshot.'],
  ['Python 3.12', 'Runs source adapters, normalization, deduplication, eligibility evidence checks and private resume and ATS workflows.'],
  ['React, TypeScript & Vite', 'Builds the public search interface and private owner workspace with shared types and responsive controls.'],
  ['SQLite', 'Stores canonical vacancy identities, revisions, evidence and synchronization history. Online backups make releases reversible.'],
  ['OCI Free Tier & systemd', 'Runs native services on the existing roughly 1 GB x86 instance. The release uses a 192 MiB JVM heap and one heavy Python worker slot.'],
  ['Nginx, HTTPS & Certbot', 'Nginx terminates TLS, rate-limits the public API and checks Basic Auth on owner routes. Let’s Encrypt issues the certificate, and Certbot handles renewal. Vercel DNS manages name resolution.'],
  ['Ollama & Llama 3.2', 'The local development configuration supports Llama 3.2 3B through Ollama for evidence-constrained experiments. OCI does not run Ollama or a Llama model. Production uses the deterministic path.'],
]

export function VisaScoutShowcase({ title }: { title: string }) {
  return <article className="page">
    <header className="page-hero">
      <Link className="text-link" href="/portfolio"><ArrowLeft size={14}/> Back to Selected Work</Link>
      <div className={`eyebrow ${styles.status}`}><span className="eyebrow-line"/>Early Public Beta · Under active development</div>
      <h1>{title}</h1>
      <p>Find international roles and see which eligibility claims are supported without exposing the private career workspace.</p>
      <div className="hero-actions"><a className="button button-gold" href="https://visascout.muniprasad.in/">Open VisaScout AI ↗</a><a className="button button-outline" href="#visascout-architecture">Explore architecture</a></div>
    </header>
    <div className="article-body case-study">
      <figure className={styles.media}><Image src={`${assets}/banner.png`} alt="VisaScout AI project banner with the public production catalogue" width={1200} height={630} sizes="(max-width: 760px) 100vw, 900px"/></figure>
      <dl className={styles.metrics} aria-label="Recorded launch metrics">
        <div><dt>Stored private vacancies</dt><dd>657</dd></div><div><dt>Public listings at deployment</dt><dd>48</dd></div><div><dt>Successful discovery sources</dt><dd>22</dd></div><div><dt>Production loopback p95</dt><dd>1,623 ms</dd></div>
      </dl>
      <section className="detail-block"><h2>What I built</h2>
        <p>Duplicate and stale job postings make it hard to tell whether a role is still open. Even a current listing can leave sponsorship and work location unclear. I built VisaScout to track availability, sponsorship, geography and technical fit as separate signals.</p>
        <ul className="case-decisions"><li><strong>Public catalogue.</strong> Search and filter a time-limited, read-only snapshot. Jobicy is the only public listing source. Publisher attribution and application links stay with each listing.</li><li><strong>Private owner workspace.</strong> Review JD requirements, resume evidence, ATS checks and application drafts. Resume data and administrative operations remain protected.</li></ul>
        <p>The launch snapshot contained 48 publisher-checked Jobicy listings. The 657 vacancies were the separate private inventory. No verified sponsorship or India-remote eligibility was established for the launch listings.</p>
      </section>
      <section className="detail-block" id="visascout-architecture"><h2>Architecture and security</h2>
        <p>Anonymous requests reach an exact read-only route at Nginx and Spring Boot, then read a separate public projection. Owner requests pass Basic Auth at Nginx and a separate bearer check at the API. The Java and internal web listeners stay on loopback, and anonymous browsing cannot start a Python job.</p>
        <figure className={styles.media}><Image src={`${assets}/architecture.svg`} alt="Public and owner request paths across Nginx, Java, Python and private SQLite" width={990} height={376} unoptimized/><figcaption>Public reads and private owner operations</figcaption></figure>
        <figure className={styles.media}><Image src={`${assets}/infrastructure.svg`} alt="OCI infrastructure diagram showing DNS, HTTPS ingress, loopback services, backup and rollback" width={990} height={376} unoptimized/><figcaption>OCI Free Tier networking, deployment and recovery</figcaption></figure>
        <h3>Discovery sequence</h3>
        <ol className="case-decisions"><li>Read permitted sources using request limits and checkpoints.</li><li>Normalize listings, resolve duplicate identities and store revisions in SQLite.</li><li>Check availability and look for role-level visa or geographic evidence.</li><li>Recheck publisher status and project approved fields into the expiring public snapshot.</li></ol>
      </section>
      <section className="detail-block"><h2>Technology responsibilities</h2><dl className={styles.stack}>{stack.map(([name, responsibility]) => <div key={name}><dt>{name}</dt><dd>{responsibility}</dd></div>)}</dl></section>
      <section className="detail-block"><h2>Engineering challenges and measured results</h2>
        <p>Parallel owner dashboard reads initially competed for one Python worker and returned HTTP 429. I queued those reads and moved public reads to a separate cached projection. A reboot also revealed a missing systemd service dependency. I corrected the startup order and verified service recovery and SQLite persistence.</p>
        <p>The controlled discovery run completed in 137.1 seconds across 22 successful sources and recorded 26 duplicate observations. In a bounded production loopback TLS test, all 32 requests at concurrency eight returned HTTP 200. Median latency was 1,146 ms, p95 was 1,623 ms and JVM RSS was about 156 MiB. No JVM swap or kernel OOM events were observed during the recorded checks. A separate 96-request burst returned 44 HTTP 429 responses.</p>
      </section>
      <section className="detail-block"><h2>Public application screenshots</h2><div className={styles.screens}>
        <figure className={styles.media}><Image src={`${assets}/application-desktop.png`} alt="Live desktop catalogue with job filters and attributed Jobicy listings" width={1280} height={900}/><figcaption>Desktop public catalogue at launch</figcaption></figure>
        <figure className={styles.media}><Image src={`${assets}/application-mobile.png`} alt="Live mobile catalogue with responsive search filters and source attribution" width={390} height={844}/><figcaption>Mobile public catalogue at launch</figcaption></figure>
      </div></section>
      <section className="detail-block"><h2>Roadmap</h2><p>Improve employer evidence and review further source permissions before expanding coverage. Track catalogue freshness separately from private discovery. Keep private synchronization and automated deployments off until their own approvals.</p></section>
      <div className="case-footer"><Link className="text-link" href="/portfolio">← More Selected Work</Link><a className="text-link" href="https://visascout.muniprasad.in/">Visit live beta ↗</a></div>
    </div>
  </article>
}
