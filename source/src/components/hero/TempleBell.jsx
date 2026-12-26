import { useEffect, useId, useRef } from 'react';
import { subscribeBell } from './bellClock';

/**
 * Sacred golden hanging temple bell crafted in crisp scalable vector architecture:
 *  - Layer 3 (Stationary): Forged brass mounting pin & upper jump ring anchored into the arch molding.
 *  - Layer 4a (Primary Pendulum): Interlocking alternating chain links, lower ring, embossed crown,
 *    engraved antique-bronze & champagne-gold dome, flared lower rim, and live specular sheen.
 *  - Layer 4b (Secondary Clapper Pendulum): Inner brass striker & glowing ruby-crimson pearl pendant
 *    pivoted behind the hollow bell cavity rim with independent physical lag.
 *  - Zero React re-renders per frame; direct GPU transforms driven by the shared single-rAF clock.
 */
export default function TempleBell({ side = 'left', desktop = false, animate = true }) {
  const uid = useId().replace(/:/g, '');
  const unitRef = useRef(null);
  const clapperRef = useRef(null);
  const sheenRef = useRef(null);
  const shadowRef = useRef(null);

  const vw = 84;
  const vh = desktop ? 234 : 194;
  const pivotX = 42;
  const pivotY = 11;
  const linkCount = desktop ? 9 : 6;
  const linkStep = 12;
  const firstLinkY = 13;
  const crownTopY = firstLinkY + linkCount * linkStep + 5;
  const domeTopY = crownTopY + 14;
  const rimY = domeTopY + 56;
  const clapPivotY = domeTopY + 34;

  useEffect(() => {
    const unit = unitRef.current;
    const clap = clapperRef.current;
    const sheen = sheenRef.current;
    const shadow = shadowRef.current;

    const reset = () => {
      if (unit) unit.style.transform = 'rotate(0deg)';
      if (clap) clap.style.transform = 'rotate(0deg)';
      if (sheen) {
        sheen.style.transform = 'translate3d(0px, 0, 0)';
        sheen.style.opacity = '0.22';
      }
      if (shadow) {
        shadow.style.transform = 'translate3d(0px, 0px, 0)';
        shadow.style.opacity = '0.16';
      }
    };

    if (!animate) {
      reset();
      return undefined;
    }

    return subscribeBell(side, (theta, clapRel) => {
      if (unit) unit.style.transform = `rotate(${theta.toFixed(3)}deg)`;
      if (clap) clap.style.transform = `rotate(${clapRel.toFixed(3)}deg)`;
      if (sheen) {
        sheen.style.transform = `translate3d(${(theta * 1.4).toFixed(2)}px, 0, 0)`;
        sheen.style.opacity = (0.20 + 0.22 * Math.min(1, Math.abs(theta) / 6.5)).toFixed(3);
      }
      if (shadow) {
        shadow.style.transform = `translate3d(${(-theta * 0.52).toFixed(2)}px, ${(1 + Math.abs(theta) * 0.12).toFixed(2)}px, 0)`;
        shadow.style.opacity = (0.14 + 0.08 * Math.min(1, Math.abs(theta) / 7)).toFixed(3);
      }
    });
  }, [animate, side]);

  const gMetal = `tb-metal-${uid}`;
  const gRim = `tb-rim-${uid}`;
  const gRing = `tb-ring-${uid}`;
  const gRuby = `tb-ruby-${uid}`;
  const gSheen = `tb-sheen-${uid}`;
  const gCav = `tb-cav-${uid}`;
  const clipId = `tb-clip-${uid}`;
  const fDrop = `tb-drop-${uid}`;

  // Smooth traditional temple ghanta dome silhouette + bottom heavy flared lip
  const domePath = `
    M ${pivotX - 11} ${domeTopY + 12}
    C ${pivotX - 11} ${domeTopY + 2}, ${pivotX - 5} ${domeTopY}, ${pivotX} ${domeTopY}
    C ${pivotX + 5} ${domeTopY}, ${pivotX + 11} ${domeTopY + 2}, ${pivotX + 11} ${domeTopY + 12}
    C ${pivotX + 12} ${domeTopY + 27}, ${pivotX + 18} ${domeTopY + 41}, ${pivotX + 30} ${rimY - 5}
    C ${pivotX + 32} ${rimY - 2}, ${pivotX + 30} ${rimY + 4}, ${pivotX + 24} ${rimY + 5}
    C ${pivotX + 11} ${rimY + 7.5}, ${pivotX - 11} ${rimY + 7.5}, ${pivotX - 24} ${rimY + 5}
    C ${pivotX - 30} ${rimY + 4}, ${pivotX - 32} ${rimY - 2}, ${pivotX - 30} ${rimY - 5}
    C ${pivotX - 18} ${domeTopY + 41}, ${pivotX - 12} ${domeTopY + 27}, ${pivotX - 11} ${domeTopY + 12}
    Z
  `;

  return (
    <div
      className="relative w-full select-none"
      style={{ aspectRatio: `${vw} / ${vh}` }}
    >
      {/* Subtle warm ambient shadow drifting gently behind bell */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-[10%] h-[34%] w-[80%] rounded-full will-change-transform"
        style={{
          top: `${(((rimY - 22) / vh) * 100).toFixed(2)}%`,
          background: 'radial-gradient(ellipse at 50% 48%, rgba(74,30,6,0.28) 0%, rgba(74,30,6,0.09) 56%, transparent 80%)',
          opacity: 0.16,
        }}
      />

      <svg
        viewBox={`0 0 ${vw} ${vh}`}
        className="block h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Rich champagne-gold & warm antique-bronze turned brass lighting */}
          <linearGradient id={gMetal} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6F3B09" />
            <stop offset="16%" stopColor="#B5751C" />
            <stop offset="35%" stopColor="#F5D378" />
            <stop offset="47%" stopColor="#FFF6CE" />
            <stop offset="63%" stopColor="#DF9F37" />
            <stop offset="84%" stopColor="#A66714" />
            <stop offset="100%" stopColor="#5D2E05" />
          </linearGradient>

          <linearGradient id={gRim} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#592C06" />
            <stop offset="22%" stopColor="#CC8C2B" />
            <stop offset="46%" stopColor="#FFF3C1" />
            <stop offset="70%" stopColor="#D69530" />
            <stop offset="100%" stopColor="#4F2404" />
          </linearGradient>

          <linearGradient id={gRing} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF2BF" />
            <stop offset="48%" stopColor="#DF9D32" />
            <stop offset="100%" stopColor="#723E0A" />
          </linearGradient>

          <radialGradient id={gCav} cx="50%" cy="38%" r="55%">
            <stop offset="0%" stopColor="#1B0902" />
            <stop offset="70%" stopColor="#3B1805" />
            <stop offset="100%" stopColor="#753C0C" />
          </radialGradient>

          <radialGradient id={gRuby} cx="36%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FF968C" />
            <stop offset="28%" stopColor="#CB1A30" />
            <stop offset="75%" stopColor="#780717" />
            <stop offset="100%" stopColor="#3E0109" />
          </radialGradient>

          <linearGradient id={gSheen} x1="0" y1="0" x2="1" y2="0.25">
            <stop offset="0%" stopColor="rgba(255,250,224,0)" />
            <stop offset="45%" stopColor="rgba(255,248,210,0.45)" />
            <stop offset="55%" stopColor="rgba(255,252,232,0.58)" />
            <stop offset="100%" stopColor="rgba(255,245,198,0)" />
          </linearGradient>

          <clipPath id={clipId}>
            <path d={domePath} />
          </clipPath>

          <filter id={fDrop} x="-20%" y="-10%" width="140%" height="125%">
            <feDropShadow dx="0" dy="1.8" stdDeviation="1.4" floodColor="#4E2105" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* LAYER 3 · STATIONARY MOUNTING STUD & UPPER ARCH ATTACHMENT RING (never rotates) */}
        <g data-bell-anchor={side}>
          {/* Sculpted upper arch mounting flange fusing cleanly onto arch underside */}
          <rect x={pivotX - 4.2} y="0" width="8.4" height="5.4" rx="2.1" fill={`url(#${gMetal})`} stroke="#703C09" strokeWidth="0.6" />
          <ellipse cx={pivotX} cy="5.5" rx="6.2" ry="2.2" fill={`url(#${gRim})`} stroke="#6E3B08" strokeWidth="0.55" />
          {/* Fixed circular brass jump ring */}
          <circle cx={pivotX} cy={pivotY} r="4.9" fill="none" stroke="#5E3007" strokeWidth="2.8" />
          <circle cx={pivotX} cy={pivotY} r="4.9" fill="none" stroke={`url(#${gRing})`} strokeWidth="1.9" />
        </g>

        {/* LAYER 4a · SUSPENDED PENDULUM (forged chain + lower connecting ring + crown + bell body) */}
        <g
          ref={unitRef}
          data-bell-unit={side}
          style={{ transformOrigin: `${pivotX}px ${pivotY}px` }}
          filter={`url(#${fDrop})`}
        >
          {/* Forged alternating interlocking chain links (top oval loop clears stationary upper ring cleanly) */}
          {Array.from({ length: linkCount }).map((_, i) => {
            const y0 = firstLinkY + i * linkStep;
            return (
              <g key={i}>
                {/* Hollow open oval brass chain link */}
                <rect
                  x={pivotX - 3.6}
                  y={y0}
                  width="7.2"
                  height="11.2"
                  rx="3.6"
                  fill="none"
                  stroke="#5E3007"
                  strokeWidth="2.55"
                />
                <rect
                  x={pivotX - 3.6}
                  y={y0}
                  width="7.2"
                  height="11.2"
                  rx="3.6"
                  fill="none"
                  stroke={`url(#${gRing})`}
                  strokeWidth="1.7"
                />
                {/* Edge-on interlocking vertical pin link bridging smoothly into next link / lower ring */}
                <rect
                  x={pivotX - 1.35}
                  y={y0 + 7.2}
                  width="2.7"
                  height="7.6"
                  rx="1.35"
                  fill={`url(#${gMetal})`}
                  stroke="#5D2E05"
                  strokeWidth="0.45"
                />
              </g>
            );
          })}

          {/* Lower connecting jump ring linking bottom chain to bell finial */}
          <circle
            cx={pivotX}
            cy={crownTopY + 1.5}
            r="4.4"
            fill="none"
            stroke="#5D2E05"
            strokeWidth="2.5"
          />
          <circle
            cx={pivotX}
            cy={crownTopY + 1.5}
            r="4.4"
            fill="none"
            stroke={`url(#${gRing})`}
            strokeWidth="1.65"
          />

          {/* Sculpted crown eye + stepped antique brass collar finials */}
          <circle cx={pivotX} cy={crownTopY + 6.5} r="3.4" fill={`url(#${gMetal})`} stroke="#6A3808" strokeWidth="0.6" />
          <ellipse cx={pivotX} cy={crownTopY + 10.6} rx="7.6" ry="3.2" fill={`url(#${gMetal})`} stroke="#683608" strokeWidth="0.6" />
          <rect x={pivotX - 6} y={crownTopY + 12.2} width="12" height="3.2" rx="1.5" fill={`url(#${gRim})`} stroke="#683608" strokeWidth="0.55" />

          {/* Hollow interior bell dome backing (depth behind inner clapper) */}
          <ellipse cx={pivotX} cy={rimY + 2.2} rx="25.5" ry="5.6" fill={`url(#${gCav})`} />

          {/* LAYER 4b · INNER CLAPPER & RUBY PENDANT (tucked strictly inside dome behind front lip) */}
          <g
            ref={clapperRef}
            data-bell-clapper={side}
            style={{ transformOrigin: `${pivotX}px ${clapPivotY}px` }}
          >
            {/* Concealed brass striker rod extending from dome cavity */}
            <rect
              x={pivotX - 1.5}
              y={clapPivotY}
              width="3"
              height={rimY - clapPivotY + 8.5}
              rx="1.2"
              fill={`url(#${gMetal})`}
              stroke="#5A2C06"
              strokeWidth="0.45"
            />
            {/* Forged brass striker sphere inside lower rim */}
            <circle cx={pivotX} cy={rimY + 4.8} r="3.8" fill={`url(#${gRing})`} stroke="#623007" strokeWidth="0.55" />
            {/* Gold cap + ruby crimson pearl pendant + finial bead */}
            <ellipse cx={pivotX} cy={rimY + 9.2} rx="3.1" ry="1.4" fill={`url(#${gMetal})`} stroke="#5D2E05" strokeWidth="0.4" />
            <circle cx={pivotX} cy={rimY + 14.5} r="4.9" fill={`url(#${gRuby})`} stroke="#4B020C" strokeWidth="0.55" />
            <circle cx={pivotX - 1.6} cy={rimY + 12.7} r="1.25" fill="rgba(255,244,240,0.82)" />
            <circle cx={pivotX} cy={rimY + 20.6} r="1.8" fill={`url(#${gMetal})`} stroke="#5A2C06" strokeWidth="0.4" />
          </g>

          {/* Engraved bronze-gold outer bell body & heavy flared lower rim (occludes clapper top rod cleanly) */}
          <path d={domePath} fill={`url(#${gMetal})`} stroke="#683508" strokeWidth="0.7" />

          {/* Subtle engraved lotus flute ribs along upper dome */}
          {[-14, -7, 0, 7, 14].map((dx, i) => (
            <path
              key={i}
              d={`M ${pivotX + dx * 0.48} ${domeTopY + 13} Q ${pivotX + dx * 0.85} ${domeTopY + 29} ${pivotX + dx * 1.15} ${domeTopY + 42}`}
              fill="none"
              stroke="rgba(104,50,10,0.34)"
              strokeWidth="0.95"
              strokeLinecap="round"
            />
          ))}

          {/* Raised ornamental embossed concentric temple waist bands */}
          <path
            d={`M ${pivotX - 11.4} ${domeTopY + 14} Q ${pivotX} ${domeTopY + 17.5} ${pivotX + 11.4} ${domeTopY + 14}`}
            fill="none"
            stroke="#FFF2BF"
            strokeWidth="1.25"
            opacity="0.75"
          />
          <path
            d={`M ${pivotX - 11.8} ${domeTopY + 15.8} Q ${pivotX} ${domeTopY + 19.3} ${pivotX + 11.8} ${domeTopY + 15.8}`}
            fill="none"
            stroke="#6C3908"
            strokeWidth="1.1"
            opacity="0.6"
          />
          <path
            d={`M ${pivotX - 24} ${rimY - 12} Q ${pivotX} ${rimY - 6.5} ${pivotX + 24} ${rimY - 12}`}
            fill="none"
            stroke="#FFF2BF"
            strokeWidth="1.35"
            opacity="0.68"
          />
          <path
            d={`M ${pivotX - 24.8} ${rimY - 10.2} Q ${pivotX} ${rimY - 4.7} ${pivotX + 24.8} ${rimY - 10.2}`}
            fill="none"
            stroke="#6C3908"
            strokeWidth="1.2"
            opacity="0.65"
          />

          {/* Heavy front flared brass lower rim highlight */}
          <path
            d={`M ${pivotX - 29.5} ${rimY - 2.5} Q ${pivotX} ${rimY + 5.6} ${pivotX + 29.5} ${rimY - 2.5}
                C ${pivotX + 28.5} ${rimY + 3.2}, ${pivotX + 16} ${rimY + 6.4}, ${pivotX} ${rimY + 6.4}
                C ${pivotX - 16} ${rimY + 6.4}, ${pivotX - 28.5} ${rimY + 3.2}, ${pivotX - 29.5} ${rimY - 2.5} Z`}
            fill={`url(#${gRim})`}
            stroke="#643207"
            strokeWidth="0.6"
          />

          {/* Restrained live specular highlight clipped strictly inside bell dome silhouette */}
          <g clipPath={`url(#${clipId})`} pointerEvents="none">
            <rect
              ref={sheenRef}
              x={pivotX - 14}
              y={domeTopY}
              width="28"
              height={rimY - domeTopY + 10}
              fill={`url(#${gSheen})`}
              style={{ opacity: 0.22 }}
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
