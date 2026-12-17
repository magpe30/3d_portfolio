import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useDecember } from '../../utils/useDecember';
import HolidayLights from './HolidayLights';

export default function HeroObjects({ animate, onLoadProgress }) {
  const hostRef = useRef(null);
  const [ready, setReady] = useState(false);
  const festive = useDecember();
  useEffect(() => {
    if (!animate) {
      onLoadProgress(1);
      return undefined;
    }
    let cancelled = false,
      dispose,
      firstFrame,
      secondFrame,
      reportedReady = false;
    const fallback = () => {
      if (cancelled) return;
      setReady(false);
      onLoadProgress(1);
    };
    import('./heroObjectScene')
      .then(({ createHeroObjectScene }) => {
        if (cancelled) return;
        onLoadProgress(0.55);
        dispose = createHeroObjectScene(
          hostRef.current,
          () => {
            if (cancelled) return;
            setReady(true);
            if (reportedReady) return;
            reportedReady = true;
            // Let React expose the rendered canvas and the browser paint it before revealing.
            firstFrame = requestAnimationFrame(() => {
              secondFrame = requestAnimationFrame(() => {
                if (!cancelled) onLoadProgress(1);
              });
            });
          },
          fallback,
          festive,
        );
      })
      .catch(fallback);
    return () => {
      cancelled = true;
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      dispose?.();
      setReady(false);
    };
  }, [animate, onLoadProgress, festive]);
  return (
    <div
      ref={hostRef}
      className="hero-objects"
      data-renderer={ready && animate ? 'webgl' : 'static'}
      data-season={festive ? 'december' : 'regular'}
      aria-hidden="true"
    >
      <div className="hero-object-fallback">
        <svg className="hero-object hero-object--opening" viewBox="0 0 120 140">
          {festive && <HolidayLights object={0} front={false} />}
          <defs>
            <linearGradient id="code-glass-blue" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#ffffff" stopOpacity=".85" />
              <stop offset=".35" stopColor="#94b1d2" stopOpacity=".25" />
              <stop offset=".7" stopColor="#e6eef8" stopOpacity=".85" />
              <stop offset="1" stopColor="#8dabc9" stopOpacity=".5" />
            </linearGradient>
          </defs>
          <path
            d="M89 12 108 32 45 70 108 108 89 128 10 70Z"
            fill="url(#code-glass-blue)"
            stroke="#a4b8d0"
            strokeWidth="2"
          />
          <path
            d="M88 19 99 32 34 70 99 108"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            opacity=".8"
          />
          {festive && <HolidayLights object={0} front />}
        </svg>
        <svg className="hero-object hero-object--closing" viewBox="0 0 190 140">
          {festive && <HolidayLights object={1} front={false} />}
          <defs>
            <linearGradient id="code-glass-pink" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#fff" stopOpacity=".8" />
              <stop offset=".4" stopColor="#d8b8d0" stopOpacity=".3" />
              <stop offset=".75" stopColor="#faeaf6" stopOpacity=".85" />
              <stop offset="1" stopColor="#ae8da5" stopOpacity=".5" />
            </linearGradient>
          </defs>
          <path
            d="M15 128 37 128 80 12 58 12ZM106 12 88 32 150 70 88 108 106 128 186 70Z"
            fill="url(#code-glass-pink)"
            stroke="#b9a2b5"
            strokeWidth="2"
          />
          <path
            d="M22 123 64 17M106 19 97 32 163 70 97 108"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            opacity=".8"
          />
          {festive && <HolidayLights object={1} front />}
        </svg>
      </div>
    </div>
  );
}
HeroObjects.propTypes = {
  animate: PropTypes.bool.isRequired,
  onLoadProgress: PropTypes.func.isRequired,
};
