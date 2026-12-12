import type { CompetencyItem } from '../data/portfolio';

interface IsometricControlDeckProps {
  activeIndex: number;
  competency: CompetencyItem;
  probeGain: 1 | 2;
  onSelectIndex: (index: number) => void;
  onToggleGain: () => void;
  totalChannels: number;
}

function renderChannelTrace(index: number, gain: 1 | 2) {
  const amp = gain === 2 ? 1.3 : 1;

  switch (index) {
    // 0: Sensors & Actuators (transducer analog sine + ADC sample dots)
    case 0: {
      const pts: string[] = [];
      const dots: { x: number; y: number }[] = [];
      for (let i = 0; i <= 24; i++) {
        const x = 104 + i * 9.5;
        const y = 132 - Math.sin((i / 24) * Math.PI * 3) * (24 * amp);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        if (i % 4 === 0) dots.push({ x, y });
      }
      return (
        <>
          <polyline
            points={pts.join(' ')}
            fill="none"
            stroke="#5EEAD4"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {dots.map((pt, idx) => (
            <circle key={idx} cx={pt.x} cy={pt.y} r="3.6" fill="#E11D48" stroke="#FFFFFF" strokeWidth="1.2" />
          ))}
        </>
      );
    }

    // 1: Signal Processing (spectral FFT bars + low-pass envelope)
    case 1: {
      const heights = [18, 42, 62, 52, 34, 46, 26, 20, 12, 16, 10];
      return (
        <>
          {heights.map((h, idx) => {
            const barH = Math.min(72, h * amp);
            const x = 108 + idx * 20;
            return (
              <rect
                key={idx}
                x={x}
                y={168 - barH}
                width="13"
                height={barH}
                rx="2"
                fill={idx < 4 ? '#5EEAD4' : '#818CF8'}
              />
            );
          })}
          <path
            d="M 104 114 Q 200 116 245 148 T 328 164"
            fill="none"
            stroke="#FDA4AF"
            strokeWidth="2.2"
            strokeDasharray="5 4"
          />
        </>
      );
    }

    // 2: Electronics (digital square pulse + RC exponential curve)
    case 2: {
      const topY = gain === 2 ? 98 : 108;
      const botY = 158;
      return (
        <>
          <path
            d={`M 104 ${botY} H 134 V ${topY} H 188 V ${botY} H 242 V ${topY} H 296 V ${botY} H 328`}
            fill="none"
            stroke="#5EEAD4"
            strokeWidth="2.6"
          />
          <path
            d={`M 134 ${botY} Q 148 ${topY + 4} 188 ${topY} Q 202 ${botY - 4} 242 ${botY} Q 256 ${topY + 4} 296 ${topY}`}
            fill="none"
            stroke="#FDA4AF"
            strokeWidth="2.2"
          />
        </>
      );
    }

    // 3: Image Processing (5x5 convolution edge-detection matrix)
    case 3: {
      const edgeMask = [
        0, 0, 1, 0, 0,
        0, 1, 2, 1, 0,
        1, 2, 2, 2, 1,
        0, 1, 2, 1, 0,
        0, 0, 1, 0, 0,
      ];
      return (
        <g transform="translate(154, 88)">
          {edgeMask.map((val, idx) => {
            const col = idx % 5;
            const row = Math.floor(idx / 5);
            const fill =
              val === 2 ? '#E11D48' : val === 1 ? '#5EEAD4' : gain === 2 ? '#1E3A4A' : '#123142';
            return (
              <rect
                key={idx}
                x={col * 24}
                y={row * 16}
                width="20"
                height="13"
                rx="2.5"
                fill={fill}
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
              />
            );
          })}
        </g>
      );
    }

    // 4: Control Systems (PID damped step response settling to setpoint)
    case 4: {
      const pts: string[] = [];
      const setpointY = 116;
      for (let i = 0; i <= 32; i++) {
        const norm = i / 32;
        const x = 104 + norm * 224;
        const overshoot = Math.exp(-norm * 4.2) * Math.cos(norm * Math.PI * 5.2) * (36 * amp);
        const y = setpointY + overshoot;
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return (
        <>
          <line
            x1="104"
            y1={setpointY}
            x2="328"
            y2={setpointY}
            stroke="#FDA4AF"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />
          <polyline
            points={pts.join(' ')}
            fill="none"
            stroke="#5EEAD4"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      );
    }

    // 5: Telecommunications (AM modulated carrier envelope)
    default: {
      const pts: string[] = [];
      for (let i = 0; i <= 60; i++) {
        const norm = i / 60;
        const x = 104 + norm * 224;
        const envelope = 0.35 + 0.65 * Math.abs(Math.sin(norm * Math.PI * 2));
        const carrier = Math.sin(norm * Math.PI * 18);
        const y = 132 - carrier * envelope * (28 * amp);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return (
        <polyline
          points={pts.join(' ')}
          fill="none"
          stroke="#5EEAD4"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      );
    }
  }
}

export function IsometricControlDeck({
  activeIndex,
  competency,
  probeGain,
  onSelectIndex,
  onToggleGain,
  totalChannels,
}: IsometricControlDeckProps) {
  // Rotary dial angle mapped smoothly across 6 detents (-110 deg to +110 deg)
  const dialAngle = -110 + (activeIndex / Math.max(totalChannels - 1, 1)) * 220;

  return (
    <div className="rounded-[24px] border-2 border-[#18181B] bg-[#0B2E3D] p-5 text-white shadow-lg sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#5EEAD4] tabular-nums">
            BENCH INSTRUMENT · CH 0{activeIndex + 1} / 0{totalChannels}
          </p>
          <h3 className="mt-0.5 font-display text-xl font-bold text-white sm:text-2xl">
            {competency.field}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectIndex((activeIndex - 1 + totalChannels) % totalChannels)}
            aria-label="Channel kompetensi sebelumnya"
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border-2 border-white/25 bg-[#124559] px-3.5 text-xs font-bold text-white transition-colors hover:border-[#5EEAD4]"
          >
            Prev CH
          </button>
          <button
            type="button"
            onClick={() => onSelectIndex((activeIndex + 1) % totalChannels)}
            aria-label="Channel kompetensi berikutnya"
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border-2 border-white/25 bg-[#124559] px-3.5 text-xs font-bold text-white transition-colors hover:border-[#5EEAD4]"
          >
            Next CH
          </button>
          <button
            type="button"
            onClick={onToggleGain}
            aria-pressed={probeGain === 2}
            className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border-2 px-3.5 text-xs font-bold tabular-nums transition-colors ${
              probeGain === 2
                ? 'border-white bg-[#E11D48] text-white'
                : 'border-[#5EEAD4] bg-[#124559] text-[#5EEAD4] hover:bg-[#047857] hover:text-white'
            }`}
          >
            Gain {probeGain}x
          </button>
        </div>
      </div>

      {/* Isometric mechanical bench instrument (Anatomy-inspired interactive readout) */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-white/15 bg-[#08222E] p-2 sm:p-4">
        <svg
          viewBox="0 0 640 340"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Konsol isometrik menampilkan sinyal ${competency.field} dengan tingkat ${competency.level} dari ${competency.maxLevel} segmen pada gain ${probeGain}x`}
        >
          {/* Ambient isometric contact shadow */}
          <polygon
            points="58,280 582,280 612,318 28,318"
            fill="rgba(2, 10, 16, 0.55)"
          />

          {/* Extruded lower chassis front + side walls */}
          <path
            d="M 44 252 L 596 252 L 584 294 Q 580 302 570 302 L 70 302 Q 60 302 56 294 Z"
            fill="#1D3E4F"
            stroke="#527A8C"
            strokeWidth="2"
          />
          <rect
            x="44"
            y="38"
            width="552"
            height="218"
            rx="18"
            fill="#123648"
            stroke="#7EA5B8"
            strokeWidth="2.5"
          />

          {/* Corner mechanical hex screws */}
          {[
            [62, 56],
            [578, 56],
            [62, 238],
            [578, 238],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="5.5" fill="#2A5468" stroke="#94B8C8" strokeWidth="1.2" />
              <line x1={cx - 3} y1={cy} x2={cx + 3} y2={cy} stroke="#0B2E3D" strokeWidth="1.4" />
            </g>
          ))}

          {/* Left recessed OLED oscilloscope viewport */}
          <rect
            x="84"
            y="60"
            width="264"
            height="136"
            rx="12"
            fill="#071C26"
            stroke="#5EEAD4"
            strokeWidth="2"
          />

          {/* Screen graticule grid */}
          {[128, 172, 216, 260, 304].map((x) => (
            <line key={x} x1={x} y1="64" x2={x} y2="192" stroke="rgba(94,234,212,0.12)" strokeWidth="1" />
          ))}
          {[94, 128, 162].map((y) => (
            <line key={y} x1="88" y1={y} x2="344" y2={y} stroke="rgba(94,234,212,0.12)" strokeWidth="1" />
          ))}

          {/* Screen top status bar */}
          <text x="98" y="78" fill="#5EEAD4" fontSize="11" fontWeight="700">
            CH 0{activeIndex + 1} · GAIN {probeGain}X
          </text>
          <text x="334" y="78" fill="#E2E8F0" fontSize="11" fontWeight="600" textAnchor="end">
            {competency.level}/{competency.maxLevel} SEG
          </text>

          {/* Dynamic signal trace for selected competency */}
          {renderChannelTrace(activeIndex, probeGain)}

          {/* Physical 14-segment LED meter bar beneath OLED */}
          <rect x="84" y="208" width="264" height="30" rx="8" fill="#071C26" stroke="#335C6D" strokeWidth="1.5" />
          {Array.from({ length: competency.maxLevel }).map((_, segIdx) => {
            const active = segIdx < competency.level;
            const fill = !active
              ? '#183747'
              : segIdx >= 10
                ? '#E11D48'
                : segIdx >= 6
                  ? '#5EEAD4'
                  : '#10B981';
            return (
              <rect
                key={segIdx}
                x={94 + segIdx * 17.5}
                y="215"
                width="12.5"
                height="16"
                rx="2.5"
                fill={fill}
              />
            );
          })}

          {/* Right control module: Tactile Rotary Selector Dial (clickable) */}
          <g
            transform="translate(466, 134)"
            onClick={() => onSelectIndex((activeIndex + 1) % totalChannels)}
            style={{ cursor: 'pointer' }}
          >
            {/* Outer calibration tick ring */}
            <circle cx="0" cy="0" r="68" fill="#0B2736" stroke="#335C6D" strokeWidth="2" />
            {Array.from({ length: totalChannels }).map((_, detent) => {
              const deg = -110 + (detent / Math.max(totalChannels - 1, 1)) * 220;
              const rad = ((deg - 90) * Math.PI) / 180;
              const x1 = Math.cos(rad) * 53;
              const y1 = Math.sin(rad) * 53;
              const x2 = Math.cos(rad) * 63;
              const y2 = Math.sin(rad) * 63;
              const isSelected = detent === activeIndex;
              return (
                <line
                  key={detent}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isSelected ? '#E11D48' : '#94B8C8'}
                  strokeWidth={isSelected ? 3.5 : 2}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Extruded aluminum knob body */}
            <ellipse cx="0" cy="7" rx="44" ry="44" fill="#061720" />
            <circle cx="0" cy="0" r="42" fill="#2A5468" stroke="#94B8C8" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="32" fill="#183A4B" />

            {/* Rotating pointer indicator */}
            <g transform={`rotate(${dialAngle})`}>
              <line
                x1="0"
                y1="-8"
                x2="0"
                y2="-34"
                stroke="#E11D48"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx="0" cy="0" r="6" fill="#5EEAD4" />
            </g>
          </g>

          {/* Dial label & mechanical probe jack badge */}
          <text x="466" y="222" fill="#E2E8F0" fontSize="11.5" fontWeight="700" textAnchor="middle">
            CHANNEL SELECTOR (KLIK PUTAR)
          </text>

          {/* Front lip telemetry vents + Aruvi port markings */}
          <rect x="92" y="268" width="160" height="16" rx="4" fill="#0B222E" />
          <text x="172" y="280" fill="#5EEAD4" fontSize="10.5" fontWeight="700" textAnchor="middle">
            TE-S5 · SIGNAL DECK
          </text>

          {/* BNC input ports on front face */}
          {[430, 480, 530].map((cx, i) => (
            <g key={i}>
              <circle cx={cx} cy="276" r="10" fill="#0B222E" stroke="#94B8C8" strokeWidth="2" />
              <circle cx={cx} cy="276" r="4" fill={i === 0 ? '#5EEAD4' : i === 1 ? '#E11D48' : '#818CF8'} />
            </g>
          ))}
        </svg>
      </div>

      <p className="mt-3 text-sm text-white/85">
        <strong className="text-white">Fokus materi:</strong> {competency.focusAreas}.
      </p>
    </div>
  );
}
