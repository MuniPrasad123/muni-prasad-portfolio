import { helpCorner } from '@/data/helpcorner'

export function HelpCornerShowcase() {
  return <section className="detail-block" aria-labelledby="helpcorner-overview-title">
    <div className="eyebrow">Community donation coordination</div>
    <h2 id="helpcorner-overview-title">From pledge to delivery</h2>
    <h3>The problem: an offer can get lost between people</h3>
    <p>A donor has groceries to share, but does not know who can collect them. A distributor needs to know which offers still need attention. A recipient needs support and a clear next step. Without a shared workflow, people rely on separate calls and messages, and a recorded pledge can be mistaken for a completed handoff.</p>
    <p>I designed and developed HelpCorner to connect people offering resources, distributors arranging the handoff, and recipients who need them. The Flutter app lets participants follow a donation after the initial pledge and see how far it has progressed.</p>
    <h3>Watch the donation walkthrough</h3>
    <video controls playsInline preload="metadata" poster="/demo/helpcorner/story/poster.png" style={{width:'100%',height:'auto',borderRadius:14,background:'#173f32'}} aria-label="HelpCorner customer problem, donor, distributor and recipient journeys with Indian male English narration">
      <source src="/demo/helpcorner/story/helpcorner-story.mp4" type="video/mp4" />
      <track kind="captions" src="/demo/helpcorner/story/captions.vtt" srcLang="en" label="English" />
      Your browser does not support video. <a href="/demo/helpcorner/story/helpcorner-story.mp4">Download the HelpCorner walkthrough</a>.
    </video>
    <p style={{fontSize:14}}>Animated donation journey with Indian male English synthetic narration and synchronized visible captions. The groceries example illustrates the workflow.</p>
    <h3>From a pledge to a handoff</h3>
    <p>Consider a donor offering a box of groceries. Registering the pledge tells a distributor what is available. Accepting it tells the donor someone has taken responsibility for distribution. The distributor can then coordinate the transfer with the recipient. Status updates let the donor follow the donation through delivery.</p>
    <p>The pledge records the offer. Distributor acceptance records responsibility for distribution. A recipient match connects the need to an offer. Progress updates distinguish these steps from the eventual handoff; a match or notification alone is not proof of delivery.</p>
    <h3>Three connected user journeys</h3>
    <div className="helpcorner-journeys">{helpCorner.journeys.map(journey=><section key={journey.role} aria-label={`${journey.role} workflow`}><span className="eyebrow">{journey.role}</span><h4>{journey.title}</h4><ol>{journey.steps.map(step=><li key={step}>{step}</li>)}</ol></section>)}</div>
    <h3>Identity, data and service access</h3>
    <dl className="helpcorner-responsibilities">{helpCorner.protections.map(([name,description])=><div key={name}><dt>{name}</dt><dd>{description}</dd></div>)}</dl>
    <p>The Spring APIs use the <code>/api</code> base path. This organizes endpoints; it is not an authentication or authorization control. Firebase/Firestore mobile profiles and updates have a separate responsibility from MongoDB backend workflow records.</p>
  </section>
}
