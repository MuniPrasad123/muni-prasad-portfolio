import Image from 'next/image'
import { helpCorner } from '@/data/helpcorner'

export function HelpCornerShowcase() {
  return <section className="detail-block" aria-labelledby="helpcorner-overview-title">
    <div className="eyebrow">Community donation coordination</div>
    <h2 id="helpcorner-overview-title">From pledge to delivery</h2>
    <p>I designed and developed HelpCorner to connect people offering resources, distributors arranging the handoff, and recipients who need them. The Flutter app lets participants follow a donation after the initial pledge and see how far it has progressed.</p>
    <figure style={{margin:'24px 0'}}>
      <Image src={helpCorner.image} alt={helpCorner.imageAlt} width={800} height={400} sizes="(max-width: 760px) 100vw, 690px" style={{width:'100%',height:'auto',borderRadius:14}} />
      <figcaption>The donation workflow and the services supporting participant updates.</figcaption>
    </figure>
    <h3>Watch the donation walkthrough</h3>
    <video controls playsInline preload="metadata" poster={helpCorner.image} style={{width:'100%',height:'auto',borderRadius:14,background:'#173f32'}} aria-label="HelpCorner donation pledge, distribution and tracking walkthrough">
      <source src="/demo/helpcorner/helpcorner-walkthrough.mp4" type="video/mp4" />
      Your browser does not support video. <a href="/demo/helpcorner/helpcorner-walkthrough.mp4">Download the HelpCorner walkthrough</a>.
    </video>
    <p style={{fontSize:14}}>Supplied walkthrough with English narration and visible burned-in captions.</p>
    <h3>From a pledge to a handoff</h3>
    <p>Consider a donor offering a box of groceries. Registering the pledge tells a distributor what is available. Accepting it tells the donor someone has taken responsibility for distribution. The distributor can then coordinate the transfer with the recipient. Status updates let the donor follow the donation through delivery.</p>
    <dl className="helpcorner-responsibilities">{helpCorner.participants.map(([role,description])=><div key={role}><dt>{role}</dt><dd>{description}</dd></div>)}</dl>
  </section>
}
