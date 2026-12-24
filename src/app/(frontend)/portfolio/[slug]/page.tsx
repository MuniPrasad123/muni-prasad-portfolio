import { HelpCornerShowcase } from '@/components/site/HelpCornerShowcase'
import { helpCorner } from '@/data/helpcorner'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { portfolioProjects } from '@/data/site'
import { caseNotes } from '@/data/engineering'
import { ProjectDetails } from '@/components/site/ProjectDetails'
import { DharmaShowcase } from '@/components/site/DharmaShowcase'
import { MuniAiShowcase } from '@/components/site/MuniAiShowcase'
import { HimajaShowcase } from '@/components/site/HimajaShowcase'
import { VisaScoutShowcase } from '@/components/site/VisaScoutShowcase'

type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){return portfolioProjects.map(project=>({slug:project.slug}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const{slug}=await params
  const project=portfolioProjects.find(p=>p.slug===slug)
  if (slug === 'visascout-ai' && project) {
    const title = 'VisaScout AI Engineering Case Study | Muni Prasad K'
    const description = 'An Early Public Beta for international job discovery, built with Java 21, Spring Boot, Python, React and SQLite on Oracle Cloud Free Tier.'
    const url = '/portfolio/visascout-ai'
    const image = '/project-thumbnails/visascout/banner.png'
    return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, type: 'article', images: [{ url: image, width: 1200, height: 630, alt: 'VisaScout AI public engineering showcase' }] }, twitter: { card: 'summary_large_image', title, description, images: [image] } }
  }
  if(slug==='helpcorner') return {title:{absolute:'HelpCorner | Community Donation Platform | Muni Prasad K'},description:helpCorner.description,alternates:{canonical:'/portfolio/helpcorner'},openGraph:{title:'HelpCorner | Community Donation Platform | Muni Prasad K',description:helpCorner.description,url:'/portfolio/helpcorner',images:[{url:helpCorner.image,width:800,height:400,alt:helpCorner.imageAlt}]}}
  return project?{title:`${project.title} | Muni Prasad`,description:project.problemStatement,alternates:{canonical:`/portfolio/${slug}`}}:{title:'Case study not found | Muni Prasad'}
}
export default async function ProjectDetailPage({params}:Props){
  const{slug}=await params
  const project=portfolioProjects.find(p=>p.slug===slug)
  if(!project)notFound()
  if (slug === 'visascout-ai') return <VisaScoutShowcase title={project.title}/>
  const notes=caseNotes[slug]
  return <article className="page">
    <header className="page-hero"><Link className="text-link" href="/portfolio"><ArrowLeft size={14}/> Back to selected work</Link><div className="eyebrow" style={{marginTop:25}}><span className="eyebrow-line"/>{project.context}</div><h1>{project.title}</h1><p>{project.problemStatement}</p><div className="detail-meta">{project.stack.map(tag=><span className="tag" key={tag}>{tag}</span>)}</div></header>
    <div className="article-body case-study">
      {slug==='navicat-postgresql-engineering-evaluation'&&<nav className="hero-actions" aria-label="Navicat research resources">
        <Link className="button button-gold" href="/portfolio/navicat-postgresql-engineering-evaluation/dashboard">Explore Research Dashboard</Link>
        <Link className="button button-outline" href="/portfolio/navicat-postgresql-engineering-evaluation/dashboard#demonstration">Watch Technical Demonstration</Link>
      </nav>}
      {slug==='helpcorner'&&<HelpCornerShowcase/>}
      {slug==='muniai'&&<MuniAiShowcase/>}
      {slug==='dharmaai'&&<DharmaShowcase/>}
      {slug==='himaja-communication-erp'&&<HimajaShowcase/>}
      <section className="detail-block"><h2>My contribution</h2><p>{project.role}</p></section>
      <section className="detail-block"><h2>{slug==='helpcorner'?'How I built it':'Technical approach'}</h2><p>{project.approach}</p>{notes&&<ul className="case-decisions">{notes.decisions.map(item=><li key={item}>{item}</li>)}</ul>}</section>
      <ProjectDetails type={project.diagram} title={project.title}/>
      {notes?.validation&&<section className="detail-block"><h2>Testing & validation</h2><p>{notes.validation}</p></section>}
      {(project.outcome||notes?.lesson)&&<section className="detail-block"><h2>{slug==='helpcorner'?'What the workflow gives users':'Outcome & lessons'}</h2>{project.outcome&&<p>{project.outcome}</p>}{notes?.lesson&&<p>{notes.lesson}</p>}</section>}
      <details className="source-note"><summary>Project context & evidence</summary><p>{notes?.evidence}</p>{project.context==='Professional contribution'?<p>Client source code is not published here.</p>:slug==='muniai'?<p><a href="https://github.com/MuniPrasad123/muniai">Public source code and recorded demonstration</a> are available above.</p>:slug==='dharmaai'?<p><a href="https://github.com/MuniPrasad123/dharmaai-voice-book-assistant">Public source code and recorded demonstration</a> are available above.</p>:slug==='himaja-communication-erp'?<p><a href="https://www.himajacommunications.com/" target="_blank" rel="noreferrer">Live storefront</a> and an edited walkthrough are available above.</p>:slug==='helpcorner'?<p>The supplied walkthrough is available above.</p>:<p>A public repository or demo link has not been provided for this project.</p>}</details>
      <div className="case-footer"><Link className="text-link" href="/portfolio">← More selected work</Link><Link className="text-link" href="/contact">Discuss a similar challenge ↗</Link></div>
    </div>
  </article>
}

