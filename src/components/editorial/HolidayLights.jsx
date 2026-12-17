import PropTypes from 'prop-types';
import { useId } from 'react';
import { holidayStrands } from './holidayLightPaths';

export default function HolidayLights({ object, front }) {
  const glowId = useId().replace(/:/g, '');
  return (
    <g className="holiday-lights" aria-hidden="true">
      {holidayStrands[object].map(({ points, bulbs, transform }, index) => (
        <g key={index} transform={transform}>
          {points.slice(1).map((point, i) => {
            const previous = points[i];
            if ((point[2] + previous[2]) / 2 >= 0 !== front) return null;
            return (
              <path
                key={i}
                d={`M${previous[0]} ${previous[1]}L${point[0]} ${point[1]}`}
                stroke="#111111"
                strokeWidth="0.032"
                strokeLinecap="round"
              />
            );
          })}
          {front &&
            bulbs.map(({ position: [x, y], normal, color }, i) => {
              const id = `${glowId}-${index}-${i}`;
              const angle = (Math.atan2(normal[1], normal[0]) * 180) / Math.PI - 90;
              return (
                <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
                  <defs>
                    <radialGradient id={id}>
                      <stop stopColor={color} stopOpacity="0.8" />
                      <stop offset="0.35" stopColor={color} stopOpacity="0.3" />
                      <stop offset="1" stopColor={color} stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <circle cy="0.12" r="0.34" fill={`url(#${id})`} />
                  <rect x="-0.038" y="0" width="0.076" height="0.075" rx="0.012" fill="#111111" />
                  <ellipse
                    cy="0.12"
                    rx="0.063"
                    ry="0.088"
                    fill={color}
                    stroke="#fff4d4"
                    strokeWidth="0.015"
                  />
                  <ellipse cy="0.13" rx="0.029" ry="0.054" fill="#fffbe6" />
                </g>
              );
            })}
        </g>
      ))}
    </g>
  );
}

HolidayLights.propTypes = {
  object: PropTypes.oneOf([0, 1]).isRequired,
  front: PropTypes.bool.isRequired,
};
