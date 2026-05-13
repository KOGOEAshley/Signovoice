import { useState, useEffect, useRef, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';

export default function SignLanguage() {
  const T               = useTheme();
  const videoRef        = useRef(null);
  const canvasRef       = useRef(null);
  const handsRef        = useRef(null);
  const cameraRef       = useRef(null);
  const stableLetterRef = useRef('');
  const stableCountRef  = useRef(0);

  const [active, setActive]           = useState(false);
  const [detected, setDetected]       = useState('');
  const [sentence, setSentence]       = useState([]);
  const [loading, setLoading]         = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [confidence, setConfidence]   = useState(0);

  const classifyGesture = (lm) => {
    if (!lm || lm.length < 21) return '';
    const wrist = lm[0]; const middleMcp = lm[9];
    const handSize = Math.sqrt((middleMcp.x-wrist.x)**2+(middleMcp.y-wrist.y)**2);
    if (handSize < 0.01) return '';
    const N = lm.map(p=>({ x:(p.x-wrist.x)/handSize, y:(p.y-wrist.y)/handSize }));
    const d = (a,b)=>Math.sqrt((N[a].x-N[b].x)**2+(N[a].y-N[b].y)**2);
    const extended=(tip,dip,pip,mcp)=>N[tip].y<N[pip].y-0.1&&N[tip].y<N[mcp].y-0.1;
    const curled=(tip,pip)=>N[tip].y>=N[pip].y-0.05;
    const thumbOut=Math.abs(N[4].x-N[5].x)>0.3;
    const thumbUp=N[4].y<N[3].y-0.1;
    const thumbCurled=Math.abs(N[4].x-N[5].x)<0.2;
    const indexExt=extended(8,7,6,5); const middleExt=extended(12,11,10,9);
    const ringExt=extended(16,15,14,13); const pinkyExt=extended(20,19,18,17);
    const indexCurl=curled(8,6); const middleCurl=curled(12,10);
    const ringCurl=curled(16,14); const pinkyCurl=curled(20,18);
    const ti=d(4,8); const tm=d(4,12); const tr=d(4,16); const tp=d(4,20);
    const im=d(8,12);
    if (indexCurl&&middleCurl&&ringCurl&&pinkyCurl&&thumbOut&&!thumbUp) return 'A';
    if (indexExt&&middleExt&&ringExt&&pinkyExt&&thumbCurled) return 'B';
    if (!indexExt&&!middleExt&&!ringExt&&!pinkyExt&&!indexCurl&&!middleCurl&&ti>0.3&&ti<0.9) return 'C';
    if (indexExt&&!middleExt&&!ringExt&&!pinkyExt&&tm<0.25) return 'D';
    if (indexCurl&&middleCurl&&ringCurl&&pinkyCurl&&!thumbOut) return 'E';
    if (!indexExt&&middleExt&&ringExt&&pinkyExt&&ti<0.2) return 'F';
    if (indexExt&&!middleExt&&!ringExt&&!pinkyExt&&N[8].x<-0.4&&Math.abs(N[8].y)<0.4&&thumbOut) return 'G';
    if (indexExt&&middleExt&&!ringExt&&!pinkyExt&&N[8].x<-0.2&&N[12].x<-0.2) return 'H';
    if (!indexExt&&!middleExt&&!ringExt&&pinkyExt&&!thumbOut) return 'I';
    if (indexExt&&middleExt&&!ringExt&&!pinkyExt&&ti<0.35&&im>0.2&&thumbOut) return 'K';
    if (indexExt&&!middleExt&&!ringExt&&!pinkyExt&&thumbOut&&N[4].y>N[3].y-0.1) return 'L';
    if (indexCurl&&middleCurl&&ringCurl&&pinkyCurl&&N[4].y>N[8].y&&N[4].y>N[12].y&&N[4].y>N[16].y&&N[4].x<N[8].x) return 'M';
    if (indexCurl&&middleCurl&&!ringCurl&&pinkyCurl&&N[4].y>N[8].y&&N[4].y>N[12].y) return 'N';
    if (!indexExt&&!middleExt&&!ringExt&&!pinkyExt&&ti<0.3&&ti>0.05) return 'O';
    if (indexExt&&middleExt&&!ringExt&&!pinkyExt&&N[8].y>0.2&&N[12].y>0.2&&ti<0.35) return 'P';
    if (indexExt&&!middleExt&&!ringExt&&!pinkyExt&&N[8].y>0.2&&thumbOut&&N[4].y>0.1) return 'Q';
    if (indexExt&&middleExt&&!ringExt&&!pinkyExt&&im<0.12) return 'R';
    if (indexCurl&&middleCurl&&ringCurl&&pinkyCurl&&N[4].x>N[8].x-0.1&&!thumbOut) return 'S';
    if (indexCurl&&middleCurl&&ringCurl&&pinkyCurl&&N[4].y<N[8].y+0.1&&N[4].x<N[8].x+0.15) return 'T';
    if (indexExt&&middleExt&&!ringExt&&!pinkyExt&&im<0.15&&N[8].y<0&&N[12].y<0) return 'U';
    if (indexExt&&middleExt&&!ringExt&&!pinkyExt&&im>0.2&&N[8].y<0&&N[12].y<0) return 'V';
    if (indexExt&&middleExt&&ringExt&&!pinkyExt) return 'W';
    if (!indexExt&&!middleExt&&!ringExt&&!pinkyExt&&N[8].y<N[7].y&&N[7].y<N[6].y-0.05&&!thumbOut) return 'X';
    if (!indexExt&&!middleExt&&!ringExt&&pinkyExt&&thumbOut) return 'Y';
    return '';
  };

  const drawHand = (ctx, lm, w, h) => {
    const conn=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17]];
    ctx.strokeStyle='rgba(79,70,229,0.6)'; ctx.lineWidth=2;
    conn.forEach(([a,b])=>{ ctx.beginPath(); ctx.moveTo(lm[a].x*w,lm[a].y*h); ctx.lineTo(lm[b].x*w,lm[b].y*h); ctx.stroke(); });
    lm.forEach((p,i)=>{ ctx.beginPath(); ctx.arc(p.x*w,p.y*h,[4,8,12,16,20].includes(i)?6:i===0?7:4,0,2*Math.PI); ctx.fillStyle=i===0?'#EC4899':[4,8,12,16,20].includes(i)?'#4F46E5':'rgba(79,70,229,0.8)'; ctx.fill(); });
  };

  const onResults = (results) => {
    const canvas=canvasRef.current; if(!canvas) return;
    const ctx=canvas.getContext('2d'); ctx.clearRect(0,0,canvas.width,canvas.height);
    if (results.multiHandLandmarks?.length>0) {
      const lm=results.multiHandLandmarks[0]; drawHand(ctx,lm,canvas.width,canvas.height);
      const letter=classifyGesture(lm);
      if (letter) {
        if (letter===stableLetterRef.current) stableCountRef.current+=1;
        else { stableLetterRef.current=letter; stableCountRef.current=1; }
        setConfidence(Math.min(100,stableCountRef.current*10)); setDetected(letter);
        if (stableCountRef.current===10) setSentence(prev=>prev[prev.length-1]!==letter?[...prev,letter]:prev);
      } else { stableLetterRef.current=''; stableCountRef.current=0; setDetected(''); setConfidence(0); }
    } else { stableLetterRef.current=''; stableCountRef.current=0; setDetected(''); setConfidence(0); }
  };

  const startCamera = async () => {
    setLoading(true); setCameraError('');
    try {
      const {Hands}=await import('@mediapipe/hands');
      const {Camera}=await import('@mediapipe/camera_utils');
      const hands=new Hands({ locateFile: f=>'https://unpkg.com/@mediapipe/hands@0.4.1646424915/'+f });
      hands.setOptions({ maxNumHands:1, modelComplexity:1, minDetectionConfidence:0.65, minTrackingConfidence:0.5 });
      hands.onResults(onResults); handsRef.current=hands;
      const camera=new Camera(videoRef.current,{
        onFrame: async()=>{ if(handsRef.current&&videoRef.current) await handsRef.current.send({image:videoRef.current}); },
        width:640, height:480,
      });
      await camera.start(); cameraRef.current=camera; setActive(true);
    } catch { setCameraError("Impossible d'acceder a la camera."); }
    finally { setLoading(false); }
  };

  const stopCamera = useCallback(() => {
    try { cameraRef.current?.stop(); cameraRef.current=null; } catch {}
    try { handsRef.current?.close(); handsRef.current=null; } catch {}
    stableLetterRef.current=''; stableCountRef.current=0;
    setActive(false); setDetected(''); setConfidence(0);
    const c=canvasRef.current; if(c) c.getContext('2d').clearRect(0,0,c.width,c.height);
  }, []);

  const speakSentence = () => {
    const t=sentence.join(''); if(!t) return;
    const u=new SpeechSynthesisUtterance(t); u.lang='fr-FR'; window.speechSynthesis.speak(u);
  };

  useEffect(()=>()=>stopCamera(),[stopCamera]);

  const ALL_LETTERS = ['A','B','C','D','E','F','G','H','I','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y'];

  return (
    <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>
      <Sidebar/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Topbar */}
        <div style={{ padding:'12px 20px', background: T.bgSidebar, borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Langue des signes (ASL)</div>
            <div style={{ fontSize:11, color: T.textHint }}>Detection par camera — MediaPipe</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ display:'flex', alignItems:'center', gap:6, background: active ? '#EAF3DE' : T.bgHover, border:'0.5px solid ' + (active ? '#C0DD97' : T.border), borderRadius:99, padding:'4px 12px' }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background: active ? '#639922' : T.textHint }}/>
              <span style={{ fontSize:11, fontWeight:500, color: active ? '#3B6D11' : T.textMuted }}>
                {active ? 'Actif' : 'Inactif'}
              </span>
            </div>
            <button onClick={T.toggle} style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, cursor:'pointer', fontSize:14 }}>
              {T.dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        {/* Contenu */}
        <div style={{ flex:1, overflowY:'auto', padding:16 }}>
          <div style={{ maxWidth:680, margin:'0 auto' }}>

            {/* Camera */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ position:'relative', width:'100%', paddingBottom:'56.25%', background:'#1A1535' }}>
                <video ref={videoRef} playsInline muted
                  style={{ position:'absolute', top:0, left:0, width:'100%', height:'100%', objectFit:'cover', transform:'scaleX(-1)', opacity: active ? 1 : 0 }}/>
                <canvas ref={canvasRef} width={640} height={480}
                  style={{ position:'absolute', top:0, left:0, width:'100%', height:'100%', transform:'scaleX(-1)' }}/>

                {detected && (
                  <div style={{ position:'absolute', top:12, right:12, display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                    <div style={{ width:64, height:64, borderRadius:16, background:'#4F46E5', display:'flex', alignItems:'center', justifyContent:'center', fontSize:30, fontWeight:500, color:'white', border:'2px solid rgba(79,70,229,0.5)' }}>
                      {detected}
                    </div>
                    <div style={{ width:64, background:'rgba(0,0,0,0.6)', borderRadius:8, padding:'4px 6px' }}>
                      <div style={{ height:4, borderRadius:99, background:'rgba(255,255,255,0.2)' }}>
                        <div style={{ height:4, borderRadius:99, width: confidence + '%', background: confidence>70 ? '#639922' : '#BA7517', transition:'width 0.15s' }}/>
                      </div>
                      <div style={{ fontSize:9, color:'rgba(255,255,255,0.6)', textAlign:'center', marginTop:2 }}>{confidence}%</div>
                    </div>
                  </div>
                )}

                {!active && !cameraError && (
                  <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12 }}>
                    <div style={{ width:64, height:64, borderRadius:16, background:'rgba(79,70,229,0.15)', border:'1px solid rgba(79,70,229,0.25)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <svg width="28" height="28" fill="none" stroke="rgba(79,70,229,0.6)" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>
                      </svg>
                    </div>
                    <div style={{ textAlign:'center' }}>
                      <div style={{ fontSize:14, fontWeight:500, color:'rgba(241,240,255,0.7)' }}>Camera desactivee</div>
                      <div style={{ fontSize:12, color:'rgba(241,240,255,0.4)', marginTop:4 }}>Activez pour detecter les signes</div>
                    </div>
                  </div>
                )}

                {cameraError && (
                  <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
                    <div style={{ background:'#FCEBEB', border:'0.5px solid #F7C1C1', borderRadius:12, padding:'14px 18px', textAlign:'center' }}>
                      <div style={{ fontSize:13, color:'#A32D2D', fontWeight:500 }}>{cameraError}</div>
                    </div>
                  </div>
                )}
              </div>

              <div style={{ padding:'12px 14px', display:'flex', gap:10 }}>
                {!active ? (
                  <button onClick={startCamera} disabled={loading}
                    style={{ flex:1, padding:'11px', borderRadius:12, border:'none', background: loading ? T.bgHover : '#4F46E5', color:'white', fontWeight:500, fontSize:13, cursor: loading ? 'not-allowed' : 'pointer' }}>
                    {loading ? 'Chargement MediaPipe...' : 'Activer la camera'}
                  </button>
                ) : (
                  <button onClick={stopCamera}
                    style={{ flex:1, padding:'11px', borderRadius:12, background:'#FCEBEB', border:'0.5px solid #F7C1C1', color:'#A32D2D', fontWeight:500, fontSize:13, cursor:'pointer' }}>
                    Arreter
                  </button>
                )}
              </div>
            </div>

            {/* Texte forme */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'12px 14px', borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ fontSize:11, fontWeight:500, color: T.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>
                  Texte forme
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={function(){ setSentence(function(s){ return s.slice(0,-1); }); }}
                    style={{ padding:'5px 10px', borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, color: T.textMuted, fontSize:12, cursor:'pointer' }}>
                    Effacer
                  </button>
                  <button onClick={function(){ setSentence([]); }}
                    style={{ padding:'5px 10px', borderRadius:8, background:'#FCEBEB', border:'0.5px solid #F7C1C1', color:'#A32D2D', fontSize:12, cursor:'pointer' }}>
                    Tout effacer
                  </button>
                </div>
              </div>
              <div style={{ padding:14, minHeight:64, display:'flex', flexWrap:'wrap', gap:6, alignItems:'center' }}>
                {sentence.length === 0 ? (
                  <span style={{ fontSize:13, color: T.textHint, fontStyle:'italic' }}>
                    Maintenez un signe 0.6s pour l ajouter...
                  </span>
                ) : sentence.map(function(l, i) {
                  return (
                    <span key={i} style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:36, height:36, borderRadius:8, background:'#EEF2FF', border:'0.5px solid #C4C0F0', fontSize:18, fontWeight:500, color:'#4F46E5' }}>
                      {l}
                    </span>
                  );
                })}
              </div>
              {sentence.length > 0 && (
                <div style={{ padding:'0 14px 12px' }}>
                  <button onClick={speakSentence}
                    style={{ width:'100%', padding:'11px', borderRadius:12, background:'#059669', border:'none', color:'white', fontWeight:500, fontSize:13, cursor:'pointer' }}>
                    Lire a voix haute
                  </button>
                </div>
              )}
            </div>

            {/* Grille alphabet */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'12px 14px', borderBottom:'0.5px solid ' + T.border }}>
                <div style={{ fontSize:11, fontWeight:500, color: T.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>
                  Alphabet ASL — lettres reconnues
                </div>
                <div style={{ fontSize:11, color: T.textHint, marginTop:2 }}>La lettre active s allume en violet</div>
              </div>
              <div style={{ padding:12, display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(44px,1fr))', gap:6 }}>
                {ALL_LETTERS.map(function(l) {
                  var isDetected = detected === l;
                  return (
                    <div key={l} style={{ display:'flex', alignItems:'center', justifyContent:'center', height:40, borderRadius:8, fontSize:15, fontWeight:500, transition:'all 0.15s',
                      background: isDetected ? '#4F46E5' : T.bgHover,
                      border: '0.5px solid ' + (isDetected ? '#4F46E5' : T.border),
                      color: isDetected ? '#fff' : T.textMuted,
                      transform: isDetected ? 'scale(1.1)' : 'scale(1)' }}>
                      {l}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Guide rapide */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'12px 14px', borderBottom:'0.5px solid ' + T.border, fontSize:11, fontWeight:500, color: T.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>
                Guide rapide ASL
              </div>
              <div style={{ padding:12, display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
                {[
                  {l:'A',desc:'Poing ferme, pouce cote'},{l:'B',desc:'4 doigts droits, pouce replie'},
                  {l:'C',desc:'Main en forme de C'},{l:'D',desc:'Index droit, autres en O'},
                  {l:'E',desc:'Tous les doigts courbes'},{l:'F',desc:'Index+pouce cercle, 3 droits'},
                  {l:'G',desc:'Index horizontal gauche'},{l:'H',desc:'Index+majeur horizontaux'},
                  {l:'I',desc:'Seul l auriculaire droit'},{l:'K',desc:'Index+majeur V, pouce entre'},
                  {l:'L',desc:'Index haut, pouce gauche'},{l:'M',desc:'3 doigts sur le pouce'},
                  {l:'N',desc:'2 doigts sur le pouce'},{l:'O',desc:'Tous les doigts en O'},
                  {l:'R',desc:'Index+majeur croises'},{l:'S',desc:'Poing, pouce sur doigts'},
                  {l:'U',desc:'Index+majeur colles droits'},{l:'V',desc:'Index+majeur en V ecartes'},
                  {l:'W',desc:'3 doigts droits ecartes'},{l:'Y',desc:'Pouce+auriculaire etendus'},
                ].map(function(item) {
                  var isDetected = detected === item.l;
                  return (
                    <div key={item.l} style={{ display:'flex', gap:8, alignItems:'center', padding:'6px 8px', borderRadius:8, background: isDetected ? '#EEF2FF' : T.bgHover, border:'0.5px solid ' + (isDetected ? '#C4C0F0' : 'transparent') }}>
                      <span style={{ width:26, height:26, borderRadius:6, background: isDetected ? '#4F46E5' : T.bgHover, border:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:500, color: isDetected ? 'white' : T.textMuted, flexShrink:0 }}>{item.l}</span>
                      <span style={{ fontSize:11, color: T.textMuted, lineHeight:1.3 }}>{item.desc}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Conseil */}
            <div style={{ background:'#EEF2FF', border:'0.5px solid #C4C0F0', borderRadius:12, padding:'12px 16px', display:'flex', gap:10, alignItems:'flex-start', marginBottom:14 }}>
              <svg width="16" height="16" fill="none" stroke="#4F46E5" strokeWidth="2" viewBox="0 0 24 24" style={{flexShrink:0,marginTop:1}}>
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <div style={{ fontSize:12, color:'#4A4565', lineHeight:1.7 }}>
                Main bien eclairee face a la camera sur fond clair. Maintenez chaque signe 0.6 seconde pour validation. La barre de confiance monte progressivement.
              </div>
            </div>

            <div style={{ height:20 }}/>
          </div>
        </div>
      </div>
    </div>
  );
}
