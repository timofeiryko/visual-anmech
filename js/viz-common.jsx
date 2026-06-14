/* eslint-disable no-undef */
// Common React hooks and helpers for visualizations
const { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } = React;

// --- useCanvas: handles DPR-aware sizing + redraw on params change ---
function useCanvas(drawFn, deps = []) {
  const ref = useRef(null);
  const drawFnRef = useRef(drawFn);
  drawFnRef.current = drawFn;

  const doDraw = useCallback(() => {
    const cvs = ref.current;
    if (!cvs) return false;
    const rect = cvs.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return false;
    const { ctx, W, H } = setupCanvas(cvs);
    try { drawFnRef.current(ctx, W, H); } catch (e) { console.error('draw error', e); }
    return true;
  }, []);

  // initial mount: just set up observers (no dep)
  useLayoutEffect(() => {
    const cvs = ref.current;
    if (!cvs) return;
    let raf = 0;
    let retries = 0;
    const tryDraw = () => {
      if (doDraw()) { retries = 0; return; }
      if (retries++ < 60) raf = requestAnimationFrame(tryDraw);
    };
    const scheduleDraw = () => {
      cancelAnimationFrame(raf);
      retries = 0;
      raf = requestAnimationFrame(tryDraw);
    };
    const onResize = scheduleDraw;
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(scheduleDraw);
    if (cvs.parentElement) ro.observe(cvs.parentElement);
    scheduleDraw();
    cvs.__scheduleDraw = scheduleDraw;
    return () => {
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // redraw on dep change
  useEffect(() => {
    doDraw();
  }, deps);

  return ref;
}

// --- small controls ---
function Slider({ label, value, setValue, min, max, step = 0.01, formatter }) {
  const fmt = formatter || ((v) => (typeof v === 'number' ? v.toFixed(2).replace(/\.00$/, '') : v));
  return (
    <div className="ctl">
      <div className="ctl-label">
        <span>{label}</span>
        <span className="val">{fmt(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(parseFloat(e.target.value))}
      />
    </div>
  );
}

function Toggle({ label, value, setValue }) {
  return (
    <div className={`ctl-toggle ${value ? 'on' : ''}`} onClick={() => setValue(!value)}>
      <span>{label}</span>
      <span className="pip"></span>
    </div>
  );
}

function ButtonGroup({ options, value, setValue, columns = 2 }) {
  return (
    <div className="ctl-btn-group" style={{ gridTemplateColumns: `repeat(${columns},1fr)` }}>
      {options.map(opt => (
        <div
          key={opt.value}
          className={`ctl-btn ${value === opt.value ? 'active' : ''}`}
          onClick={() => setValue(opt.value)}
        >
          {opt.label}
        </div>
      ))}
    </div>
  );
}

// --- collapsible "how it works" steps (KaTeX re-rendered on open) ---
function VizSteps({ title, steps }) {
  const [open, setOpen] = useState(false);
  const bodyRef = useRef(null);
  useEffect(() => {
    if (open && bodyRef.current && window.renderMathInElement) {
      window.renderMathInElement(bodyRef.current, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
        ],
        throwOnError: false,
        strict: false,
      });
    }
  }, [open]);
  if (!steps || !steps.length) return null;
  return (
    <div className="viz-steps">
      <button className={`viz-steps-toggle ${open ? 'open' : ''}`} onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className="chev">▸</span>
        <span>Как это работает — разбор по шагам</span>
        <span className="hint">{open ? 'свернуть' : 'развернуть'}</span>
      </button>
      {open ? (
        <div className="viz-steps-body" ref={bodyRef}>
          {steps.map((s, i) => (
            <div className="viz-step" key={i}>
              <span className="sn">{i + 1}</span>
              <div className="st">{s}</div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

// --- color legend chip over the canvas (bottom-left) ---
// items: [{c: '#color', t: 'label'}]
function VizLegend({ items, className }) {
  if (!items || !items.length) return null;
  return (
    <div className={`viz-legend ${className || ''}`}>
      {items.map((l, i) => (
        <span className="lg" key={i}><span className="sw" style={{ background: l.c }} />{l.t}</span>
      ))}
    </div>
  );
}

// --- Viz wrapper ---
function VizWrap({ title, formula, children, controls, captionUnder, legend, steps }) {
  return (
    <React.Fragment>
      <div className="viz-wrap">
        <div className="viz-header">
          <span>{title}</span>
          {formula ? <span className="formula">{formula}</span> : null}
        </div>
        <div className="viz-canvas-host">
          {children}
          {legend ? <VizLegend items={legend} /> : null}
        </div>
        <div className="viz-controls">{controls}</div>
      </div>
      {captionUnder ? <div className="viz-caption">{captionUnder}</div> : null}
      {steps ? <VizSteps steps={steps} /> : null}
    </React.Fragment>
  );
}

// expose
Object.assign(window, { useCanvas, Slider, Toggle, ButtonGroup, VizWrap, VizSteps, VizLegend, useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback });
