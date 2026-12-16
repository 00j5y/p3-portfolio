import type { ComponentPropsWithRef } from 'react';
import { tabs, type Tab } from '../lib/content';

// Positions and lettering use a single 1280 × 720 artboard. Keep the actual
// focusable hit areas still when the selected lettering grows inside them.
const layout = {
  profile:    { x: 612, y: 264, width: 194, size: 71, angle: -26, color: '#77fefc' },
  experience: { x: 640, y: 342, width: 310, size: 61, angle: -17, color: '#40d8fb' },
  projects:   { x: 628, y: 411, width: 230, size: 67, angle: -9,  color: '#77fefc' },
  passions:   { x: 667, y: 479, width: 356, size: 54, angle: 5,   color: '#65e6fc' },
} satisfies Record<Tab, object>;

type Props = ComponentPropsWithRef<'button'> & { tab: Tab; current: boolean };

export default function MenuOption({ tab, current, ...props }: Props) {
  const { x, y, width, size, angle, color } = layout[tab];
  const label = tabs[tab];
  const clip = `slice-${tab}`;
  const wedge = `${-width / 2 - 30},-1 ${width / 2 + 58},-22 ${width / 2 + 3},${size * .57}`;
  const ink = (
    <text
      x="0" y={size * .35} textAnchor="middle" fontSize={size}
      textLength={width} lengthAdjust="spacingAndGlyphs" transform="skewX(-17)"
    >
      {label}
    </text>
  );

  return (
    <button
      {...props} type="button" aria-label={label} data-caption={label}
      data-current={current ? '' : undefined}
      style={{
        left: `${x / 1280 * 100}%`, top: `${y / 720 * 100}%`,
        width: `${width / 1280 * 100}%`, color,
        transform: `translate(-50%, -50%) rotate(${angle}deg)`,
      }}
    >
      <svg viewBox={`${-width / 2} -34 ${width} 68`} aria-hidden="true">
        <defs>
          <clipPath id={clip}><polygon points={wedge} /></clipPath>
        </defs>
        <g className="menu-slice">
          <polygon fill="#ff7cc3" points={`${-width / 2 - 42},1 ${width / 2 + 66},-22 ${width / 2 + 3},${size * .68}`} />
          <polygon fill="#fff" points={wedge} />
        </g>
        <g className="menu-ink">{ink}</g>
        <g className="menu-slice" clipPath={`url(#${clip})`} color="#f32b0a">{ink}</g>
      </svg>
    </button>
  );
}
