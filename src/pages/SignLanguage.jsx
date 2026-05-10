import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function SignLanguage() {
  const navigate          = useNavigate();
  const T                 = useTheme();
  const videoRef          = useRef(null);
  const canvasRef         = useRef(null);
  const handsRef          = useRef(null);
  const cameraRef         = useRef(null);
  const stableLetterRef   = useRef('');
  const stableCountRef    = useRef(0);

  const [active, setActive]           = useState(false);
  const [detected, setDetected]       = useState('');
  const [sentence, setSentence]       = useState([]);
  const [loading, setLoading]         = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [confidence, setConfidence]   = useState(0);

  // ─── Classification basée sur l'image ASL ─────────────────────────
  const classifyGesture = (lm) => {
    if (!lm || lm.length < 21) return '';

    const wrist     = lm[0];
    const middleMcp = lm[9];
    const handSize  = Math.sqrt(
      (middleMcp.x - wrist.x) ** 2 + (middleMcp.y - wrist.y) ** 2
    );
    if (handSize < 0.01) return '';

    // Normaliser par rapport au poignet et taille de la main
    const N = lm.map(p => ({
      x: (p.x - wrist.x) / handSize,
      y: (p.y - wrist.y) / handSize,
    }));

    // Distance euclidienne normalisée entre deux points
    const d = (a, b) => Math.sqrt((N[a].x - N[b].x) ** 2 + (N[a].y - N[b].y) ** 2);

    // Vérifier si un doigt est étendu (bout du doigt loin du poignet)
    // En ASL l'axe Y pointe vers le bas — un doigt levé a une y NÉGATIVE (bout plus haut que poignet)
    const extended = (tip, dip, pip, mcp) => {
      // Bout du doigt clairement au-dessus du PIP et MCP
      return N[tip].y < N[pip].y - 0.1 && N[tip].y < N[mcp].y - 0.1;
    };

    // Courbé = bout du doigt en dessous ou au niveau du PIP
    const curled = (tip, pip) => N[tip].y >= N[pip].y - 0.05;

    // Plié à mi-chemin = bout entre PIP et MCP
    const halfCurled = (tip, pip, mcp) =>
      N[tip].y >= N[pip].y - 0.05 && N[tip].y < N[mcp].y + 0.1;

    // ─── État de chaque doigt ───────────────────────────────────────
    // Pouce : étendu si bout loin de l'index MCP horizontalement
    const thumbOut    = Math.abs(N[4].x - N[5].x) > 0.3;
    const thumbUp     = N[4].y < N[3].y - 0.1;
    const thumbCurled = Math.abs(N[4].x - N[5].x) < 0.2;

    // Doigts
    const indexExt   = extended(8,  7, 6,  5);
    const middleExt  = extended(12, 11, 10, 9);
    const ringExt    = extended(16, 15, 14, 13);
    const pinkyExt   = extended(20, 19, 18, 17);

    const indexCurl  = curled(8,  6);
    const middleCurl = curled(12, 10);
    const ringCurl   = curled(16, 14);
    const pinkyCurl  = curled(20, 18);

    // Distances clés
    const thumbTip2IndexTip  = d(4, 8);
    const thumbTip2MiddleTip = d(4, 12);
    const thumbTip2RingTip   = d(4, 16);
    const thumbTip2PinkyTip  = d(4, 20);
    const thumbTip2IndexMcp  = d(4, 5);
    const index2MiddleDist   = d(8, 12);
    const index2PinkyDist    = d(8, 20);

    // ─── A : Poing fermé, pouce sur le côté (pas sur les doigts) ───
    // Tous les doigts courbés, pouce écarté sur le côté
    if (indexCurl && middleCurl && ringCurl && pinkyCurl && thumbOut && !thumbUp)
      return 'A';

    // ─── B : 4 doigts droits et serrés, pouce replié en travers ────
    if (indexExt && middleExt && ringExt && pinkyExt && thumbCurled)
      return 'B';

    // ─── C : Main en forme de C, tous légèrement courbés ────────────
    // Doigts ni complètement étendus ni complètement courbés
    if (!indexExt && !middleExt && !ringExt && !pinkyExt &&
        !indexCurl && !middleCurl && thumbTip2IndexTip > 0.3 && thumbTip2IndexTip < 0.9)
      return 'C';

    // ─── D : Index droit, autres forment un O avec le pouce ─────────
    if (indexExt && !middleExt && !ringExt && !pinkyExt &&
        thumbTip2MiddleTip < 0.25)
      return 'D';

    // ─── E : Tous les doigts courbés vers la paume, pouce dessous ───
    if (indexCurl && middleCurl && ringCurl && pinkyCurl && !thumbOut)
      return 'E';

    // ─── F : Index et pouce forment un cercle, 3 autres étendus ─────
    if (!indexExt && middleExt && ringExt && pinkyExt && thumbTip2IndexTip < 0.2)
      return 'F';

    // ─── G : Index et pouce pointent horizontalement vers la gauche ─
    // Index étendu horizontalement (x très négatif), autres fermés
    if (indexExt && !middleExt && !ringExt && !pinkyExt &&
        N[8].x < -0.4 && Math.abs(N[8].y) < 0.4 && thumbOut)
      return 'G';

    // ─── H : Index et majeur étendus horizontalement côte à côte ────
    if (indexExt && middleExt && !ringExt && !pinkyExt &&
        N[8].x < -0.2 && N[12].x < -0.2)
      return 'H';

    // ─── I : Seul l'auriculaire étendu ──────────────────────────────
    if (!indexExt && !middleExt && !ringExt && pinkyExt && !thumbOut)
      return 'I';

    // ─── K : Index et majeur en V avec pouce entre eux ──────────────
    if (indexExt && middleExt && !ringExt && !pinkyExt &&
        thumbTip2IndexTip < 0.35 && index2MiddleDist > 0.2 && thumbOut)
      return 'K';

    // ─── L : Index droit vers le haut, pouce étendu vers la gauche ──
    if (indexExt && !middleExt && !ringExt && !pinkyExt &&
        thumbOut && N[4].y > N[3].y - 0.1)
      return 'L';

    // ─── M : 3 doigts (index, majeur, annulaire) sur le pouce ───────
    // Pouce sous les 3 premiers doigts repliés
    if (indexCurl && middleCurl && ringCurl && pinkyCurl &&
        N[4].y > N[8].y && N[4].y > N[12].y && N[4].y > N[16].y && N[4].x < N[8].x)
      return 'M';

    // ─── N : 2 doigts (index, majeur) sur le pouce ──────────────────
    if (indexCurl && middleCurl && !ringCurl && pinkyCurl &&
        N[4].y > N[8].y && N[4].y > N[12].y)
      return 'N';

    // ─── O : Tous les doigts forment un O avec le pouce ─────────────
    if (!indexExt && !middleExt && !ringExt && !pinkyExt &&
        thumbTip2IndexTip < 0.3 && thumbTip2IndexTip > 0.05)
      return 'O';

    // ─── P : Comme K mais pointé vers le bas ────────────────────────
    if (indexExt && middleExt && !ringExt && !pinkyExt &&
        N[8].y > 0.2 && N[12].y > 0.2 && thumbTip2IndexTip < 0.35)
      return 'P';

    // ─── Q : Index et pouce pointent vers le bas ────────────────────
    if (indexExt && !middleExt && !ringExt && !pinkyExt &&
        N[8].y > 0.2 && thumbOut && N[4].y > 0.1)
      return 'Q';

    // ─── R : Index et majeur croisés ────────────────────────────────
    if (indexExt && middleExt && !ringExt && !pinkyExt &&
        index2MiddleDist < 0.12)
      return 'R';

    // ─── S : Poing fermé, pouce sur les doigts ──────────────────────
    if (indexCurl && middleCurl && ringCurl && pinkyCurl &&
        N[4].x > N[8].x - 0.1 && !thumbOut)
      return 'S';

    // ─── T : Pouce entre index et majeur ────────────────────────────
    if (indexCurl && middleCurl && ringCurl && pinkyCurl &&
        N[4].y < N[8].y + 0.1 && N[4].x < N[8].x + 0.15)
      return 'T';

    // ─── U : Index et majeur étendus collés ─────────────────────────
    if (indexExt && middleExt && !ringExt && !pinkyExt &&
        index2MiddleDist < 0.15 && N[8].y < 0 && N[12].y < 0)
      return 'U';

    // ─── V : Index et majeur en V écartés ───────────────────────────
    if (indexExt && middleExt && !ringExt && !pinkyExt &&
        index2MiddleDist > 0.2 && N[8].y < 0 && N[12].y < 0)
      return 'V';

    // ─── W : Index, majeur et annulaire étendus ──────────────────────
    if (indexExt && middleExt && ringExt && !pinkyExt)
      return 'W';

    // ─── X : Index légèrement courbé en crochet ─────────────────────
    if (!indexExt && !middleExt && !ringExt && !pinkyExt &&
        N[8].y < N[7].y && N[7].y < N[6].y - 0.05 && !thumbOut)
      return 'X';

    // ─── Y : Pouce et auriculaire étendus (signe rock) ───────────────
    if (!indexExt && !middleExt && !ringExt && pinkyExt && thumbOut)
      return 'Y';

    return '';
  };

  // ─── Dessin de la main ─────────────────────────────────────────────
  const drawHand = (ctx, lm, w, h) => {
    const conn = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],
      [5,9],[9,13],[13,17],
    ];
    ctx.strokeStyle = 'rgba(168,85,247,0.7)';
    ctx.lineWidth   = 2;
    conn.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(lm[a].x * w, lm[a].y * h);
      ctx.lineTo(lm[b].x * w, lm[b].y * h);
      ctx.stroke();
    });
    lm.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, [4,8,12,16,20].includes(i) ? 6 : i === 0 ? 7 : 4, 0, 2 * Math.PI);
      ctx.fillStyle = i === 0 ? '#EC4899' : [4,8,12,16,20].includes(i) ? '#A855F7' : 'rgba(168,85,247,0.8)';
      ctx.fill();
    });
  };

  // ─── Callback MediaPipe ────────────────────────────────────────────
  const onResults = (results) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (results.multiHandLandmarks?.length > 0) {
      const lm     = results.multiHandLandmarks[0];
      drawHand(ctx, lm, canvas.width, canvas.height);
      const letter = classifyGesture(lm);

      if (letter) {
        if (letter === stableLetterRef.current) {
          stableCountRef.current += 1;
        } else {
          stableLetterRef.current = letter;
          stableCountRef.current  = 1;
        }
        const conf = Math.min(100, stableCountRef.current * 10);
        setConfidence(conf);
        setDetected(letter);

        // Valider après ~10 frames (~0.6s)
        if (stableCountRef.current === 10) {
          setSentence(prev =>
            prev[prev.length - 1] !== letter ? [...prev, letter] : prev
          );
        }
      } else {
        stableLetterRef.current = '';
        stableCountRef.current  = 0;
        setDetected('');
        setConfidence(0);
      }
    } else {
      stableLetterRef.current = '';
      stableCountRef.current  = 0;
      setDetected('');
      setConfidence(0);
    }
  };

  // ─── Démarrer la caméra ────────────────────────────────────────────
  const startCamera = async () => {
    setLoading(true); setCameraError('');
    try {
      const { Hands }  = await import('@mediapipe/hands');
      const { Camera } = await import('@mediapipe/camera_utils');
      const hands = new Hands({
        locateFile: f => `https://unpkg.com/@mediapipe/hands@0.4.1646424915/${f}`
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.65,
        minTrackingConfidence:  0.5,
      });
      hands.onResults(onResults);
      handsRef.current = hands;
      const camera = new Camera(videoRef.current, {
        onFrame: async () => {
          if (handsRef.current && videoRef.current)
            await handsRef.current.send({ image: videoRef.current });
        },
        width: 640, height: 480,
      });
      await camera.start();
      cameraRef.current = camera;
      setActive(true);
    } catch {
      setCameraError("Impossible d'accéder à la caméra. Vérifiez les permissions.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Arrêter la caméra ─────────────────────────────────────────────
  const stopCamera = useCallback(() => {
    try { cameraRef.current?.stop();  cameraRef.current  = null; } catch {}
    try { handsRef.current?.close();  handsRef.current   = null; } catch {}
    stableLetterRef.current = '';
    stableCountRef.current  = 0;
    setActive(false); setDetected(''); setConfidence(0);
    const c = canvasRef.current;
    if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
  }, []);

  const speakSentence = () => {
    const t = sentence.join('');
    if (!t) return;
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'fr-FR';
    window.speechSynthesis.speak(u);
  };

  useEffect(() => () => stopCamera(), [stopCamera]);

  const S = {
    page:    { minHeight:'100vh', background: T.bg, fontFamily:'sans-serif' },
    header:  { background: T.bgSidebar, borderBottom:`0.5px solid ${T.border}`, padding:'14px 20px', display:'flex', alignItems:'center', gap:14 },
    backBtn: { width:36, height:36, borderRadius:12, background: T.bgMsg, border:`1px solid ${T.inputBorder}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 },
    content: { maxWidth:680, margin:'0 auto', padding:'20px 16px' },
    card:    { background: T.bgCard, border:`0.5px solid ${T.border}`, borderRadius:20, overflow:'hidden', marginBottom:16 },
    btn:     (bg) => ({ padding:'13px 24px', borderRadius:14, border:'none', color:'white', fontWeight:700, fontSize:14, cursor:'pointer', background:bg }),
  };

  const ALL_LETTERS = ['A','B','C','D','E','F','G','H','I','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y'];

  return (
    <div style={S.page}>

      <div style={S.header}>
        <button onClick={() => { stopCamera(); navigate('/'); }} style={S.backBtn}>
          <svg width="16" height="16" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
        </button>
        <div>
          <div style={{ fontSize:15, fontWeight:700, color: T.text }}>Langue des signes (ASL)</div>
          <div style={{ fontSize:11, color: T.textHint }}>Détection par caméra — MediaPipe</div>
        </div>
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:6,
          background: active ? 'rgba(52,211,153,0.15)' : T.bgHover,
          border:`1px solid ${active ? 'rgba(52,211,153,0.3)' : T.inputBorder}`,
          borderRadius:99, padding:'4px 12px' }}>
          <div style={{ width:6, height:6, borderRadius:'50%', background: active ? '#34D399' : T.textHint }}/>
          <span style={{ fontSize:11, fontWeight:600, color: active ? '#34D399' : T.textMuted }}>
            {active ? 'Actif' : 'Inactif'}
          </span>
        </div>
      </div>

      <div style={S.content}>

        {/* Caméra */}
        <div style={S.card}>
          <div style={{ position:'relative', width:'100%', paddingBottom:'56.25%', background:'#0A0818' }}>
            <video ref={videoRef} playsInline muted
              style={{ position:'absolute', top:0, left:0, width:'100%', height:'100%',
                objectFit:'cover', transform:'scaleX(-1)', opacity: active ? 1 : 0 }}/>
            <canvas ref={canvasRef} width={640} height={480}
              style={{ position:'absolute', top:0, left:0, width:'100%', height:'100%', transform:'scaleX(-1)' }}/>

            {detected && (
              <div style={{ position:'absolute', top:12, right:12, display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                <div style={{ width:68, height:68, borderRadius:18,
                  background:'linear-gradient(135deg,rgba(79,70,229,0.92),rgba(168,85,247,0.92))',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:34, fontWeight:900, color:'white',
                  border:'2px solid rgba(168,85,247,0.6)' }}>
                  {detected}
                </div>
                <div style={{ width:68, background:'rgba(0,0,0,0.5)', borderRadius:8, padding:'4px 6px' }}>
                  <div style={{ height:5, borderRadius:99, background:'rgba(255,255,255,0.15)' }}>
                    <div style={{ height:5, borderRadius:99, width:`${confidence}%`,
                      background: confidence > 70 ? '#34D399' : '#F59E0B',
                      transition:'width 0.15s' }}/>
                  </div>
                  <div style={{ fontSize:9, color:'rgba(255,255,255,0.5)', textAlign:'center', marginTop:2 }}>
                    {confidence}%
                  </div>
                </div>
              </div>
            )}

            {!active && !cameraError && (
              <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12 }}>
                <div style={{ width:64, height:64, borderRadius:20, background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.25)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg width="28" height="28" fill="none" stroke="rgba(168,85,247,0.7)" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>
                  </svg>
                </div>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:14, fontWeight:600, color: T.textMuted }}>Caméra désactivée</div>
                  <div style={{ fontSize:12, color: T.textHint, marginTop:4 }}>Activez pour détecter les signes</div>
                </div>
              </div>
            )}

            {cameraError && (
              <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
                <div style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:14, padding:'14px 18px', textAlign:'center' }}>
                  <div style={{ fontSize:13, color:'#FCA5A5', fontWeight:600 }}>{cameraError}</div>
                </div>
              </div>
            )}
          </div>

          <div style={{ padding:'14px 16px', display:'flex', gap:10 }}>
            {!active ? (
              <button onClick={startCamera} disabled={loading}
                style={{ ...S.btn('linear-gradient(135deg,#4F46E5,#7C3AED)'), flex:1 }}>
                {loading ? 'Chargement MediaPipe...' : '▶ Activer la caméra'}
              </button>
            ) : (
              <button onClick={stopCamera}
                style={{ ...S.btn('rgba(239,68,68,0.15)'), flex:1, border:'1px solid rgba(239,68,68,0.3)', color:'#FCA5A5' }}>
                ■ Arrêter
              </button>
            )}
          </div>
        </div>

        {/* Texte formé */}
        <div style={S.card}>
          <div style={{ padding:'14px 16px', borderBottom:`0.5px solid ${T.border}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div style={{ fontSize:12, fontWeight:700, color: T.textMuted, textTransform:'uppercase', letterSpacing:'0.06em' }}>
              Texte formé
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={() => setSentence(s => s.slice(0,-1))}
                style={{ padding:'5px 10px', borderRadius:8, background: T.bgHover, border:`1px solid ${T.inputBorder}`, color: T.textMuted, fontSize:12, cursor:'pointer' }}>
                ← Effacer
              </button>
              <button onClick={() => setSentence([])}
                style={{ padding:'5px 10px', borderRadius:8, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', color:'#FCA5A5', fontSize:12, cursor:'pointer' }}>
                Tout effacer
              </button>
            </div>
          </div>
          <div style={{ padding:'16px', minHeight:72, display:'flex', flexWrap:'wrap', gap:6, alignItems:'center' }}>
            {sentence.length === 0 ? (
              <span style={{ fontSize:13, color: T.textHint, fontStyle:'italic' }}>
                Maintenez un signe ~0.6s pour l'ajouter...
              </span>
            ) : sentence.map((l, i) => (
              <span key={i} style={{ display:'inline-flex', alignItems:'center', justifyContent:'center',
                width:36, height:36, borderRadius:10,
                background:'linear-gradient(135deg,rgba(79,70,229,0.3),rgba(168,85,247,0.3))',
                border:'1px solid rgba(168,85,247,0.3)', fontSize:18, fontWeight:800, color: T.text }}>
                {l}
              </span>
            ))}
          </div>
          {sentence.length > 0 && (
            <div style={{ padding:'0 16px 14px', display:'flex', gap:8 }}>
              <button onClick={speakSentence}
                style={{ ...S.btn('linear-gradient(135deg,#059669,#047857)'), flex:1, fontSize:13 }}>
                🔊 Lire à voix haute
              </button>
            </div>
          )}
        </div>

        {/* Grille alphabet */}
        <div style={S.card}>
          <div style={{ padding:'12px 16px', borderBottom:`0.5px solid ${T.border}` }}>
            <div style={{ fontSize:12, fontWeight:700, color: T.textMuted, textTransform:'uppercase', letterSpacing:'0.06em' }}>
              Alphabet ASL — lettres reconnues
            </div>
            <div style={{ fontSize:11, color: T.textHint, marginTop:2 }}>
              La lettre active s'allume en violet
            </div>
          </div>
          <div style={{ padding:'12px 16px', display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(44px,1fr))', gap:6 }}>
            {ALL_LETTERS.map(l => (
              <div key={l} style={{
                display:'flex', alignItems:'center', justifyContent:'center',
                height:40, borderRadius:10, fontSize:16, fontWeight:800,
                transition:'all 0.15s',
                background: detected === l ? 'linear-gradient(135deg,#4F46E5,#A855F7)' : T.bgHover,
                border:`1px solid ${detected === l ? 'rgba(168,85,247,0.7)' : T.border}`,
                color: detected === l ? '#fff' : T.textMuted,
                transform: detected === l ? 'scale(1.15)' : 'scale(1)',
              }}>
                {l}
              </div>
            ))}
          </div>
        </div>

        {/* Guide rapide basé sur l'image ASL */}
        <div style={S.card}>
          <div style={{ padding:'12px 16px', borderBottom:`0.5px solid ${T.border}` }}>
            <div style={{ fontSize:12, fontWeight:700, color: T.textMuted, textTransform:'uppercase', letterSpacing:'0.06em' }}>
              Guide rapide ASL
            </div>
          </div>
          <div style={{ padding:'12px 16px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
            {[
              { l:'A', desc:'Poing fermé, pouce côté' },
              { l:'B', desc:'4 doigts droits, pouce replié' },
              { l:'C', desc:'Main en forme de C' },
              { l:'D', desc:'Index droit, autres en O' },
              { l:'E', desc:'Tous les doigts courbés' },
              { l:'F', desc:'Index+pouce cercle, 3 autres droits' },
              { l:'G', desc:'Index horizontal gauche' },
              { l:'H', desc:'Index+majeur horizontaux' },
              { l:'I', desc:'Seul l\'auriculaire droit' },
              { l:'K', desc:'Index+majeur V, pouce entre' },
              { l:'L', desc:'Index haut, pouce gauche' },
              { l:'M', desc:'3 doigts sur le pouce' },
              { l:'N', desc:'2 doigts sur le pouce' },
              { l:'O', desc:'Tous les doigts forment un O' },
              { l:'R', desc:'Index+majeur croisés' },
              { l:'S', desc:'Poing, pouce sur doigts' },
              { l:'U', desc:'Index+majeur collés droits' },
              { l:'V', desc:'Index+majeur en V écartés' },
              { l:'W', desc:'3 doigts droits écartés' },
              { l:'Y', desc:'Pouce+auriculaire étendus' },
            ].map(({ l, desc }) => (
              <div key={l} style={{ display:'flex', gap:8, alignItems:'center', padding:'6px 8px', borderRadius:8, background: detected === l ? 'rgba(168,85,247,0.15)' : T.bgHover, border:`0.5px solid ${detected === l ? 'rgba(168,85,247,0.3)' : 'transparent'}` }}>
                <span style={{ width:26, height:26, borderRadius:8, background:'linear-gradient(135deg,#4F46E5,#A855F7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:800, color:'white', flexShrink:0 }}>{l}</span>
                <span style={{ fontSize:11, color: T.textMuted, lineHeight:1.3 }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background:'rgba(168,85,247,0.08)', border:'1px solid rgba(168,85,247,0.15)', borderRadius:14, padding:'12px 16px', display:'flex', gap:10, alignItems:'flex-start' }}>
          <svg width="16" height="16" fill="none" stroke="rgba(168,85,247,0.6)" strokeWidth="2" viewBox="0 0 24 24" style={{flexShrink:0,marginTop:1}}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div style={{ fontSize:12, color:'rgba(168,85,247,0.7)', lineHeight:1.7 }}>
            Référez-vous au guide ci-dessus. Main bien éclairée, fond clair. Maintenez chaque signe ~0.6 seconde jusqu'à validation. La barre de confiance monte progressivement.
          </div>
        </div>

        <div style={{height:24}}/>
      </div>
    </div>
  );
}
