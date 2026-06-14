/* eslint-disable no-undef */
// =====================================================
// Задача 5 — осциллятор с трением под периодическими ударами.
// Слева: установившаяся амплитуда A(T). Справа: отклик x(t) за период.
//   ẍ+2γẋ+ω₀²x=0 между ударами; в t=nT скачок Δẋ=p₀/m.
//   Установившееся состояние сразу после удара: (I−M(T))s = (0, p₀/m).
// =====================================================

function dampedProp(t, g, w0) {
  const wd = Math.sqrt(Math.max(1e-9, w0 * w0 - g * g));
  const e = Math.exp(-g * t), c = Math.cos(wd * t), s = Math.sin(wd * t);
  return [
    [e * (c + g / wd * s), e * (s / wd)],
    [e * (-w0 * w0 / wd * s), e * (c - g / wd * s)],
  ];
}
function steadyState(T, g, w0, p0, m) {
  const M = dampedProp(T, g, w0);
  const a11 = 1 - M[0][0], a12 = -M[0][1], a21 = -M[1][0], a22 = 1 - M[1][1];
  const det = a11 * a22 - a12 * a21 || 1e-9;
  const bv = p0 / m;
  return [(-a12 * bv) / det, (a11 * bv) / det]; // [x0, v0] just after a kick
}

function ImpulseResonanceViz() {
  const [T, setT] = useState(6.28);
  const [gamma, setGamma] = useState(0.08);
  const [p0, setP0] = useState(1.0);
  const w0 = 1, m = 1;
  const wd = Math.sqrt(Math.max(1e-9, w0 * w0 - gamma * gamma));

  // LEFT: A(T)
  const ampRef = useCanvas((ctx, W, H) => {
    const Tmin = 0.6, Tmax = 26;
    const amp = (Tt) => { const [x, v] = steadyState(Tt, gamma, w0, p0, m); return Math.hypot(x, v / w0); };
    let hi = 0; const pts = [];
    for (let i = 0; i <= 500; i++) { const t = Tmin + (i / 500) * (Tmax - Tmin); const a = amp(t); pts.push([t, a]); hi = Math.max(hi, a); }
    const Tt = makeTransform({ xMin: 0, xMax: Tmax, yMin: 0, yMax: hi * 1.1, W, H, pad: 44 });
    drawAxes(ctx, Tt, { xLabel: 'T (период ударов)', yLabel: '', tickStep: 4 });
    // resonance verticals T=2πn/ω_d
    ctx.save(); ctx.strokeStyle = 'rgba(31,138,118,0.35)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.3;
    for (let n = 1; n * 2 * Math.PI / wd <= Tmax; n++) {
      const Tr = n * 2 * Math.PI / wd;
      ctx.beginPath(); ctx.moveTo(Tt.X(Tr), Tt.Y(0)); ctx.lineTo(Tt.X(Tr), Tt.Y(hi * 1.1)); ctx.stroke();
    }
    ctx.restore();
    drawPath(ctx, Tt, pts, { color: '#2a5e9e', lineWidth: 2.6 });
    // current T
    const aHere = amp(T);
    ctx.save(); ctx.strokeStyle = '#b8581f'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(Tt.X(T), Tt.Y(0)); ctx.lineTo(Tt.X(T), Tt.Y(hi * 1.1)); ctx.stroke(); ctx.restore();
    drawDot(ctx, Tt, T, aHere, { color: '#b8581f', stroke: '#1c1810', r: 5, lineWidth: 1.6 });
  }, [T, gamma, p0]);

  // RIGHT: waveform x(t) over a few periods (steady state)
  const waveRef = useCanvas((ctx, W, H) => {
    const s = steadyState(T, gamma, w0, p0, m);
    const nP = 3, tEnd = nP * T;
    let hi = 0; const pts = [];
    for (let i = 0; i <= 900; i++) {
      const t = (i / 900) * tEnd; const j = Math.floor(t / T + 1e-9); const tl = t - j * T;
      const M = dampedProp(tl, gamma, w0);
      const x = M[0][0] * s[0] + M[0][1] * s[1];
      pts.push([t, x]); hi = Math.max(hi, Math.abs(x));
    }
    hi = hi || 1;
    const Tt = makeTransform({ xMin: 0, xMax: tEnd, yMin: -hi * 1.15, yMax: hi * 1.15, W, H, pad: 44 });
    drawAxes(ctx, Tt, { xLabel: 't', yLabel: '', tickStep: niceStep(tEnd) });
    // kicks
    ctx.save(); ctx.strokeStyle = 'rgba(184,88,31,0.5)'; ctx.lineWidth = 1.4;
    for (let j = 0; j <= nP; j++) { const tk = j * T; ctx.beginPath(); ctx.moveTo(Tt.X(tk), Tt.Y(-hi * 1.15)); ctx.lineTo(Tt.X(tk), Tt.Y(hi * 1.15)); ctx.stroke(); }
    ctx.restore();
    drawPath(ctx, Tt, pts, { color: '#6b4290', lineWidth: 2.4 });
  }, [T, gamma, p0]);

  return (
    <div>
      <div className="viz-wrap viz-twin">
        <div className="viz-header">Резонанс от периодических ударов<span className="formula">ẍ + 2γẋ + ω₀²x = 0,  Δẋ = p₀/m</span></div>
        <div className="viz-twin-grid">
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Амплитуда A(T)</div>
            <canvas ref={ampRef} />
            <VizLegend items={[
              { c: '#2a5e9e', t: 'амплитуда A(T)' },
              { c: '#1f8a76', t: 'резонансы T = 2πn/ω_d' },
              { c: '#b8581f', t: 'текущий T' },
            ]} />
          </div>
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Отклик x(t)</div>
            <canvas ref={waveRef} />
            <VizLegend items={[
              { c: '#6b4290', t: 'отклик x(t)' },
              { c: '#b8581f', t: 'моменты ударов' },
            ]} />
          </div>
        </div>
        <div className="viz-controls viz-twin-controls">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <h4>Параметры</h4>
              <Slider label="Период ударов T" value={T} setValue={setT} min={0.6} max={26} step={0.05} />
              <Slider label="Трение γ" value={gamma} setValue={setGamma} min={0.01} max={0.4} step={0.005} />
              <Slider label="Импульс p₀" value={p0} setValue={setP0} min={0.2} max={2} step={0.05} />
            </div>
            <div className="ctl-note" style={{ paddingTop: 6 }}>
              {"$\\omega_0=1$"}. Ставьте T на зелёный пунктир ({"$T=2\\pi n/\\omega_d$"}) — удары попадают в фазу,
              амплитуда взлетает. Уменьшайте {"$\\gamma$"} — пики выше и острее.
            </div>
          </div>
        </div>
      </div>
      <div className="viz-caption">
        Слева — установившаяся амплитуда как функция периода ударов: пики на собственных «тактах». Справа — сам
        установившийся отклик: видно, как каждый удар (оранжевая линия) подбрасывает скорость.
      </div>
      <VizSteps steps={[
        <span key={0}>Слева — установившаяся амплитуда {"$A$"} как функция периода ударов {"$T$"}; справа — сам установившийся отклик {"$x(t)$"} на трёх периодах, оранжевые вертикали — моменты ударов.</span>,
        <span key={1}>Между ударами осциллятор свободно затухает: {"$\\ddot x+2\\gamma\\dot x+\\omega_0^2x=0$"}; каждый удар мгновенно добавляет скорость {"$\\Delta\\dot x=p_0/m$"}, не сдвигая координату — отсюда изломы на фиолетовой кривой.</span>,
        <span key={2}>Установившийся режим — сумма «звонов» {"$e^{-\\gamma t}\\sin\\omega_d t$"} от всех прошлых ударов: геометрическая прогрессия по {"$z=e^{-\\gamma T}e^{i\\omega_d T}$"}, амплитуда {"$\\propto 1/|1-z|$"}.</span>,
        <span key={3}>{"$|1-z|$"} минимально, когда набег фазы за период кратен {"$2\\pi$"}: {"$T=2\\pi n/\\omega_d$"} (зелёный пунктир) — каждый удар приходит в фазе со скоростью, и {"$A_{\\max}\\approx p_0/(m\\,\\omega_d\\,\\gamma T)$"}.</span>,
        <span key={4}>Ползунки: {"$T$"} двигает оранжевую метку — ставьте её на пики и мимо них; {"$\\gamma$"} задаёт высоту и ширину пиков (при {"$\\gamma\\to0$"} пики расходятся); {"$p_0$"} лишь линейно масштабирует всю кривую.</span>,
      ]} />
    </div>
  );
}

window.ImpulseResonanceViz = ImpulseResonanceViz;
