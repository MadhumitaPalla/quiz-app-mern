import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Player Identification States
  const [playerName, setPlayerName] = useState('');
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  
  // Advanced Game Mechanics
  const [timeLeft, setTimeLeft] = useState(20); 
  const [timerActive, setTimerActive] = useState(true);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [points, setPoints] = useState(0); 
  const [feedbackMessage, setFeedbackMessage] = useState('');

  // Animation & Lock-In Engine States
  const [triggerScoreFlash, setTriggerScoreFlash] = useState(false);
  const [isLockingIn, setIsLockingIn] = useState(false);
  const [revealedResult, setRevealedResult] = useState(false);

  // Double-or-Nothing Risk Mechanics States
  const [isDoubleOrNothingMode, setIsDoubleOrNothingMode] = useState(false);
  const [riskTriggeredInCurrentWave, setRiskTriggeredInCurrentWave] = useState(false);

  // Boss Battle State Mechanics
  const [isBossRound, setIsBossRound] = useState(false);

  // Particle State Pools
  const [particles, setParticles] = useState([]);
  const [explosionParticles, setExplosionParticles] = useState([]);

  // Impact Engine State (Screen-shake engine)
  const [isShaking, setIsShaking] = useState(false);

  // Admin Form States
  const [formData, setFormData] = useState({
    questionText: '', option1: '', option2: '', option3: '', option4: '', correctAnswer: '', category: 'General'
  });
  const [formMessage, setFormMessage] = useState('');

  const playSound = (filename) => {
    const audio = new Audio(`/${filename}`);
    audio.volume = 0.4; 
    audio.play().catch(err => console.log("Audio play blocked until user interacts:", err));
  };

  const fetchQuestions = () => {
    axios.get('http://localhost:5000/api/questions')
      .then((response) => {
        setQuestions(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching quiz questions:", error);
        setLoading(false);
      });
  };

  const fetchLeaderboard = () => {
    axios.get('http://localhost:5000/api/leaderboard')
      .then((response) => setLeaderboard(response.data))
      .catch((error) => console.error("Error fetching leaderboard data:", error));
  };

  // Sync data on initial component layout load
  useEffect(() => {
    fetchQuestions();
    fetchLeaderboard();
  }, []);

  // Dynamic Boss Check
  useEffect(() => {
    if (questions.length > 0 && currentQuestionIndex === questions.length - 1 && !selectedAnswer && !quizCompleted) {
      setIsBossRound(true);
      setTimeLeft(8); 
    } else if (!selectedAnswer) {
      setIsBossRound(false);
    }
  }, [currentQuestionIndex, selectedAnswer, quizCompleted, questions]);

  // Countdown Loop Core Engine
  useEffect(() => {
    if (!timerActive || quizCompleted || questions.length === 0 || !isGameStarted || isLockingIn) return;

    const intervalId = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(intervalId);
          return 0;
        }

        const nextTime = prev - 1;

        if (nextTime === 0) {
          clearInterval(intervalId);
          setSelectedAnswer('TIMEOUT_EXPIRED');
          setRevealedResult(true);
          setTimerActive(false);
          setStreak(0);
          
          setIsShaking(true);
          setTimeout(() => setIsShaking(false), 450);

          if (isBossRound) {
            setPoints((prevPoints) => Math.floor(prevPoints * 0.25));
            setFeedbackMessage('💀 BOSS CRUSHED YOU! Timeout penalty triggered: 75% Points Wiped!');
          } else if (isDoubleOrNothingMode) {
            setPoints((prevPoints) => Math.floor(prevPoints * 0.5));
            setFeedbackMessage('⏰ TIMEOUT EXPLOSION! Half your points were corrupted!');
          } else {
            setFeedbackMessage('⏰ OUT OF TIME!');
          }
          
          playSound('wrong.mp3'); 
          return 0;
        }

        return nextTime;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timerActive, quizCompleted, questions, isDoubleOrNothingMode, isBossRound, isGameStarted, isLockingIn]);

  // Mouse trail tracker
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (Math.random() > 0.35) return; 

      const colors = ['#38bdf8', '#f59e0b', '#10b981', '#a855f7', '#ec4899', '#fff'];
      const symbols = ['✨', '⭐', '🔸'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
      
      const newParticle = {
        id: Math.random(),
        x: e.clientX,
        y: e.clientY,
        color: randomColor,
        symbol: randomSymbol,
        size: Math.floor(Math.random() * 12) + 12
      };

      setParticles((prev) => [...prev.slice(-30), newParticle]);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Performance cache cleanup for array nodes
  useEffect(() => {
    const interval = setInterval(() => {
      if (particles.length > 0) {
        setParticles((prev) => prev.filter((p) => Date.now() - (p.id * 1000) < 800));
      }
      if (explosionParticles.length > 0) {
        setExplosionParticles((prev) => prev.filter((p) => Date.now() - p.createdAt < 1000));
      }
    }, 100);
    return () => clearInterval(interval);
  }, [particles, explosionParticles]);

  const createMegaConfetti = (clickX, clickY) => {
    const freshConfettiArray = [];
    const colors = ['#ff007f', '#38bdf8', '#10b981', '#f59e0b', '#a855f7', '#00ffff', '#ffea00'];
    const shapes = ['■', '█', '✨', '🔸', '▰'];

    for (let i = 0; i < 80; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 16 + 5; 
      
      freshConfettiArray.push({
        id: Math.random() + i,
        x: clickX,
        y: clickY,
        moveX: Math.cos(angle) * velocity,
        moveY: Math.sin(angle) * velocity,
        color: colors[Math.floor(Math.random() * colors.length)],
        symbol: shapes[Math.floor(Math.random() * shapes.length)],
        size: Math.floor(Math.random() * 12) + 12,
        createdAt: Date.now()
      });
    }
    setExplosionParticles((prev) => [...prev, ...freshConfettiArray]);
  };

  const getAnimalBrainRank = () => {
    if (questions.length === 0) return { title: "UNKNOWN SPECIES", color: '#9ca3af', emoji: '❓', desc: "No core data found.", animation: 'none' };
    const accuracy = (score / questions.length) * 100;

    if (accuracy === 100) return { title: "DOLPHIN PRIME", color: '#38bdf8', emoji: '🐬', animation: 'dolphinFloat 2.5s infinite ease-in-out', desc: "Dual-hemisphere processing deployed! You synthesized every data packet flawlessly without missing a single beat. Absolute peak global intelligence." };
    if (accuracy >= 90) return { title: "WISE OLD OWL", color: '#60a5fa', emoji: '🦉', animation: 'owlGaze 2s infinite ease-in-out', desc: "Deep analytical wisdom detected. Your observation matrix captured nearly every single variable in real-time." };
    if (accuracy >= 80) return { title: "CHIMPANZEE SCHOLAR", color: '#a855f7', emoji: '🐵', animation: 'chimpBounce 1.2s infinite ease-in-out', desc: "Advanced tool utilization and incredible logical pattern recognition. Highly capable structural thinking." };
    if (accuracy >= 70) return { title: "CUNNING FOX", color: '#fb923c', emoji: '🦊', animation: 'foxSlink 1.5s infinite ease-in-out', desc: "Highly strategic runtime maneuvers! You effectively out-maneuvered the quiz traps cleanly." };
    if (accuracy >= 50) return { title: "BORDER COLLIE", color: '#10b981', emoji: '🐕', animation: 'collieVibrate 0.15s infinite linear', desc: "Highly sharp, focused, hyper-alert, and remarkably quick under intensive processing constraints." };
    if (accuracy >= 35) return { title: "BUSY BEAVER", color: '#fbbf24', emoji: '🦫', animation: 'beaverChop 1s infinite ease-in-out', desc: "Incredible engineering work ethic! You steadily crafted your way through the data step-by-step." };
    if (accuracy >= 20) return { title: "CHAOS ORANGE CAT", color: '#f59e0b', emoji: '🐈', animation: 'orangeCatChaos 1.8s infinite ease-in-out', desc: "You held brief custody of the shared brain cell for a microsecond, but chaotic interference won." };
    if (accuracy > 0) return { title: "THREE-TOED SLOTH", color: '#f472b6', emoji: '🦥', animation: 'slothSlumber 4s infinite ease-in-out', desc: "Neurological data packet transmissions were heavily delayed or corrupted in transit." };
    return { title: "IMMORTAL JELLYFISH", color: '#ef4444', emoji: '🪼', animation: 'jellyfishPulse 3s infinite ease-in-out', desc: "Literally zero central nervous system cells detected. Return to primordial stasis." };
  };

  const handleAnswerClick = (option, event) => {
    if (selectedAnswer || isLockingIn) return; 
    
    setSelectedAnswer(option);
    setIsLockingIn(true);
    setTimerActive(false);
    playSound('select.mp3'); // Faint click or lock-in rumble sound effect if available

    const clickX = event?.clientX || window.innerWidth / 2;
    const clickY = event?.clientY || window.innerHeight / 2;

    // Trigger the 750ms Arcade Retro computing lock-in flash sequence
    setTimeout(() => {
      setIsLockingIn(false);
      setRevealedResult(true);
      setRiskTriggeredInCurrentWave(isDoubleOrNothingMode);

      const isCorrect = option === questions[currentQuestionIndex].correctAnswer;

      if (isCorrect) {
        playSound('correct.mp3'); 
        createMegaConfetti(clickX, clickY);

        setTriggerScoreFlash(true);
        setTimeout(() => setTriggerScoreFlash(false), 600);

        const newStreak = streak + 1;
        setStreak(newStreak);
        if (newStreak > maxStreak) setMaxStreak(newStreak);

        let bonusPoints = 100 + (newStreak * 50) + (timeLeft * 10);
        if (isDoubleOrNothingMode) bonusPoints = bonusPoints * 2;

        if (isBossRound) {
          bonusPoints += 1000;
          setFeedbackMessage(`🏆 BOSS CONQUERED! +1000 PTS BOUNTY INJECTED!!! 🔥👑`);
        } else if (isDoubleOrNothingMode) {
          setFeedbackMessage(`🎰 RISK JACKPOT UNLOCKED! Double Reward: (+${bonusPoints} pts) 🔥`);
        } else if (newStreak >= 3) {
          setFeedbackMessage(`🔥 UNSTOPPABLE! x${newStreak} Streak (+${bonusPoints} pts)`);
        } else {
          setFeedbackMessage(`✨ Correct! (+${bonusPoints} pts)`);
        }

        setPoints((prev) => prev + bonusPoints);
        setScore(score + 1);
      } else {
        playSound('wrong.mp3'); 
        setStreak(0); 

        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 450);

        if (isBossRound) {
          setPoints((prevPoints) => Math.floor(prevPoints * 0.25));
          setFeedbackMessage('💀 BOSS OVERLOAD CRASH! Core wiped: Lost 75% of overall score!');
        } else if (isDoubleOrNothingMode) {
          setPoints((prevPoints) => Math.floor(prevPoints * 0.5));
          setFeedbackMessage('💀 RISK CRASH! System corrupted: 50% of total score lost!');
        } else {
          setFeedbackMessage('❌ OUCH! Streak Broken.');
        }
      }
    }, 850); 
  };

  const handleNextClick = () => {
    setSelectedAnswer('');
    setFeedbackMessage('');
    setRevealedResult(false);
    
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex === questions.length - 1) {
      setTimeLeft(8); 
    } else {
      setTimeLeft(20); 
    }

    setTimerActive(true);
    setIsDoubleOrNothingMode(false);
    setRiskTriggeredInCurrentWave(false);
    
    if (nextIndex < questions.length) {
      setCurrentQuestionIndex(nextIndex);
    } else {
      setQuizCompleted(true);
      const accuracy = Math.round((score / questions.length) * 100);
      
      axios.post('http://localhost:5000/api/leaderboard/add', {
        name: playerName || "ANONYMOUS",
        score: points,
        accuracy: accuracy,
        animal: getAnimalBrainRank().title
      })
      .then(() => fetchLeaderboard())
      .catch(err => console.error("Leaderboard transmission error:", err));
    }
  };

  const startQuiz = (e) => {
    e.preventDefault();
    if (!playerName.trim()) return;
    setIsGameStarted(true);
  };

  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setFeedbackMessage('');
    setRevealedResult(false);
    setScore(0);
    setPoints(0);
    setStreak(0);
    setTimeLeft(20); 
    setTimerActive(true);
    setQuizCompleted(false);
    setIsDoubleOrNothingMode(false);
    setRiskTriggeredInCurrentWave(false);
    setIsBossRound(false);
    setIsGameStarted(false);
    setPlayerName('');
    fetchLeaderboard(); 
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const questionPayload = {
      questionText: formData.questionText,
      options: [formData.option1, formData.option2, formData.option3, formData.option4],
      correctAnswer: formData.correctAnswer,
      category: formData.category
    };

    axios.post('http://localhost:5000/api/questions/add', questionPayload)
      .then(() => {
        setFormMessage('🚀 Injected into database successfully!');
        fetchQuestions();
        setFormData({ ...formData, questionText: '', option1: '', option2: '', option3: '', option4: '', correctAnswer: '' });
        setTimeout(() => setFormMessage(''), 3000);
      })
      .catch(() => setFormMessage('❌ Target connection failed.'));
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: '#090d16', color: '#38bdf8', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '24px', fontFamily: 'sans-serif' }}>
        ⚡ LOADING MERN ENGINE SYSTEMS...
      </div>
    );
  }

  return (
    <div style={{ 
      backgroundColor: '#05070f', color: '#f8fafc', minHeight: '100vh', 
      display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', 
      fontFamily: '"Segoe UI", Roboto, sans-serif', padding: '40px', gap: '40px',
      position: 'relative', overflow: 'hidden'
    }}>
      
      <style>{`
        /* ANIMATION ASSET REGISTRY */
        @keyframes neonPulse { 0%, 100% { box-shadow: 0 0 15px rgba(245, 158, 11, 0.2); } 50% { box-shadow: 0 0 35px rgba(245, 158, 11, 0.6); border-color: #f59e0b; } }
        @keyframes riskPulse { 0%, 100% { box-shadow: 0 0 15px rgba(239, 68, 68, 0.3); } 50% { box-shadow: 0 0 40px rgba(239, 68, 68, 0.8); border-color: #ef4444; } }
        @keyframes bossEncounterPulse { 0%, 100% { box-shadow: 0 0 20px rgba(168, 85, 247, 0.4); border-color: #a855f7; } 50% { box-shadow: 0 0 45px rgba(236, 72, 153, 0.9); border-color: #ec4899; } }
        @keyframes glitterFade { 0% { opacity: 1; transform: translate(-50%, -50%) scale(1); } 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.3) translateY(30px); } }
        @keyframes megaConfettiPhysics { 0% { opacity: 1; transform: translate(-50%, -50%) scale(1.2); } 100% { opacity: 0; transform: translate(calc(-50% + var(--mx)), calc(-50% + var(--my) + 320px)) scale(0.3) rotate(720deg); } }
        @keyframes arcadeCabinetShake { 0% { transform: translate(0, 0); } 10% { transform: translate(-6px, -2px); } 30% { transform: translate(-4px, 4px); } 50% { transform: translate(-5px, 2px); } 100% { transform: translate(0, 0); } }

        @keyframes neonFlicker {
          0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% { text-shadow: 0 0 4px #fff, 0 0 10px #38bdf8, 0 0 20px #38bdf8, 0 0 35px #38bdf8; }
          20%, 24%, 55% { text-shadow: none; }
        }
        .arcade-neon-title { animation: neonFlicker 3s infinite alternate; }

        @keyframes pulseGlow {
          0% { transform: scale(1); box-shadow: 0 4px 15px rgba(56, 189, 248, 0.3); }
          50% { transform: scale(1.02); box-shadow: 0 4px 22px rgba(56, 189, 248, 0.6); }
          100% { transform: scale(1); box-shadow: 0 4px 15px rgba(56, 189, 248, 0.3); }
        }
        .pulse-button { animation: pulseGlow 2s infinite ease-in-out; transition: all 0.2s ease; }
        .pulse-button:hover { transform: scale(1.04) translateY(-2px); filter: brightness(1.15); }
        .pulse-button:active { transform: scale(0.98) translateY(1px); }

        @keyframes floatUpAndFade {
          0% { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-28px) scale(0.85); }
        }
        .floating-score-tag { position: absolute; animation: floatUpAndFade 0.8s forwards ease-out; color: #10b981; font-weight: bold; font-size: 14px; }

        @keyframes flashSuccess {
          0% { background-color: rgba(16, 185, 129, 0.35); }
          100% { background-color: #1f2937; }
        }
        .score-flash-node { animation: flashSuccess 0.6s ease-out forwards; }

        @keyframes logoScale {
          0%, 100% { transform: scale(0.96); filter: drop-shadow(0 0 15px rgba(56, 189, 248, 0.4)); }
          50% { transform: scale(1.03); filter: drop-shadow(0 0 35px rgba(236, 72, 153, 0.75)); }
        }
        .arcade-intro-logo { animation: logoScale 3s infinite ease-in-out; }

        @keyframes scanlineAnim { 0% { transform: translateY(-100%); } 100% { transform: translateY(100%); } }
        .crt-scanlines {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.28) 50%), 
                      linear-gradient(90deg, rgba(255, 0, 0, 0.05), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.05));
          background-size: 100% 4px, 6px 100%; pointer-events: none; z-index: 10;
        }
        .crt-scanline-beam {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100px;
          background: linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.06) 10%, rgba(255,255,255,0) 100%);
          animation: scanlineAnim 6s linear infinite; pointer-events: none; z-index: 11;
        }

        @keyframes highTensionShake {
          0%, 100% { transform: translate(0, 0); }
          10% { transform: translate(-3px, -2px) rotate(-1deg); }
          20% { transform: translate(3px, 2px) rotate(1deg); }
          30% { transform: translate(-4px, 1px) rotate(-1.5deg); }
          40% { transform: translate(3px, -1px) rotate(1deg); }
          50% { transform: translate(-2px, 3px) rotate(-1deg); }
          60% { transform: translate(4px, 1px) rotate(1.5deg); }
          70% { transform: translate(-3px, -1px) rotate(-1deg); }
          80% { transform: translate(2px, -3px) rotate(1.5deg); }
          90% { transform: translate(-1px, 2px) rotate(-1deg); }
        }
        .aggressive-timer-shake {
          animation: highTensionShake 0.12s infinite !important; border-color: #ef4444 !important; box-shadow: 0 0 25px rgba(239, 68, 68, 0.8) !important;
        }

        @keyframes slideInQuestion {
          0% { opacity: 0; transform: translateX(50px) scale(0.97); filter: blur(4px); }
          100% { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); }
        }
        .question-slide-in { animation: slideInQuestion 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        /* ========================================================================== */
        /* OPTION 2: PREMIUM RETRO GLITCH CARD ANIMATIONS & LOCK-IN TIMERS            */
        /* ========================================================================== */
        @keyframes optionGlitchSweep {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes choiceLockInFlash {
          0%, 40%, 80% { background-color: #38bdf8; color: #090d16; box-shadow: 0 0 25px #38bdf8; }
          20%, 60%, 100% { background-color: #111827; color: #f8fafc; box-shadow: none; }
        }

        .arcade-option-card {
          background-color: #1f2937;
          border: 1px solid #374151;
          color: #f3f4f6;
          padding: 16px;
          border-radius: 12px;
          font-size: 16px;
          cursor: pointer;
          text-align: left;
          width: 100%;
          position: relative;
          overflow: hidden;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .arcade-option-card:hover:not(:disabled) {
          transform: translateX(4px) scale(1.01);
          border-color: #38bdf8;
          box-shadow: -4px 0 15px rgba(56, 189, 248, 0.25);
          background: linear-gradient(90deg, rgba(31,41,55,1) 0%, rgba(56,189,248,0.06) 50%, rgba(31,41,55,1) 100%);
          background-size: 200% 100%;
          animation: optionGlitchSweep 1.5s infinite linear;
        }
        .arcade-option-card:active:not(:disabled) {
          transform: scale(0.99);
        }
        .card-locked-in {
          animation: choiceLockInFlash 0.25s infinite alternate !important;
          font-weight: bold !important;
        }

        /* ANIMAL RANKINGS */
        @keyframes dolphinFloat { 0%, 100% { transform: translateY(0); filter: drop-shadow(0 0 15px #38bdf8); } 50% { transform: translateY(-10px); } }
        @keyframes owlGaze { 0%, 100% { transform: scale(1) rotate(0deg); } 30% { transform: scale(1.05) rotate(-3deg); } 70% { transform: scale(1.05) rotate(3deg); } }
        @keyframes chimpBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }
        @keyframes foxSlink { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(5px); } }
        @keyframes collieVibrate { 0%, 100% { transform: translate(0, 0); } 20% { transform: translate(-2px, 1px); } 60% { transform: translate(-1px, -1px); } }
        @keyframes beaverChop { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.85) translateY(4px); } }
        @keyframes orangeCatChaos { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-6deg); } 75% { transform: rotate(6deg); } }
        @keyframes slothSlumber { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.05); opacity: 1; } }
        @keyframes jellyfishPulse { 0%, 100% { transform: translateY(0); } 40% { transform: translateY(-8px); } }

        .cursor-glitter { position: fixed; pointer-events: none; z-index: 9999; animation: glitterFade 0.7s forwards ease-out; }
        .mega-confetti-particle { position: fixed; pointer-events: none; z-index: 10000; animation: megaConfettiPhysics 1.0s forwards cubic-bezier(0.1, 0.6, 0.2, 1); }
      `}</style>

      {/* CURSOR TRACKING RENDERS */}
      {particles.map((p) => (
        <div style={{ left: p.x, top: p.y, color: p.color, fontSize: `${p.size}px` }} className="cursor-glitter" key={p.id}>{p.symbol}</div>
      ))}
      {explosionParticles.map((p) => (
        <div style={{ left: p.x, top: p.y, color: p.color, fontSize: `${p.size}px`, '--mx': `${p.moveX * 18}px`, '--my': `${p.moveY * 18}px` }} className="mega-confetti-particle" key={p.id}>{p.symbol}</div>
      ))}

      {/* RETRO ARCADE CHASSIS FRAME */}
      <div style={{ 
        backgroundColor: '#111827', padding: '30px', borderRadius: '20px', zIndex: 5, position: 'relative',
        border: isShaking ? '2px solid #ef4444' : isBossRound ? '2px solid #ec4899' : riskTriggeredInCurrentWave ? '2px solid #ef4444' : (streak >= 3 ? '2px solid #f59e0b' : '2px solid #1f2937'),
        animation: isShaking ? 'arcadeCabinetShake 0.4s ease-in-out' : isBossRound ? 'bossEncounterPulse 1.0s infinite' : riskTriggeredInCurrentWave ? 'riskPulse 1.5s infinite' : (streak >= 3 ? 'neonPulse 2s infinite' : 'none'),
        boxShadow: '0 20px 50px rgba(0,0,0,0.6)', width: '100%', maxWidth: '480px', transition: 'all 0.25s ease'
      }}>
        
        {/* CRT FILTER GLASS EFFECTS */}
        <div className="crt-scanlines" />
        <div className="crt-scanline-beam" />
        
        {/* SCREEN STAGE ONE: PROMPT USER INITIALS / NAME */}
        {!isGameStarted ? (
          <div style={{ textAlign: 'center', padding: '15px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className="arcade-intro-logo" style={{ fontSize: '64px', marginBottom: '15px', filter: 'drop-shadow(0 0 10px #38bdf8)' }}>🕹️</div>
            <h1 className="arcade-neon-title" style={{ color: '#38bdf8', letterSpacing: '3px', marginBottom: '5px', marginTop: '0px', fontSize: '32px', textShadow: '0 0 10px #38bdf8' }}>ARCADE INGRESS</h1>
            <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '35px', letterSpacing: '1px' }}>SYNCING LOGICAL PILOT CONTROLS...</p>
            
            <form onSubmit={startQuiz} style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', position: 'relative', zIndex: 12 }}>
              <input 
                type="text" 
                maxLength="12"
                value={playerName} 
                onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
                required 
                placeholder="ENTER PILOT ID..." 
                style={{ padding: '18px', borderRadius: '12px', border: '2px solid #38bdf8', backgroundColor: '#090d16', color: '#fff', textAlign: 'center', fontSize: '20px', fontWeight: 'bold', letterSpacing: '4px', width: '100%', boxSizing: 'border-box', boxShadow: '0 0 15px rgba(56, 189, 248, 0.25)', outline: 'none' }}
              />
              <button type="submit" className="pulse-button" style={{ backgroundColor: '#ec4899', color: '#fff', border: 'none', padding: '18px', borderRadius: '12px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer', width: '100%', textTransform: 'uppercase', letterSpacing: '2px', boxShadow: '0 0 15px rgba(236, 72, 153, 0.5)' }}>
                🎰 START ENGINE
              </button>
            </form>
          </div>
        ) : questions.length === 0 ? (
          /* EMPTY STATE HANDLER */
          <div style={{ textAlign: 'center', padding: '20px 10px' }}>
            <h3 style={{ color: '#fbbf24', marginBottom: '15px' }}>⚠️ NO QUESTION DATA FOUND</h3>
            <p style={{ color: '#9ca3af', fontSize: '14px', lineHeight: '1.6', marginBottom: '25px' }}>
              Your local cluster grid database is connected, but has no questions configured yet!
            </p>
            <div style={{ backgroundColor: '#1f2937', padding: '15px', borderRadius: '12px', border: '1px dashed #374151', textAlign: 'left', marginBottom: '25px' }}>
              <span style={{ color: '#10b981', fontWeight: 'bold' }}>💡 Next Step:</span> Use the <strong style={{ color: '#fff' }}>Database Control</strong> form right below this box to seed your first quiz entry!
            </div>
            <button onClick={() => setIsGameStarted(false)} style={{ width: '100%', backgroundColor: '#374151', color: '#fff', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>
              ↩️ Return to Login
            </button>
          </div>
        ) : !quizCompleted ? (
          /* SCREEN STAGE TWO: THE ACTIVE BATTLE MATRIX */
          <div key={currentQuestionIndex} className="question-slide-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', padding: '10px 15px', borderRadius: '10px', fontSize: '12px', position: 'relative' }} className={triggerScoreFlash ? 'score-flash-node' : ''}>
              <span>👤 PILOT: <strong style={{ color: '#a855f7' }}>{playerName}</strong></span>
              
              <span style={{ position: 'relative' }}>
                🎯 SCORE: <strong style={{ color: '#38bdf8' }}>{points}</strong>
                {triggerScoreFlash && <span className="floating-score-tag" style={{ top: '-18px', right: '10px' }}>+SCORE!</span>}
              </span>
              
              <span>WAVE: {currentQuestionIndex + 1}/{questions.length}</span>
            </div>

            {isBossRound && !selectedAnswer && (
              <div style={{ backgroundColor: 'rgba(236, 72, 153, 0.15)', border: '1px solid #ec4899', color: '#ec4899', padding: '8px', borderRadius: '8px', textAlign: 'center', fontWeight: 'bold', fontSize: '12px', marginBottom: '15px' }}>
                👑 BOUNTY TARGET UNLOCKED: RESOLVE CORRECTLY FOR +1,000 PTS JACKPOT!
              </div>
            )}

            {/* COUNTDOWN COMPONENT MATRIX WITH TENSION ENGINE */}
            <div style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '100%', height: '14px', backgroundColor: '#111827', borderRadius: '10px', border: '1px solid #1f2937', padding: '2px', boxSizing: 'border-box' }}>
                <div style={{ 
                  width: `${(timeLeft / (isBossRound ? 8 : 20)) * 100}%`, height: '100%', 
                  backgroundColor: isBossRound ? '#ec4899' : timeLeft <= 4 ? '#ef4444' : '#38bdf8',
                  borderRadius: '10px',
                  transition: 'width 1s linear',
                  boxShadow: isBossRound ? '0 0 10px #ec4899' : timeLeft <= 4 ? '0 0 10px #ef4444' : '0 0 10px #38bdf8'
                }} />
              </div>
              
              <span 
                className={(timeLeft <= 4 && timerActive && !selectedAnswer) ? "aggressive-timer-shake" : ""}
                style={{ 
                  fontWeight: 'bold', fontSize: '18px', minWidth: '24px', textAlign: 'center', display: 'inline-block',
                  color: isBossRound ? '#ec4899' : timeLeft <= 4 ? '#ef4444' : '#38bdf8',
                  border: (timeLeft <= 4 && timerActive && !selectedAnswer) ? '1px solid #ef4444' : 'none',
                  padding: (timeLeft <= 4 && timerActive && !selectedAnswer) ? '2px 6px' : '0',
                  borderRadius: '4px', backgroundColor: (timeLeft <= 4 && timerActive && !selectedAnswer) ? '#1f1214' : 'transparent',
                  transition: 'all 0.1s ease'
                }}
              >
                {timeLeft}
              </span>
            </div>

            <h3 style={{ marginBottom: '25px', fontSize: '18px', color: '#f1f5f9' }}>{questions[currentQuestionIndex]?.questionText}</h3>

            {/* DYNAMIC CARD LAYOUT VIEW WITH ARCADE LOCK-IN STATES */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {questions[currentQuestionIndex]?.options.map((option, index) => {
                let cardClass = "arcade-option-card";
                let overridenStyles = {};

                // 1. Check if user selected this option but the system is still "computing" (locking-in)
                if (selectedAnswer === option && isLockingIn) {
                  cardClass += " card-locked-in";
                }
                
                // 2. Faint away unselected elements immediately once any choice is locked in
                if (selectedAnswer && selectedAnswer !== option) {
                  overridenStyles.opacity = 0.18;
                  overridenStyles.transform = 'scale(0.97)';
                }

                // 3. True Answer reveal styles (Triggers after the calculation flash sequence complete)
                if (revealedResult) {
                  if (option === questions[currentQuestionIndex].correctAnswer) {
                    overridenStyles = { backgroundColor: '#059669', border: '2px solid #10b981', color: '#fff', fontWeight: 'bold', boxShadow: '0 0 15px rgba(16,185,129,0.4)' };
                  } else if (option === selectedAnswer) {
                    overridenStyles = { backgroundColor: '#dc2626', border: '2px solid #ef4444', color: '#fff', boxShadow: '0 0 15px rgba(239,68,68,0.4)' };
                  }
                }

                return (
                  <button 
                    key={index} 
                    onClick={(e) => handleAnswerClick(option, e)} 
                    disabled={!!selectedAnswer} 
                    className={cardClass}
                    style={overridenStyles}
                  >
                    <span style={{ fontFamily: '"Courier New", Courier, monospace', marginRight: '10px', color: '#38bdf8', fontWeight: 'bold' }}>
                      [{String.fromCharCode(65 + index)}]
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>

            {feedbackMessage && <div style={{ marginTop: '20px', textAlign: 'center', fontWeight: 'bold', color: feedbackMessage.includes('❌') || feedbackMessage.includes('⏰') ? '#ef4444' : '#10b981' }}>{feedbackMessage}</div>}

            <div style={{ marginTop: '25px' }}>
              {revealedResult && (
                <button onClick={handleNextClick} className="pulse-button" style={{ width: '100%', backgroundColor: '#38bdf8', color: '#090d16', padding: '15px', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
                  {currentQuestionIndex + 1 === questions.length ? '💥 ENGAGE EVALUATION' : 'CONTINUE WAVE ➡️'}
                </button>
              )}
            </div>
          </div>
        ) : (
          /* SCREEN STAGE THREE: EVALUATION + ARCADE SUMMARY */
          <div style={{ textAlign: 'center' }}>
            <p style={{ textTransform: 'uppercase', fontSize: '11px', color: '#6b7280', fontWeight: 'bold' }}>🧬 SPECIES SUMMARY REPORT</p>
            
            <h2 style={{ color: getAnimalBrainRank().color, fontSize: '28px', animation: getAnimalBrainRank().animation, marginTop: '15px', marginBottom: '5px' }}>
              {getAnimalBrainRank().emoji} {getAnimalBrainRank().title}
            </h2>

            <div style={{ 
              backgroundColor: 'rgba(255,255,255,0.03)', borderLeft: `3px solid ${getAnimalBrainRank().color}`,
              padding: '12px 16px', borderRadius: '0 12px 12px 0', fontSize: '13.5px', color: '#d1d5db', 
              textAlign: 'left', lineHeight: '1.5', fontStyle: 'italic', margin: '15px auto 20px auto', maxWidth: '92%'
            }}>
              "{getAnimalBrainRank().desc}"
            </div>
            
            <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '20px' }}>Pilot Identification: <strong>{playerName}</strong></p>

            <div style={{ backgroundColor: '#1f2937', padding: '15px', borderRadius: '15px', textAlign: 'left', marginBottom: '25px', border: '1px solid #374151' }}>
              <h4 style={{ color: '#fbbf24', textAlign: 'center', marginTop: 0, marginBottom: '12px', letterSpacing: '1px' }}>🏆 GLOBAL HIGH SCORE MATRIX</h4>
              {leaderboard.length === 0 ? (
                <p style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>Syncing leaderboard rankings...</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {leaderboard.map((player, idx) => (
                    <div key={player._id || idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px dashed #374151', paddingBottom: '4px', color: player.name === playerName ? '#38bdf8' : '#e2e8f0', fontWeight: player.name === playerName ? 'bold' : 'normal' }}>
                      <span>{idx + 1}. {player.name} ({player.animal || '?'})</span>
                      <span>{player.score} pts</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button onClick={restartQuiz} className="pulse-button" style={{ width: '100%', backgroundColor: '#38bdf8', color: '#090d16', border: 'none', padding: '14px 30px', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
              ⚡ DISMISS & REBOOT
            </button>
          </div>
        )}
      </div>

      {/* DATABASE SEED INJECTION MODULE */}
      <div style={{ backgroundColor: '#111827', padding: '30px', borderRadius: '20px', border: '1px solid #1f2937', width: '100%', maxWidth: '420px', zIndex: 5 }}>
        <h2 style={{ color: '#10b981', marginBottom: '5px', textAlign: 'center' }}>⚡ DATABASE CONTROL</h2>
        {formMessage && <div style={{ color: '#10b981', textAlign: 'center', fontSize: '14px', fontWeight: 'bold', margin: '10px 0' }}>{formMessage}</div>}
        <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '20px' }}>
          <input type="text" name="questionText" value={formData.questionText} onChange={handleInputChange} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#fff', width: '100%', boxSizing: 'border-box' }} placeholder="Question Prompt..." />
          <input type="text" name="option1" value={formData.option1} onChange={handleInputChange} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#fff', width: '100%', boxSizing: 'border-box' }} placeholder="Option Alpha" />
          <input type="text" name="option2" value={formData.option2} onChange={handleInputChange} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#fff', width: '100%', boxSizing: 'border-box' }} placeholder="Option Beta" />
          <input type="text" name="option3" value={formData.option3} onChange={handleInputChange} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#fff', width: '100%', boxSizing: 'border-box' }} placeholder="Option Gamma" />
          <input type="text" name="option4" value={formData.option4} onChange={handleInputChange} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#fff', width: '100%', boxSizing: 'border-box' }} placeholder="Option Delta" />
          <input type="text" name="correctAnswer" value={formData.correctAnswer} onChange={handleInputChange} required style={{ padding: '12px', borderRadius: '8px', border: '2px solid #10b981', backgroundColor: '#1f2937', color: '#fff', width: '100%', boxSizing: 'border-box' }} placeholder="Provide Correct Target Answer String..." />
          <button type="submit" style={{ backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '14px', borderRadius: '10px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', width: '100%' }}>➕ COMMIT TO CLUSTER</button>
        </form>
      </div>

    </div>
  );
}

export default App;