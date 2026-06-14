/* eslint-disable no-undef */
// =====================================================
// Задача 6 — параметрический резонанс. Модель «частота кратко подскакивает».
//   ω = ω₀ длительность (T−τ), ω = Ω длительность τ.
//   Монодромия M = M_{ω₀}(T−τ)·M_Ω(τ);  |tr M|>2 ⇒ рост.
// Слева: tr(M)/2 vs T (полосы). Справа: x(t) при текущем T.
// =====================================================

function freeM(t, w) {
  const c = Math.cos(w * t), s = Math.sin(w * t);
  return [[c, s / w], [-w * s, c]];
}
function matMul(A, B) {
  return [
    [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
  ];
}
function applyM(M, x, v) { return [M[0][0] * x + M[0][1] * v, M[1][0] * x + M[1][1] * v]; }

function ParametricResonanceViz() {
  const [T, setT] = useState(3.14);
  const [Omega, setOmega] = useState(3.0);
  const [tau, setTau] = useState(0.25);
  const w0 = 1;

  const traceOf = (Tt) => {
    const M = matMul(freeM(Math.max(1e-3, Tt - tau), w0), freeM(tau, Omega));
    return M[0][0] + M[1][1];
  };

  // LEFT: stability indicator
  const stabRef = useCanvas((ctx, W, H) => {
    const Tmin = 0.4, Tmax = 8;
    const pts = [];
    for (let i = 0; i <= 600; i++) { const t = Tmin + (i / 600) * (Tmax - Tmin); pts.push([t, traceOf(t) / 2]); }
    const Tt = makeTransform({ xMin: Tmin, xMax: Tmax, yMin: -2.2, yMax: 2.2, W, H, pad: 44 });
    drawAxes(ctx, Tt, { xLabel: 'T', yLabel: '', tickStep: 1 });
    // stable band |tr/2|<1
    ctx.save();
    ctx.fillStyle = 'rgba(31,138,118,0.08)';
    ctx.fillRect(Tt.X(Tmin), Tt.Y(1), Tt.X(Tmax) - Tt.X(Tmin), Tt.Y(-1) - Tt.Y(1));
    ctx.strokeStyle = 'rgba(168,57,44,0.5)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.3;
    [1, -1].forEach(yy => { ctx.beginPath(); ctx.moveTo(Tt.X(Tmin), Tt.Y(yy)); ctx.lineTo(Tt.X(Tmax), Tt.Y(yy)); ctx.stroke(); });
    ctx.restore();
    // shade unstable T-intervals on the axis
    ctx.save(); ctx.fillStyle = 'rgba(168,57,44,0.14)';
    for (let i = 0; i < 600; i++) {
      const t = Tmin + (i / 600) * (Tmax - Tmin);
      if (Math.abs(traceOf(t) / 2) > 1) {
        const t2 = Tmin + ((i + 1) / 600) * (Tmax - Tmin);
        ctx.fillRect(Tt.X(t), Tt.Y(2.2), Tt.X(t2) - Tt.X(t) + 1, Tt.Y(-2.2) - Tt.Y(2.2));
      }
    }
    ctx.restore();
    drawPath(ctx, Tt, pts, { color: '#2a5e9e', lineWidth: 2.2, clip: true });
    // current T
    ctx.save(); ctx.strokeStyle = '#b8581f'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(Tt.X(T), Tt.Y(-2.2)); ctx.lineTo(Tt.X(T), Tt.Y(2.2)); ctx.stroke(); ctx.restore();
    const unstable = Math.abs(traceOf(T) / 2) > 1;
    drawBadge(ctx, 12, 34, [{ text: unstable ? 'неустойчиво — рост' : 'устойчиво', color: unstable ? '#a8392c' : '#1f8a76' }]);
  }, [T, Omega, tau]);

  // RIGHT: time-domain x(t)
  const waveRef = useCanvas((ctx, W, H) => {
    const nP = 14;
    let x = 1, v = 0; const pts = []; let t = 0; let hi = 1;
    const sub = 18;
    for (let p = 0; p < nP; p++) {
      // raise phase τ at Ω
      for (let i = 1; i <= sub; i++) { const dt = tau / sub; [x, v] = applyM(freeM(dt, Omega), x, v); t += dt; pts.push([t, x]); hi = Math.max(hi, Math.abs(x)); }
      // base phase (T−τ) at ω₀
      const tb = Math.max(1e-3, T - tau);
      for (let i = 1; i <= sub; i++) { const dt = tb / sub; [x, v] = applyM(freeM(dt, w0), x, v); t += dt; pts.push([t, x]); hi = Math.max(hi, Math.abs(x)); }
      if (hi > 1e4) break;
    }
    const Tt = makeTransform({ xMin: 0, xMax: pts[pts.length - 1][0], yMin: -hi * 1.1, yMax: hi * 1.1, W, H, pad: 46 });
    drawAxes(ctx, Tt, { xLabel: 't', yLabel: 'x', tickStep: niceStep(pts[pts.length - 1][0]), yTickFormatter: () => '' });
    drawPath(ctx, Tt, pts, { color: '#6b4290', lineWidth: 1.8 });
    drawBadge(ctx, 12, 34, [`пик |x| = ${hi.toExponential(1)}`]);
  }, [T, Omega, tau]);

  return (
    <div>
      <div className="viz-wrap viz-twin">
        <div className="viz-header">Параметрический резонанс<span className="formula">ω: ω₀ → Ω на время τ каждый период T</span></div>
        <div className="viz-twin-grid">
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Индикатор устойчивости</div>
            <canvas ref={stabRef} />
            <VizLegend items={[
              { c: '#2a5e9e', t: 'tr M/2 от T' },
              { c: '#1f8a76', t: 'полоса устойчивости' },
              { c: '#a8392c', t: 'зоны неустойчивости' },
              { c: '#b8581f', t: 'текущий T' },
            ]} />
          </div>
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Амплитуда во времени</div>
            <canvas ref={waveRef} />
            <VizLegend items={[
              { c: '#6b4290', t: 'x(t) при текущем T' },
            ]} />
          </div>
        </div>
        <div className="viz-controls viz-twin-controls">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <h4>Параметры</h4>
              <Slider label="Период модуляции T" value={T} setValue={setT} min={0.4} max={8} step={0.02} />
              <Slider label="Подскок частоты Ω" value={Omega} setValue={setOmega} min={1.5} max={6} step={0.05} />
              <Slider label="Длительность τ" value={tau} setValue={setTau} min={0.05} max={0.6} step={0.01} />
            </div>
            <div className="ctl-note" style={{ paddingTop: 6 }}>
              {"$\\omega_0=1$"}. Красные полосы слева — зоны неустойчивости ({"$|\\operatorname{tr}M|>2$"}).
              Заведите T в полосу — справа амплитуда начнёт расти экспоненциально. Главная зона около {"$T=\\pi$"}.
            </div>
          </div>
        </div>
      </div>
      <div className="viz-caption">
        Накачка параметра, попавшая в полосу неустойчивости, раскачивает осциллятор без всякой внешней силы —
        энергия закачивается за счёт работы по изменению параметра дважды за период колебаний.
      </div>
      <VizSteps steps={[
        <span key={0}>Слева — половина следа монодромии {"$\\operatorname{tr}M/2$"} как функция периода модуляции {"$T$"}: зелёная полоса — область устойчивости, красные столбцы — интервалы {"$T$"}, где {"$|\\operatorname{tr}M|>2$"}. Справа — решение {"$x(t)$"} при текущем {"$T$"} (оранжевая линия слева).</span>,
        <span key={1}>Модель: частота равна {"$\\omega_0$"} почти весь период и подскакивает до {"$\\Omega$"} на время {"$\\tau$"}. За период состояние {"$(x,\\dot x)$"} умножается на матрицу монодромии {"$M=M_{\\omega_0}(T-\\tau)\\,M_{\\Omega}(\\tau)$"} — это теория Флоке.</span>,
        <span key={2}>Так как {"$\\det M=1$"}, всё решает след: при {"$|\\operatorname{tr}M|<2$"} мультипликаторы лежат на единичной окружности — колебания ограничены; при {"$|\\operatorname{tr}M|>2$"} один из них по модулю больше единицы — амплитуда умножается каждый период, рост экспоненциальный.</span>,
        <span key={3}>Полосы неустойчивости сидят около {"$T\\approx\\pi n/\\omega_0$"}; главная — {"$T=\\pi$"}: параметр меняется вдвое чаще собственных колебаний, как приседания на качелях дважды за период. {"$\\Omega$"} и {"$\\tau$"} задают «глубину» накачки — чем она больше, тем шире полосы.</span>,
        <span key={4}>Заведите оранжевую линию в красную полосу — справа {"$x(t)$"} взлетает экспоненциально без всякой внешней силы (следите за readout'ом пика {"$|x|$"}); верните в зелёную зону — колебания останутся ограниченными.</span>,
      ]} />
    </div>
  );
}

window.ParametricResonanceViz = ParametricResonanceViz;
