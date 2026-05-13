import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';

const ALPHABET = ['A','B','C','D','E','F','G','H','I','K','L','M','N','O','P','R','S','U','V','W','X','Y'];

const QUESTIONS = ALPHABET.map(letter => ({
  letter,
  question: 'A quelle lettre correspond ce signe ?',
  image: '/signs/' + letter + '.png',
  options: (() => {
    const wrong = ALPHABET.filter(l => l !== letter).sort(() => Math.random()-0.5).slice(0,3);
    return [...wrong, letter].sort(() => Math.random()-0.5);
  })(),
  type: 'image-to-letter',
}));

const REVERSE_QUESTIONS = ALPHABET.slice(0,10).map(letter => ({
  letter,
  question: 'Quelle image correspond a la lettre ' + letter + ' ?',
  type: 'letter-to-image',
  options: (() => {
    const wrong = ALPHABET.filter(l => l !== letter).sort(() => Math.random()-0.5).slice(0,3);
    return [...wrong, letter].sort(() => Math.random()-0.5);
  })(),
}));

const ALL_QUESTIONS = [...QUESTIONS, ...REVERSE_QUESTIONS].sort(() => Math.random()-0.5).slice(0,15);

export default function Quiz() {
  const navigate                      = useNavigate();
  const T                             = useTheme();
  const [questions]                   = useState(ALL_QUESTIONS);
  const [currentIdx, setCurrentIdx]   = useState(0);
  const [selected, setSelected]       = useState(null);
  const [score, setScore]             = useState(0);
  const [answers, setAnswers]         = useState([]);
  const [finished, setFinished]       = useState(false);
  const [timeLeft, setTimeLeft]       = useState(15);
  const [timerActive, setTimerActive] = useState(true);
  const current = questions[currentIdx];

  useEffect(() => {
    if (!timerActive || finished || selected !== null) return;
    if (timeLeft === 0) { handleAnswer(null); return; }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, timerActive, selected, finished]);

  const handleAnswer = useCallback((answer) => {
    if (selected !== null) return;
    setSelected(answer);
    setTimerActive(false);
    const correct = answer === current.letter;
    if (correct) setScore(s => s + 1);
    setAnswers(prev => [...prev, { letter: current.letter, selected: answer, correct }]);
    setTimeout(() => {
      if (currentIdx < questions.length - 1) {
        setCurrentIdx(i => i + 1);
        setSelected(null);
        setTimeLeft(15);
        setTimerActive(true);
      } else {
        setFinished(true);
      }
    }, 1500);
  }, [selected, current, currentIdx, questions.length]);

  const restart = () => {
    setCurrentIdx(0); setSelected(null); setScore(0);
    setAnswers([]); setFinished(false); setTimeLeft(15); setTimerActive(true);
  };

  const pct = Math.round((score / questions.length) * 100);

  // ── Resultats ─────────────────────────────────────────────────────
  if (finished) {
    const medal = pct >= 80 ? '🥇' : pct >= 60 ? '🥈' : pct >= 40 ? '🥉' : '📚';
    const msg   = pct >= 80 ? 'Excellent !' : pct >= 60 ? 'Bien joue !' : pct >= 40 ? 'Pas mal !' : 'Continue a t\'entrainer !';
    return (
      <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>
        <Sidebar/>
        <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

          {/* Topbar */}
          <div style={{ padding:'12px 20px', background: T.bgSidebar, borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div>
              <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Resultats du quiz</div>
              <div style={{ fontSize:11, color: T.textHint }}>Score final</div>
            </div>
            <button onClick={T.toggle} style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, cursor:'pointer', fontSize:14 }}>
              {T.dark ? '☀️' : '🌙'}
            </button>
          </div>

          {/* Contenu */}
          <div style={{ flex:1, overflowY:'auto', padding:16 }}>
            <div style={{ maxWidth:560, margin:'0 auto' }}>

              <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, textAlign:'center', padding:'32px 24px', marginBottom:14 }}>
                <div style={{ fontSize:64, marginBottom:12 }}>{medal}</div>
                <div style={{ fontSize:24, fontWeight:500, color: T.text, marginBottom:6 }}>{msg}</div>
                <div style={{ fontSize:48, fontWeight:500, color:'#4F46E5', marginBottom:4 }}>
                  {score}/{questions.length}
                </div>
                <div style={{ fontSize:14, color: T.textMuted, marginBottom:20 }}>{pct}% de bonnes reponses</div>
                <div style={{ height:8, borderRadius:99, background: T.bgHover, marginBottom:20, overflow:'hidden' }}>
                  <div style={{ height:8, borderRadius:99, width: pct + '%', background: pct>=80 ? '#639922' : pct>=60 ? '#BA7517' : '#E24B4A', transition:'width 0.5s' }}/>
                </div>
                <div style={{ display:'flex', gap:10 }}>
                  <button onClick={restart}
                    style={{ flex:1, padding:'12px', borderRadius:12, background:'#4F46E5', border:'none', color:'white', fontWeight:500, fontSize:13, cursor:'pointer' }}>
                    Recommencer
                  </button>
                  <button onClick={() => navigate('/learn')}
                    style={{ flex:1, padding:'12px', borderRadius:12, background: T.bgHover, border:'0.5px solid ' + T.border, color:'#4F46E5', fontWeight:500, fontSize:13, cursor:'pointer' }}>
                    Reviser
                  </button>
                </div>
              </div>

              <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden' }}>
                <div style={{ padding:'12px 16px', borderBottom:'0.5px solid ' + T.border, fontSize:11, fontWeight:500, color: T.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>
                  Detail des reponses
                </div>
                <div style={{ padding:12, display:'flex', flexDirection:'column', gap:6 }}>
                  {answers.map((a, i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', borderRadius:8, background: a.correct ? '#EAF3DE' : '#FCEBEB', border:'0.5px solid ' + (a.correct ? '#C0DD97' : '#F7C1C1') }}>
                      <span style={{ fontSize:14 }}>{a.correct ? '✅' : '❌'}</span>
                      <span style={{ fontSize:13, color: T.textMuted, flex:1 }}>
                        Lettre {a.letter}
                        {!a.correct && a.selected && ' — vous avez repondu ' + a.selected}
                        {!a.correct && !a.selected && ' — temps ecoule'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Question en cours ──────────────────────────────────────────────
  return (
    <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>
      <Sidebar/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Topbar */}
        <div style={{ padding:'12px 20px', background: T.bgSidebar, borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Quiz — Langue des signes</div>
            <div style={{ fontSize:11, color: T.textHint }}>Question {currentIdx+1} / {questions.length}</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:18, fontWeight:500, color: timeLeft <= 5 ? '#E24B4A' : '#639922' }}>{timeLeft}s</div>
              <div style={{ fontSize:10, color: T.textHint }}>Score : {score}</div>
            </div>
            <button onClick={T.toggle} style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, cursor:'pointer', fontSize:14 }}>
              {T.dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        {/* Contenu */}
        <div style={{ flex:1, overflowY:'auto', padding:16 }}>
          <div style={{ maxWidth:560, margin:'0 auto' }}>

            {/* Barres progression + timer */}
            <div style={{ marginBottom:14 }}>
              <div style={{ height:5, borderRadius:99, background: T.bgHover, overflow:'hidden', marginBottom:4 }}>
                <div style={{ height:5, borderRadius:99, width: (currentIdx / questions.length * 100) + '%', background:'#4F46E5', transition:'width 0.3s' }}/>
              </div>
              <div style={{ height:4, borderRadius:99, background: T.bgHover, overflow:'hidden' }}>
                <div style={{ height:4, borderRadius:99, width: (timeLeft / 15 * 100) + '%', background: timeLeft <= 5 ? '#E24B4A' : '#639922', transition:'width 1s linear' }}/>
              </div>
            </div>

            {/* Carte question */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden' }}>
              <div style={{ padding:20 }}>

                <div style={{ fontSize:14, fontWeight:500, color: T.text, textAlign:'center', marginBottom:16 }}>
                  {current.question}
                </div>

                {/* Image pour image-to-letter */}
                {current.type === 'image-to-letter' && (
                  <div style={{ width:160, height:160, borderRadius:14, margin:'0 auto 16px', background:'#FFFFFF', border:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
                    <img src={current.image} alt="signe"
                      style={{ width:'100%', height:'100%', objectFit:'contain', padding:8 }}
                      onError={function(e){ e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
                    />
                    <div style={{ display:'none', width:'100%', height:'100%', alignItems:'center', justifyContent:'center' }}>
                      <span style={{ fontSize:64, fontWeight:500, color:'#4F46E5' }}>{current.letter}</span>
                    </div>
                  </div>
                )}

                {/* Options image-to-letter */}
                {current.type === 'image-to-letter' ? (
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                    {current.options.map(function(opt) {
                      var isCorrect  = opt === current.letter;
                      var isSelected = selected === opt;
                      var bg     = T.bgHover;
                      var bdr    = '0.5px solid ' + T.border;
                      var clr    = T.text;
                      if (selected !== null) {
                        if (isCorrect)       { bg = '#EAF3DE'; bdr = '1.5px solid #639922'; clr = '#3B6D11'; }
                        else if (isSelected) { bg = '#FCEBEB'; bdr = '1.5px solid #E24B4A'; clr = '#A32D2D'; }
                      }
                      return (
                        <button key={opt} onClick={function(){ handleAnswer(opt); }} disabled={selected !== null}
                          style={{ padding:'14px', borderRadius:12, border:bdr, background:bg, color:clr, fontSize:22, fontWeight:500, cursor: selected !== null ? 'default' : 'pointer', transition:'all 0.2s' }}>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  /* Options letter-to-image */
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                    {current.options.map(function(opt) {
                      var isCorrect  = opt === current.letter;
                      var isSelected = selected === opt;
                      var bg  = T.bgHover;
                      var bdr = '0.5px solid ' + T.border;
                      if (selected !== null) {
                        if (isCorrect)       { bg = '#EAF3DE'; bdr = '1.5px solid #639922'; }
                        else if (isSelected) { bg = '#FCEBEB'; bdr = '1.5px solid #E24B4A'; }
                      }
                      return (
                        <button key={opt} onClick={function(){ handleAnswer(opt); }} disabled={selected !== null}
                          style={{ padding:8, borderRadius:12, border:bdr, background:bg, cursor: selected !== null ? 'default' : 'pointer', transition:'all 0.2s' }}>
                          <div style={{ width:'100%', height:90, background:'#FFFFFF', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', marginBottom:6 }}>
                            <img src={'/signs/' + opt + '.png'} alt={opt}
                              style={{ width:'100%', height:'100%', objectFit:'contain', padding:6 }}
                              onError={function(e){ e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
                            />
                            <div style={{ display:'none', width:'100%', height:'100%', alignItems:'center', justifyContent:'center' }}>
                              <span style={{ fontSize:36, fontWeight:500, color:'#4F46E5' }}>{opt}</span>
                            </div>
                          </div>
                          <div style={{ fontSize:13, fontWeight:500, color: T.textMuted, textAlign:'center' }}>{opt}</div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Feedback */}
                {selected !== null && (
                  <div style={{ marginTop:12, padding:'10px 14px', borderRadius:10, textAlign:'center', fontSize:13, fontWeight:500,
                    background: selected === current.letter ? '#EAF3DE' : '#FCEBEB',
                    color:      selected === current.letter ? '#3B6D11' : '#A32D2D',
                    border: '0.5px solid ' + (selected === current.letter ? '#C0DD97' : '#F7C1C1') }}>
                    {selected === current.letter ? 'Correct !' : 'La bonne reponse etait : ' + current.letter}
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
