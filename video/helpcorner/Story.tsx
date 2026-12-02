import React from 'react'
import {AbsoluteFill, Audio, Composition, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion'
import preview from './preview-timeline.json'

type Cue={start:number;end:number;text:string}
type Scene={phase:string;label:string;title:string;note:string;nodes:string[];voice:string;seconds:number;from:number;frames:number;audio:string;cues:Cue[]}
export type Timeline={fps:number;durationInFrames:number;voice:string;scenes:Scene[];cues:Cue[]}
type Props={timeline:Timeline;exportMode:boolean;draft:boolean}
const colors=['#edc886','#80c6ec','#8fe2bd']
function Person({role,color}:{role:number;color:string}){
 return <svg width="82" height="82" viewBox="0 0 82 82" fill="none" stroke={color} strokeWidth="3"><circle cx="41" cy="20" r="12"/><path d="M19 65V53c0-16 44-16 44 0v12"/>{role===0?<path d="M27 57h28v20H27zm0 0 14-8 14 8M41 57v20"/>:role===1?<><rect x="24" y="46" width="35" height="30" rx="5"/><path d="m32 59 6 6 13-13"/></>:<path d="M41 76 26 61c-11-11 4-23 15-11 11-12 26 0 15 11Z"/>}</svg>
}
export function HelpCornerStory({timeline,exportMode,draft}:Props){
 const frame=useCurrentFrame(),index=Math.max(0,timeline.scenes.findIndex(s=>frame>=s.from&&frame<s.from+s.frames)),scene=timeline.scenes[index],local=frame-scene.from
 const active=scene.phase==='donor'?0:scene.phase==='distributor'?1:scene.phase==='recipient'?2:-1
 const cue=scene.cues.find(c=>local/30>=c.start&&local/30<c.end)
 const statuses=['Pledge created','Accepted','In transit','Delivered'],status=Math.min(3,Math.floor(local/Math.max(1,scene.frames/4)))
 return <AbsoluteFill style={{background:'linear-gradient(135deg,#061d16,#0d3426)',color:'#f7f1e5',fontFamily:'Arial'}}>
  {!exportMode&&timeline.scenes.filter(s=>s.audio).map((s,i)=><Sequence key={i} from={s.from} durationInFrames={s.frames}><Audio src={staticFile(s.audio)}/></Sequence>)}
  <div style={{position:'absolute',right:-240,top:-400,width:1000,height:1000,border:'1px solid #c9b26922',borderRadius:'50%',background:'#184f3633'}}/>
  <div style={{position:'absolute',left:90,top:55,color:'#e8c77d',fontSize:31,letterSpacing:3}}>HELPCORNER <span style={{fontSize:22,color:'#a8cbb6',letterSpacing:1}}> / COMMUNITY DONATION COORDINATION</span></div>
  <div style={{position:'absolute',top:60,right:90,fontSize:26,color:'#c2d7c8'}}>{String(index+1).padStart(2,'0')} / {String(timeline.scenes.length).padStart(2,'0')}</div>
  <div style={{position:'absolute',left:90,top:135,color:'#8fe2bd',fontSize:25,letterSpacing:2}}>{scene.label}</div>
  <h1 style={{position:'absolute',left:90,right:90,top:180,fontSize:67,lineHeight:1.15,margin:0}}>{scene.title}</h1>
  <p style={{position:'absolute',left:94,top:272,right:90,fontSize:31,color:'#c5d8cb',lineHeight:1.45,margin:0}}>{scene.note}</p>
  {['DONOR','DISTRIBUTOR','RECIPIENT'].map((role,i)=><div key={role} style={{position:'absolute',left:90+i*590,top:365+interpolate(local,[i*3,18+i*3],[20,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}),opacity:interpolate(local,[i*3,18+i*3],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}),width:560,height:224,border:`2px solid ${active===i?colors[i]:'#4c7763'}`,borderRadius:24,background:active===i?'#224b36':'#102f24',padding:'28px 34px',boxShadow:active===i?'0 0 30px #e8c77d18':'none'}}><div style={{display:'flex',alignItems:'center',gap:22}}><Person role={i} color={colors[i]}/><div><div style={{fontSize:28,letterSpacing:2,color:colors[i]}}>{role}</div><div style={{fontSize:32,marginTop:14}}>{['Offers resources','Coordinates handoff','Registers a need'][i]}</div></div></div><div style={{borderTop:'1px solid #ffffff22',paddingTop:16,marginTop:13,fontSize:25,color:'#c9dfcf'}}>{scene.phase==='problem'?['“Who can collect?”','“Which offer is pending?”','“What happens next?”'][i]:scene.phase==='outcome'?scene.nodes[i]:['A traceable pledge','An explicit next step','Progress notifications'][i]}</div></div>)}
  <div style={{position:'absolute',left:90,top:625,width:1740,display:'flex',gap:28}}>{scene.nodes.map((node,i)=><div key={node} style={{width:562,border:'1px solid #ab9b6377',borderRadius:12,background:'#1b3d2c',padding:'22px 18px',fontSize:30,textAlign:'center',color:colors[i]}}>{node}</div>)}</div>
  <div style={{position:'absolute',left:120,right:120,top:744,height:2,background:'#709b7b55'}}/>
  {!exportMode&&[0,1,2].map(i=><div key={i} style={{position:'absolute',top:736,left:120+((local+i*45)%180)/180*1660,width:18,height:18,borderRadius:5,background:'#e6c580'}}/>)}
  {scene.phase==='updates'&&<div style={{position:'absolute',left:110,top:775,fontSize:25,color:'#9be6bf'}}>Current example status: <b>{statuses[status]}</b> · updated by the donation workflow</div>}
  {scene.phase==='architecture'&&<div style={{position:'absolute',left:110,top:775,fontSize:25,color:'#9be6bf'}}>SQS: background work · Firebase / Twilio: participant updates · S3: configured file storage</div>}
  <div style={{position:'absolute',left:90,right:90,top:830,minHeight:142,padding:'24px 32px',background:'#03100c',border:'1px solid #5e8e73',borderRadius:18,fontSize:42,lineHeight:1.4}}>{cue?.text||''}</div>
  {!exportMode&&<div style={{position:'absolute',bottom:62,left:90,height:5,width:1740,background:'#425c49'}}><div style={{height:5,width:`${frame/timeline.durationInFrames*100}%`,background:'#e6c580'}}/></div>}
  <div style={{position:'absolute',bottom:20,left:90,fontSize:22,color:'#abc5b3'}}>{draft?'Visual draft · provisional caption timing · narration pending':'Indian English male synthetic narration · illustrative donation journey'}</div>
  <div style={{position:'absolute',bottom:20,right:90,fontSize:22,color:'#abc5b3'}}>MUNI PRASAD K</div>
 </AbsoluteFill>
}
const defaults:Props={timeline:preview,exportMode:false,draft:true}
function Root(){return <Composition id="HelpCornerStory" component={HelpCornerStory} width={1920} height={1080} fps={30} durationInFrames={preview.durationInFrames} defaultProps={defaults} calculateMetadata={({props})=>({durationInFrames:props.timeline.durationInFrames})}/>}
registerRoot(Root)
