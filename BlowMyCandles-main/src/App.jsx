import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import Cake3D from './components/Cake3D';
import PixelGirl from './components/PixelGirl';
import SignatureLoader from './components/SignatureLoader';
import { useMicBlow } from './hooks/useMicBlow';

function firePastelConfetti() {
  const colors = ['#ffd8e6', '#ebe2ff', '#d7f5e6', '#ffe9c7', '#ff7fa8'];

  confetti({
    particleCount: 75,
    spread: 72,
    origin: { x: 0.3, y: 0.52 },
    colors,
  });

  setTimeout(() => {
    confetti({
      particleCount: 45,
      spread: 85,
      origin: { x: 0.3, y: 0.42 },
      colors,
    });
  }, 160);
}

function fireContinuousGlitter() {
  const colors = ['#ffd8e6', '#ebe2ff', '#d7f5e6', '#ffe9c7', '#ff7fa8', '#ffffff'];
  const x = 0.06 + Math.random() * 0.88;

  confetti({
    particleCount: 7,
    angle: 90,
    spread: 55,
    startVelocity: 7,
    gravity: 0.62,
    drift: (Math.random() - 0.5) * 1.4,
    ticks: 520,
    decay: 0.985,
    scalar: 0.72 + Math.random() * 0.42,
    origin: { x, y: -0.08 },
    colors,
  });
}

export default function App() {
  const [candlesLit, setCandlesLit] = useState(true);
  const [sliceOut, setSliceOut] = useState(false);
  const [showSlicePopup, setShowSlicePopup] = useState(false);
  const popupTimerRef = useRef(null);
  const blowAudioRef = useRef(null);
  const glitterTimerRef = useRef(null);

  const stopContinuousGlitter = useCallback(() => {
    if (glitterTimerRef.current) {
      clearInterval(glitterTimerRef.current);
      glitterTimerRef.current = null;
    }
  }, []);

  const startContinuousGlitter = useCallback(() => {
    stopContinuousGlitter();
    fireContinuousGlitter();
    glitterTimerRef.current = setInterval(fireContinuousGlitter, 120);
  }, [stopContinuousGlitter]);

  const blowOutCandles = useCallback(() => {
    setCandlesLit((lit) => {
      if (!lit) return false;
      firePastelConfetti();
      startContinuousGlitter();
      if (!blowAudioRef.current) {
        blowAudioRef.current = new Audio('./music/happy-birthday.wav');
      }
      blowAudioRef.current.currentTime = 0;
      blowAudioRef.current.play().catch(() => {});
      return false;
    });
  }, [startContinuousGlitter]);

  const { isListening, micLevel, error, startListening, stopListening } = useMicBlow({
    onBlow: blowOutCandles,
  });

  const handleCakeClick = () => {
    if (candlesLit || sliceOut) return;
    setSliceOut(true);
    clearTimeout(popupTimerRef.current);
    popupTimerRef.current = setTimeout(() => {
      setShowSlicePopup(true);
    }, 1500);
  };

  const handleRelight = () => {
    clearTimeout(popupTimerRef.current);
    stopContinuousGlitter();
    if (blowAudioRef.current) {
      blowAudioRef.current.pause();
      blowAudioRef.current.currentTime = 0;
    }
    setCandlesLit(true);
    setSliceOut(false);
    setShowSlicePopup(false);
  };

  useEffect(() => {
    return () => {
      clearTimeout(popupTimerRef.current);
      stopContinuousGlitter();
      if (blowAudioRef.current) {
        blowAudioRef.current.pause();
      }
    };
  }, [stopContinuousGlitter]);

  return (
    <div className="pixel-shell">
      <SignatureLoader />
      <main className="split-grid">
        {/* Left Side: Open Pastel Cake Area (100dvh hero on phone) */}
        <section className="cake-zone" aria-label="Birthday Cake">
          <h1 className="mobile-title">Blow My Candles</h1>
          <Cake3D
            candlesLit={candlesLit}
            sliceOut={sliceOut}
            onBlow={blowOutCandles}
            onCakeClick={handleCakeClick}
          />

          <div className="cake-actions-bar">
            {candlesLit ? (
              <div className="btn-row">
                <button
                  type="button"
                  className="px-btn pink"
                  onClick={isListening ? stopListening : startListening}
                >
                  {isListening ? 'Stop mic' : 'Blow with mic'}
                </button>
              </div>
            ) : (
              <div className="btn-row">
                {!sliceOut && (
                  <button type="button" className="px-btn mint" onClick={handleCakeClick}>
                    Cut a slice
                  </button>
                )}
                <button type="button" className="px-btn lavender" onClick={handleRelight}>
                  Relight candles
                </button>
              </div>
            )}

            {isListening && candlesLit && (
              <div className="mic-bar-box" aria-live="polite">
                <span>Mic:</span>
                <div className="mic-track">
                  <div className="mic-fill" style={{ width: `${micLevel}%` }} />
                </div>
                <span>{micLevel}%</span>
              </div>
            )}

            {error && <p className="cake-status-msg">{error}</p>}
          </div>

        </section>
      </main>

      <PixelGirl
        candlesLit={candlesLit}
        sliceOut={sliceOut}
        showSliceMessage={showSlicePopup}
      />
    </div>
  );
}
