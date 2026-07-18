import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {metadata} from './content';

export const ShogunThumbnail: React.FC = () => <AbsoluteFill className="thumbnail-root">
  <Img className="thumbnail-bg" src={staticFile('assets/bg-01.png')}/><div className="thumbnail-shade"/><div className="thumbnail-grid"/>
  <Img className="thumbnail-logo" src={staticFile('assets/shogun-logo-white-h.png')}/>
  <div className="thumbnail-topline">{metadata.thumbnailTopline}</div>
  <section className="thumbnail-title-block"><h1>{metadata.thumbnailLines.map((line:string,index:number)=><React.Fragment key={line}><span>{line}</span>{index<metadata.thumbnailLines.length-1?<br/>:null}</React.Fragment>)}</h1><div className="thumbnail-rule"/><p>{metadata.thumbnailSubline}</p></section>
  <section className="thumbnail-proof-card">{metadata.proofPoints.map((point:string)=><div className="proof-row" key={point}><div className="proof-icon proof-icon-flow"/><p>{point}</p></div>)}</section>
  <section className="thumbnail-command"><div className="thumb-card thumb-workflow"><h2>{metadata.cards[0]!.title}</h2><div className="thumb-list">{metadata.cards[0]!.items!.map((item:string)=><div key={item}>{item}</div>)}</div></div><div className="thumb-card thumb-agent"><h2>{metadata.cards[1]!.title}</h2><div className="agent-face"><span/><span/></div><div className="thumb-list compact">{metadata.cards[1]!.items!.map((item:string)=><div key={item}>{item}</div>)}</div></div><div className="thumb-card thumb-token"><h2>{metadata.cards[2]!.title}</h2><strong>{metadata.cards[2]!.strong}</strong><div className="thumb-bars">{[22,35,48,63,78,94].map(h=><i key={h} style={{height:`${h}%`}}/>)}</div></div><div className="flow-line flow-line-a"/><div className="flow-line flow-line-b"/><div className="flow-line flow-line-c"/><div className="flow-line flow-line-d"/><div className="shogun-stage"><div className="stage-glow"/><strong>Shogun</strong><span>企業 AI リサーチ</span></div></section>
  <section className="thumbnail-kpis">{metadata.kpis.map((kpi:{label:string;value:string})=><div key={kpi.label}><span>{kpi.label}</span><strong>{kpi.value}</strong></div>)}</section>
</AbsoluteFill>;
