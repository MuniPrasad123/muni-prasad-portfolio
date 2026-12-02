import React from 'react'
import {AbsoluteFill, Audio, Composition, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion'
import timeline from '../../public/blog/episodes/018/redesign/timeline.json'

export function CartCacheStory({exportMode=false}:{exportMode?:boolean}){
 const frame=useCurrentFrame(),index=Math.max(0,timeline.scenes.findIndex(s=>frame>=s.from&&frame<s.from+s.frames)),s=timeline.scenes[index],local=frame-s.from
 const bounded=index>=4,retained=index===0?2:index===1?(local<s.frames/2?18:30):bounded?8:30
 const stored=index===0?2:index===1?(local<s.frames/2?18:30):30
 const cue=s.cues.find(c=>local/30>=c.start&&local/30<c.end),enter=interpolate(local,[0,15],[18,0],{extrapolateRight:'clamp'})
 return <AbsoluteFill style={{background:'linear-gradient(145deg,#102137,#0b1729)',fontFamily:'Arial',color:'#eff7fc'}}>
  {!exportMode&&timeline.scenes.map((scene,i)=><Sequence key={i} from={scene.from} durationInFrames={scene.frames}><Audio src={staticFile(scene.audio)}/></Sequence>)}
  <div style={{position:'absolute',left:58,top:48,fontSize:23,letterSpacing:2,color:'#f0cb7a'}}>ARCHITECTURE IN MOTION · EPISODE 018</div>
  <div style={{position:'absolute',left:58,top:108,color:'#8ae5cd',fontSize:25}}>{index+1} / 7 · {s.label}</div>
  <h1 style={{position:'absolute',left:58,right:58,top:170,margin:0,fontSize:60,lineHeight:1.15}}>{s.title}</h1>
  <p style={{position:'absolute',left:62,right:62,top:325,fontSize:28,lineHeight:1.5,margin:0,color:'#c0d7e6'}}>{s.note}</p>
  <div style={{position:'absolute',left:58,right:58,top:440+enter,padding:23,border:'2px solid #74dbbf',borderRadius:16,background:'#123b34'}}><div style={{fontSize:23,color:'#99efda'}}>👤 ASHA&apos;S CART</div><strong style={{display:'block',fontSize:35,marginTop:14}}>{index===5?'Two saved products restored.':index===1||index===2?'Cart update may feel slow.':'Two products, not thirty products.'}</strong><div style={{fontSize:24,marginTop:13,color:'#d5e8e0'}}>The cached population includes other shoppers&apos; cart IDs.</div></div>
  <div style={{position:'absolute',left:58,top:660,width:964,display:'flex',gap:12}}>{[['SHOPPER','Cart update'],['CART API','Authorize'],['CACHE','Reusable copy'],['STORE','Original cart']].map(([a,b],i)=><div key={a} style={{width:232,padding:'17px 10px',textAlign:'center',border:'1px solid '+(i===(index===5?3:2)?'#edcd84':'#587a94'),borderRadius:9,background:'#163447'}}><b style={{fontSize:21,color:'#edcd84'}}>{a}</b><div style={{fontSize:20,marginTop:9}}>{b}</div></div>)}</div>
  <div style={{position:'absolute',left:68,top:780,fontSize:23,color:'#98d8cb'}}>Request → cache lookup → store reload only on a miss</div>
  {!exportMode&&<div style={{position:'absolute',top:823,left:62+local%180/180*930,width:13,height:13,background:'#86e7cb'}}/>}
  <div style={{position:'absolute',left:58,top:870,width:964,padding:24,border:'2px solid '+(bounded?'#76ddc0':'#e7c77e'),borderRadius:16,background:'#0a192a'}}>
   <div style={{fontSize:27,color:'#e8cf8f'}}>{bounded?'BOUNDED COPIES':'REACHABLE CACHED COPIES'} · {retained} entries</div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(10,1fr)',gap:10,marginTop:24}}>{Array.from({length:30},(_,i)=><div key={i} style={{height:44,borderRadius:5,border:'1px solid '+(i<retained?bounded?'#86e5c6':'#e6b178':'#3b5369'),background:i<retained?bounded?'#1b6559':'#865130':'#152c40'}}/>)}</div>
   <div style={{fontSize:26,marginTop:25,color:'#dceaf3'}}>{index===2?'GC keeps all 30: the map still references them.':bounded?'Released references are eligible for GC, not measured freed bytes.':'Live singleton → map → cart snapshots'}</div>
  </div>
  <div style={{position:'absolute',left:58,right:58,top:1245,padding:24,border:'1px solid #5e8ba2',borderRadius:14,background:'#16364b',display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><b style={{fontSize:25,color:'#8ee9cc'}}>MODELED AUTHORITATIVE STORE</b><div style={{fontSize:24,marginTop:12}}>Cache eviction deletes 0 original carts.</div></div><strong style={{fontSize:55,color:'#e9cf84'}}>{stored}</strong></div>
  <div style={{position:'absolute',left:62,right:62,top:1390,fontSize:26,lineHeight:1.5,color:'#bfd6e6'}}>{s.phase==='diagnose'?'Find the retaining owner with JFR and heap reference paths.':s.phase==='bounded'?'Maximum entries + idle expiry + invalidate after commit.':s.phase==='reload'?'If the store fails: controlled retry, never a fabricated empty cart.':s.phase==='validate'?'Compare live set, p95/p99, errors, CPU, RSS and database load.':'Entry-count teaching model. No real JVM, cache or database is connected.'}</div>
  <div style={{position:'absolute',left:48,right:48,top:1555,minHeight:205,padding:28,border:'1px solid #5d7c94',borderRadius:13,background:'#040e19',fontSize:40,lineHeight:1.45}}>{cue?.text||''}</div>
  <div style={{position:'absolute',left:58,right:58,bottom:70,fontSize:22,color:'#a9c8db'}}>Indian male English synthetic narration · illustrative counts</div>
  <div style={{position:'absolute',left:58,bottom:30,fontSize:21,color:'#a9c8db'}}>muniprasad.in/blog · original carts survive eviction</div>
 </AbsoluteFill>
}
function Root(){return <Composition id="Episode018" component={CartCacheStory} width={1080} height={1920} fps={30} durationInFrames={timeline.durationInFrames}/>}
registerRoot(Root)
