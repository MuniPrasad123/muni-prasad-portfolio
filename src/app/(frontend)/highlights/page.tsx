import type { Metadata } from 'next'
import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import { PageHero } from '@/components/site/PageHero'
import { credentials } from '@/data/site'
import { learningBadgeGroups } from '@/data/learningBadges'
export const metadata: Metadata = { title: 'Credentials | Muni Prasad', description: 'Certifications, accreditations, courses, and training with links to the original credential pages.', alternates: { canonical: '/highlights' } }
const groups=[{title:'Certifications',types:['Certification']},{title:'Accreditations',types:['Accreditation']},{title:'Courses & training',types:['Course badge','Training badge']}]
export default function HighlightsPage(){return <div className="page">
  <PageHero label="Credentials" title={<>Continued learning.<br/><em>Clear credentials.</em></>} description="Cloud architecture, integration, containers, APIs, and AI foundations complement my Java and enterprise commerce work. Open a card to view its original credential page or certificate document."/>
  {groups.map(group=><section className="credentials-group learning-badge-group" key={group.title}><h2>{group.title}</h2><div className="credentials-grid learning-badge-grid">{credentials.filter(item=>group.types.includes(item.category)).map(item=><a className="credential-card badge-card learning-badge-card" key={item.title} href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.title} credential (new tab)`}>
    <div className="learning-badge-art"><Image src={item.image} alt={item.image.includes('issuer-')?`${item.issuer} issuer logo`:`${item.title} credential image`} width={80} height={80} sizes="80px"/>{item.image.includes('issuer-')&&<span className="issuer-art-label">Issuer logo</span>}</div>
    <span className="credential-kind">{item.issuer} · {item.category}</span><h3>{item.title}</h3><p>{item.description}</p>
    <div className="credential-listed"><span>{item.issuer==='Kibo'?'View certificate document':'View original credential'}</span><ArrowUpRight size={15}/></div>
  </a>)}</div></section>)}
  {learningBadgeGroups.filter(group=>group.items.length>0).map(group=><section className="credentials-group learning-badge-group" key={group.title}>
    <h2>{group.title}<span className="learning-badge-count">{group.items.length}</span></h2><p>{group.description}</p>
    <div className="credentials-grid learning-badge-grid">{group.items.map(item=><a className="credential-card badge-card learning-badge-card" key={item.title} href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.title} badge record (new tab)`}>
      <div className="learning-badge-art"><Image src={item.image} alt={`${item.title} — official badge artwork`} width={80} height={80} sizes="80px"/></div>
      <span className="credential-kind">{item.issuer}</span><h3>{item.title}</h3><p>{item.description.split('. ')[0]}.</p>
      <div className="credential-listed"><span>{group.title==='Microsoft Learn badges'?'View achievement':group.title==='Credly badges'?'View badge':'View profile'}</span><ArrowUpRight size={13}/></div>
    </a>)}</div>
  </section>)}
</div>}

