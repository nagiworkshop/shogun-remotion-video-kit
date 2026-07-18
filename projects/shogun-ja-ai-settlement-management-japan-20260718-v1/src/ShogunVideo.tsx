import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {scenes, type Scene} from './content';
import timing from './timing-data.json';

type TimingScene = {id: string; startFrame: number; durationFrames: number};
const sceneTiming = timing.scenes as TimingScene[];
const sceneById = new Map(scenes.map((scene) => [scene.id, scene]));

const Logo: React.FC<{center?: boolean}> = ({center}) => <Img className={center ? 'logo logo-center' : 'logo'} src={staticFile('assets/shogun-logo-white-h.png')} />;

const Background: React.FC<{scene: Scene; localFrame: number}> = ({scene, localFrame}) => (
  <>
    <Img className={`scene-bg scene-bg-${scene.mode}`} src={staticFile(`assets/${scene.bg}`)} style={{transform: `scale(${interpolate(localFrame, [0, 240], [1.02, 1.08], {extrapolateRight: 'clamp'})})`}} />
    <div className={`shade shade-${scene.mode}`} /><div className="grid-layer" />
    <div className="scan-line" style={{transform: `translateY(${(localFrame % 240) * 6 - 720}px)`}} />
  </>
);

const MiniCards: React.FC<{scene: Scene; localFrame: number}> = ({scene, localFrame}) => {
  const {fps} = useVideoConfig();
  return <div className={`mini-cards mini-cards-${scene.mode}`}>{scene.cards.map((card, index) => {
    const enter = spring({frame: localFrame - index * 5, fps, config: {damping: 18, stiffness: 80}});
    return <div key={card} className={`mini-card ${scene.mode === 'problem' ? 'mini-card-warn' : ''}`} style={{opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`}}>{card}</div>;
  })}</div>;
};

const NetworkPanel: React.FC<{scene: Scene; localFrame: number}> = ({scene, localFrame}) => {
  const labels = scene.cards.slice(0, 4);
  const pulse = interpolate(Math.sin(localFrame / 18), [-1, 1], [0.35, 1]);
  return <div className="network-panel">
    <div className="core-node" style={{boxShadow: `0 0 ${30 + pulse * 34}px rgba(7,184,20,0.42)`}}><span>企業 AI</span><small>{scene.copy}</small></div>
    {labels.map((label, index) => <div className={`orbit-node orbit-node-${index + 1}`} key={label}>{label}</div>)}
    <div className="orbit-ring" /><div className="flow flow-a" /><div className="flow flow-b" /><div className="flow flow-c" />
  </div>;
};

const CostPanel: React.FC<{scene: Scene; localFrame: number}> = ({scene, localFrame}) => <div className="cost-panel">
  <div className="panel-title">利用量モニタリング</div><div className="risk-label">要確認</div>
  <div className="bar-chart">{[.22,.36,.55,.76,.95].map((bar,index)=><div className="cost-bar" key={index} style={{height:`${interpolate(localFrame-index*8,[0,55],[8,bar*100],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}%`}} />)}</div>
  <div className="warning-box">{scene.copy}</div>
</div>;

const RoutingPanel: React.FC<{scene: Scene; localFrame: number}> = ({scene, localFrame}) => {
  const progress = interpolate(localFrame,[0,80],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <div className="routing-panel"><div className="panel-title">企業 AI 運用レイヤー</div><div className="route-grid">
    <div className="route-card"><strong>{scene.cards[0] ?? '業務データ'}</strong><span>入力とルール</span></div><div className="route-arrow" style={{transform:`scaleX(${progress})`}} />
    <div className="route-card accent-card"><strong>{scene.cards[1] ?? 'AI 処理'}</strong><span>モデル呼び出し</span></div>
    <div className="route-card"><strong>{scene.cards[2] ?? '評価'}</strong><span>品質とコスト</span></div><div className="route-arrow" style={{transform:`scaleX(${progress})`}} />
    <div className="route-card accent-card"><strong>{scene.cards[3] ?? '業務成果'}</strong><span>継続的に改善</span></div>
  </div><div className="kpi-row"><div><span>利用記録</span><strong>ON</strong></div><div><span>業務評価</span><strong>OK</strong></div></div></div>;
};

const Dashboard: React.FC<{scene: Scene; localFrame: number}> = ({scene, localFrame}) => scene.mode === 'problem' ? <CostPanel scene={scene} localFrame={localFrame}/> : (scene.mode === 'routing' || scene.mode === 'solution') ? <RoutingPanel scene={scene} localFrame={localFrame}/> : <NetworkPanel scene={scene} localFrame={localFrame}/>;

const SceneTitle: React.FC<{scene: Scene; localFrame: number}> = ({scene, localFrame}) => {
  const {fps} = useVideoConfig(); const enter = spring({frame:localFrame,fps,config:{damping:20,stiffness:80}});
  return <div className={`scene-title scene-title-${scene.mode}`}><div className="kicker">{scene.kicker}</div><h1 style={{opacity:enter,transform:`translateY(${interpolate(enter,[0,1],[36,0])}px)`}}>{scene.title.split('\n').map((part,index)=><React.Fragment key={`${part}-${index}`}><span className={index===1 || scene.mode==='problem' ? 'accent-text':''}>{part}</span>{index<scene.title.split('\n').length-1?<br/>:null}</React.Fragment>)}</h1><p>{scene.copy}</p></div>;
};

const SceneBlock: React.FC<{scene: Scene; durationFrames: number}> = ({scene,durationFrames}) => {const frame=useCurrentFrame(); const fade=interpolate(frame,[durationFrames-24,durationFrames],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}); return <AbsoluteFill style={{opacity:fade}}><Background scene={scene} localFrame={frame}/><Logo center={scene.mode==='closing'}/><div className="brand-rule"/>{scene.mode==='closing'?<div className="closing-lockup"><div className="closing-line">企業 AI を、現実の業務へ。</div></div>:null}<SceneTitle scene={scene} localFrame={frame}/>{scene.mode!=='closing'?<><Dashboard scene={scene} localFrame={frame}/><MiniCards scene={scene} localFrame={frame}/></>:null}</AbsoluteFill>;};
export const ShogunVideo: React.FC = () => <AbsoluteFill className="video-root"><Audio src={staticFile(timing.audio)}/>{sceneTiming.map(time=>{const scene=sceneById.get(time.id); return scene?<Sequence key={time.id} from={time.startFrame} durationInFrames={time.durationFrames+24}><SceneBlock scene={scene} durationFrames={time.durationFrames+24}/></Sequence>:null;})}</AbsoluteFill>;
