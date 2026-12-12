import React, { useState } from 'react';

const BeforeAfterSlider = ({
  beforeUrl,
  afterUrl,
  beforeLabel = 'PRE-EVENT BASELINE',
  afterLabel = 'POST-EVENT EO SCAN',
  bboxes = [],
}) => {
  const [sliderPos, setSliderPos] = useState(52);

  return (
    <div className="space-y-2">
      <div className="relative h-64 sm:h-72 w-full overflow-hidden rounded-xl border border-[#00E5FF]/25 bg-[#070D19] select-none">
        {/* After image (base layer) */}
        <img
          src={afterUrl}
          alt={afterLabel}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* AI Bounding Boxes on Post-Event layer */}
        {bboxes.map((box, idx) => (
          <div
            key={idx}
            style={{
              left: `${box.x}%`,
              top: `${box.y}%`,
              width: `${box.w}%`,
              height: `${box.h}%`,
            }}
            className="absolute border-2 border-[#00E5FF] bg-[#00E5FF]/15 pointer-events-none"
          >
            <span className="inline-block bg-[#00E5FF] text-slate-950 font-mono text-[9px] font-bold px-1.5 py-0.5">
              {box.label} ({Math.round((box.confidence || 0.9) * 100)}%)
            </span>
          </div>
        ))}

        {/* Before image (clipped overlay) */}
        <div
          className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-[#00E5FF]"
          style={{ width: `${sliderPos}%` }}
        >
          <img
            src={beforeUrl}
            alt={beforeLabel}
            className="h-full max-w-none object-cover"
            style={{ width: '100%', minWidth: '600px' }}
          />
          <span className="keep-white absolute left-3 top-3 rounded-md bg-slate-950/85 px-2 py-0.5 font-mono text-[10px] text-emerald-300 border border-emerald-400/30">
            {beforeLabel}
          </span>
        </div>

        <span className="keep-white absolute right-3 top-3 rounded-md bg-slate-950/85 px-2 py-0.5 font-mono text-[10px] text-sky-200 border border-[#00E5FF]/30">
          {afterLabel}
        </span>

        {/* Divider handle */}
        <div
          className="absolute inset-y-0 pointer-events-none flex items-center"
          style={{ left: `calc(${sliderPos}% - 14px)` }}
        >
          <div className="h-7 w-7 rounded-full bg-[#00E5FF] text-slate-950 font-bold text-xs flex items-center justify-center shadow-glow">
            ↔
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 px-1">
        <span className="text-[10px] font-mono text-slate-400">BEFORE</span>
        <input
          type="range"
          min="5"
          max="95"
          value={sliderPos}
          onChange={(e) => setSliderPos(Number(e.target.value))}
          className="w-full accent-[#00E5FF] cursor-ew-resize"
          aria-label="Before and after comparison slider"
        />
        <span className="text-[10px] font-mono text-[#00E5FF]">AFTER ({sliderPos}%)</span>
      </div>
    </div>
  );
};

export default BeforeAfterSlider;
