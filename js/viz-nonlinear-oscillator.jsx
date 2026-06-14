/* eslint-disable no-undef */
// =====================================================
// Задача 8 — нелинейный осциллятор ẍ = −ω₀²x − εx² − βx³ (ω₀=1).
// Слева: ω(A) формула против численного периода. Справа: фазовый портрет.
//   ω(A) ≈ ω₀(1 + 3βA²/8ω₀² − 5ε²A²/12ω₀⁴).
// =====================================================

function nlForce(x, eps, beta, w0) { return -(w0 * w0 * x + eps * x * x + beta * x * x * x); }

function measureOmega(A, eps, beta, w0) {
  let x = A, v = 0, t = 0; const dt = 0.004; let prev = 0, count = 0;
  const F = (yy) => [yy[1], nlForce(yy[0], eps, beta, w0)];
  for (let i = 0; i < 40000; i++) {
    const ns = rk4Step((s, y) => F(y), 0, [x, v], dt);
    if (!isFinite(ns[0]) || Math.abs(ns[0]) > 50) return NaN;
    const sgn = ns[1] > 0 ? 1 : ns[1] < 0 ? -1 : 0;
    if (sgn !== 0 && prev !== 0 && sgn !== prev) {
      count++;
      if (count === 2) {
        // linear-interpolate zero crossing time
        const frac = Math.abs(v) / (Math.abs(v) + Math.abs(ns[1]) || 1);
        const T = t + dt * frac;
        return 2 * Math.PI / T;
      }
    }
    if (sgn !== 0) prev = sgn;
    x = ns[0]; v = ns[1]; t += dt;
  }
  return NaN;
}

function NonlinearOscillatorViz() {
  const [eps, setEps] = useState(0.0);
  const [beta, setBeta] = useState(0.3);
  const [A, setA] = useState(1.2);
  const w0 = 1;
  const omFormula = (a) => w0 * (1 + (3 * beta / (8 * w0 * w0)) * a * a - (5 * eps * eps / (12 * Math.pow(w0, 4))) * a * a);

  // LEFT: ω(A)
  const omRef = useCanvas((ctx, W, H) => {
    const Amax = 2.4;
    const fpts = [], npts = [];
    for (let i = 1; i <= 120; i++) { const a = (i / 120) * Amax; fpts.push([a, omFormula(a)]); }
    for (let i = 1; i <= 24; i++) { const a = (i / 24) * Amax; const om = measureOmega(a, eps, beta, w0); if (isFinite(om)) npts.push([a, om]); }
    let lo = 0.6, hi = 1.4;
    [...fpts, ...npts].forEach(([, y]) => { if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } });
    const T = makeTransform({ xMin: 0, xMax: Amax, yMin: lo - 0.05, yMax: hi + 0.05, W, H, pad: 48 });
    drawAxes(ctx, T, { xLabel: 'A (амплитуда)', yLabel: '', tickStep: 0.5 });
    drawPath(ctx, T, fpts, { color: '#b8581f', lineWidth: 2.4 });
    // numerical points
    npts.forEach(([a, om]) => drawDot(ctx, T, a, om, { color: '#2a5e9e', stroke: '#1c1810', r: 3.5, lineWidth: 1.2 }));
    // current A
    drawDot(ctx, T, A, omFormula(A), { color: '#fbf6e9', stroke: '#a8392c', r: 5.5, lineWidth: 2.2 });
  }, [eps, beta, A]);

  // RIGHT: phase portrait
  const phRef = useCanvas((ctx, W, H) => {
    const lim = 2.6;
    const T = makeTransform({ xMin: -lim, xMax: lim, yMin: -lim, yMax: lim, W, H, pad: 42 });
    drawAxes(ctx, T, { xLabel: 'x', yLabel: '', tickStep: 1 });
    const F = (yy) => [yy[1], nlForce(yy[0], eps, beta, w0)];
    // reference orbits
    [0.5, 1.0, 1.5, 2.0].forEach((a, i) => {
      const traj = integrateVector(F, 0, [a, 0], 14, 0.01, { yBound: 100, maxSteps: 4000 }).map(s => s.y);
      drawPath(ctx, T, traj, { color: 'rgba(60,55,40,0.22)', lineWidth: 1.3, clip: true });
    });
    // current orbit
    const cur = integrateVector(F, 0, [A, 0], 16, 0.008, { yBound: 100, maxSteps: 6000 }).map(s => s.y);
    drawPath(ctx, T, cur, { color: '#6b4290', lineWidth: 2.4, clip: true });
    drawDot(ctx, T, A, 0, { color: '#fbf6e9', stroke: '#a8392c', r: 5, lineWidth: 2 });
  }, [eps, beta, A]);

  return (
    <div>
      <div className="viz-wrap viz-twin">
        <div className="viz-header">Нелинейный осциллятор<span className="formula">ẍ = −ω₀²x − εx² − βx³</span></div>
        <div className="viz-twin-grid">
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Частота от амплитуды</div>
            <canvas ref={omRef} />
            <VizLegend items={[
              { c: '#b8581f', t: 'формула ω(A)' },
              { c: '#2a5e9e', t: 'численная ω' },
              { c: '#a8392c', t: 'текущая A' },
            ]} />
          </div>
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Фазовый портрет</div>
            <canvas ref={phRef} />
            <VizLegend items={[
              { c: 'rgba(60,55,40,0.22)', t: 'орбиты A = 0.5…2' },
              { c: '#6b4290', t: 'орбита текущей A' },
              { c: '#a8392c', t: 'старт (A, 0)' },
            ]} />
          </div>
        </div>
        <div className="viz-controls viz-twin-controls">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <h4>Параметры</h4>
              <Slider label="Кубическая ε" value={eps} setValue={setEps} min={-0.6} max={0.6} step={0.02} />
              <Slider label="Квартика β" value={beta} setValue={setBeta} min={-0.3} max={0.6} step={0.02} />
              <Slider label="Амплитуда A" value={A} setValue={setA} min={0.2} max={2.3} step={0.02} />
            </div>
            <div className="ctl-note" style={{ paddingTop: 6 }}>
              {"$\\omega_0=1$"}. При {"$\\beta>0$"} (жёсткая пружина) частота растёт с амплитудой, орбиты «сплющиваются».
              Формула совпадает с численным счётом при малых A и расходится при больших.
            </div>
          </div>
        </div>
      </div>
      <div className="viz-caption">
        Слева оранжевая кривая — поправка теории возмущений, синие точки — честно измеренный период численного
        решения. Справа фиолетовая — текущая фазовая траектория; чем больше амплитуда, тем сильнее форма
        отличается от эллипса гармонического осциллятора.
      </div>
      <VizSteps steps={[
        <span key={0}>Слева — частота от амплитуды: оранжевая кривая — формула Линдштедта–Пуанкаре {"$\\omega(A)=\\omega_0\\big(1+\\tfrac{3\\beta}{8\\omega_0^2}A^2-\\tfrac{5\\varepsilon^2}{12\\omega_0^4}A^2\\big)$"}, синие точки — частота из численного интегрирования {"$\\ddot x=-\\omega_0^2x-\\varepsilon x^2-\\beta x^3$"}. Справа — фазовый портрет {"$(x,\\dot x)$"}, старт каждой орбиты — в точке {"$(A,0)$"}.</span>,
        <span key={1}>Почему частота вообще зависит от амплитуды: изохронность — свойство точной параболы {"$U=\\tfrac12\\omega_0^2x^2$"}. Добавки {"$\\varepsilon x^2$"} и {"$\\beta x^3$"} в силе её портят, и период начинает «чувствовать» размах колебаний.</span>,
        <span key={2}>Кубическая сила {"$\\beta x^3$"} содержит первую гармонику ({"$\\cos^3\\tau=\\tfrac34\\cos\\tau+\\tfrac14\\cos3\\tau$"}) и сдвигает частоту уже в первом порядке: {"$+\\tfrac{3\\beta}{8\\omega_0^2}A^2$"}. Квадратичная {"$\\varepsilon x^2$"} первой гармоники не имеет — влияет лишь во втором порядке и всегда вниз: {"$-\\tfrac{5\\varepsilon^2}{12\\omega_0^4}A^2$"}.</span>,
        <span key={3}>Ползунки — это коэффициенты формулы: {"$\\beta>0$"} (жёсткая пружина) задирает кривую вверх, {"$\\beta<0$"} — опускает; {"$\\varepsilon$"} любого знака гнёт её вниз (входит как {"$\\varepsilon^2$"}); {"$A$"} двигает красный маркер и выбирает фиолетовую орбиту справа.</span>,
        <span key={4}>Что увидеть: при малых {"$A$"} точки ложатся на кривую — теория возмущений работает, при больших расходятся. На фазовом портрете орбита всё сильнее отличается от эллипса, а при {"$\\varepsilon\\neq0$"} становится несимметричной по {"$x$"}.</span>,
      ]} />
    </div>
  );
}

window.NonlinearOscillatorViz = NonlinearOscillatorViz;
