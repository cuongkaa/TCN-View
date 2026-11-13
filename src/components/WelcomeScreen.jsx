import { useCallback, useEffect, useRef, useState } from 'react';
import { LANYARD_ASSETS } from '../data/portfolioData';

function preloadImage(url, signal, timeoutMs = 10000) {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    let timer = null;

    const finish = (err = null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      resolve({ url, error: err });
    };

    const onAbort = () => {
      img.src = '';
      finish(new Error('Aborted'));
    };

    img.onload = async () => {
      try {
        if (img.decode) await img.decode();
      } catch {
        // ignore decode error if naturalWidth is valid
      }
      finish();
    };
    img.onerror = () => finish(new Error(`Failed to load ${url}`));

    if (signal?.aborted) {
      onAbort();
      return;
    }

    signal?.addEventListener('abort', onAbort, { once: true });
    timer = window.setTimeout(() => finish(new Error(`Timeout loading ${url}`)), timeoutMs);
    img.src = url;
  });
}

export default function WelcomeScreen({ onComplete, onExitAnimationStart }) {
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [failures, setFailures] = useState([]);
  const [retryKey, setRetryKey] = useState(0);

  const leaveTimerRef = useRef(null);
  const doneTimerRef = useRef(null);

  const finishIntro = useCallback(() => {
    setIsLeaving(true);
    onExitAnimationStart?.();
    leaveTimerRef.current = window.setTimeout(() => {
      onComplete?.();
    }, 680);
  }, [onComplete, onExitAnimationStart]);

  useEffect(() => {
    const controller = new AbortController();
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const urls = [
      isMobile ? LANYARD_ASSETS.frontMobile : LANYARD_ASSETS.frontDesktop,
      isMobile ? LANYARD_ASSETS.backMobile : LANYARD_ASSETS.backDesktop,
      LANYARD_ASSETS.strap,
    ];

    const startTime = performance.now();
    const minDuration = 900;

    const ticker = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      setProgress((prev) => Math.max(prev, Math.min(Math.floor((elapsed / minDuration) * 95), 95)));
    }, 45);

    const minWait = new Promise((resolve) => {
      const id = window.setTimeout(resolve, minDuration);
      controller.signal.addEventListener('abort', () => {
        window.clearTimeout(id);
        resolve();
      });
    });

    Promise.all([
      Promise.all(urls.map((u) => preloadImage(u, controller.signal))),
      minWait,
    ]).then(([results]) => {
      if (controller.signal.aborted) return;
      window.clearInterval(ticker);
      const failed = results.filter((r) => r.error);
      setFailures(failed);
      setProgress(100);
      doneTimerRef.current = window.setTimeout(() => {
        finishIntro();
      }, 220);
    });

    return () => {
      controller.abort();
      window.clearInterval(ticker);
      window.clearTimeout(leaveTimerRef.current);
      window.clearTimeout(doneTimerRef.current);
    };
  }, [retryKey, finishIntro]);

  return (
    <div className={`welcome-screen-root${isLeaving ? ' is-leaving' : ''}`}>
      <div className="welcome-loader">
        <span
          className="welcome-loader-number"
          role="status"
          aria-live="polite"
          aria-label={`Đang tải tài nguyên portfolio ${progress}%`}
        >
          {progress}
          <span>%</span>
        </span>
        <div className="welcome-progress-track" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <span className="welcome-loader-count">Đang tải tài nguyên...</span>
        {failures.length > 0 && (
          <div className="welcome-loader-error" role="alert">
            <span>Một số tài nguyên tải thất bại.</span>
            <div>
              <button type="button" onClick={() => setRetryKey((k) => k + 1)}>
                Thử lại
              </button>
              <button type="button" onClick={finishIntro}>
                Tiếp tục
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
