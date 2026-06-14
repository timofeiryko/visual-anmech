/* eslint-disable no-undef */
// =====================================================
// Задача 3 — орбита Кеплера и вектор Рунге–Ленца (k=1, μ=1).
//   r̈ = −k r / r^{3+ε}.  ε=0 — чистый Кеплер (A постоянен, эллипс замкнут);
//   ε≠0 — потенциал не 1/r, A медленно вращается ⇒ прецессия орбиты.
//   A = k r̂ − [v×L],  L_z = x v_y − y v_x.
// =====================================================

function RungeLenzViz() {
  const [ecc, setEcc] = useState(0.6);
  const [eps, setEps] = useState(0.0);
  const [showA, setShowA] = useState(true);
  const [showTrail, setShowTrail] = useState(true);
  const [running, setRunning] = useState(true);
  const stateRef = useRef(null);
  const trailRef = useRef([]);
  const cvsRef = useRef(null);
  const a = 1.5, k = 1;

  const reset = (e) => {
    const rp = a * (1 - e);
    const vp = Math.sqrt(k / a * (1 + e) / (1 - e));
    stateRef.current = { x: rp, y: 0, vx: 0, vy: vp };
    trailRef.current = [];
  };
  if (!stateRef.current) reset(ecc);

  useEffect(() => {
    let raf = 0, lastT = performance.now(), alive = true;
    const tick = (now) => {
      if (!alive) return;
      try {
        const dt = Math.min(0.03, (now - lastT) / 1000) * 1.4; lastT = now;
        const accel = (x, y) => { const r = Math.hypot(x, y) + 1e-6; const inv = k / Math.pow(r, 3 + eps); return [-inv * x, -inv * y]; };
        if (running && stateRef.current) {
          const st = stateRef.current;
          const f = (s) => { const aa = accel(s[0], s[1]); return [s[2], s[3], aa[0], aa[1]]; };
          let s = [st.x, st.y, st.vx, st.vy];
          const k1 = f(s);
          const s2 = s.map((v, j) => v + dt / 2 * k1[j]); const k2 = f(s2);
          const s3 = s.map((v, j) => v + dt / 2 * k2[j]); const k3 = f(s3);
          const s4 = s.map((v, j) => v + dt * k3[j]); const k4 = f(s4);
          const nx = st.x + dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
          const ny = st.y + dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
          const nvx = st.vx + dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
          const nvy = st.vy + dt / 6 * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
          if ([nx, ny, nvx, nvy].every(isFinite)) {
            stateRef.current = { x: nx, y: ny, vx: nvx, vy: nvy };
            trailRef.current.push([nx, ny]);
            if (trailRef.current.length > 2200) trailRef.current.shift();
          }
        }
        const cvs = cvsRef.current;
        if (cvs) {
          const { ctx, W, H } = setupCanvas(cvs);
          const T = makeTransform({ xMin: -3.2, xMax: 3.2, yMin: -2.5, yMax: 2.5, W, H, pad: 30 });
          drawAxes(ctx, T, { xLabel: '', yLabel: '', tickStep: 1, showTicks: false });
          // attractor at focus
          drawDot(ctx, T, 0, 0, { color: '#c19614', stroke: '#1c1810', r: 8, lineWidth: 2 });
          // trail
          const trail = trailRef.current;
          if (showTrail && trail.length > 1) {
            for (let i = 1; i < trail.length; i++) {
              const t = i / trail.length;
              ctx.strokeStyle = `rgba(107,66,144,${t * 0.7})`; ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(T.X(trail[i - 1][0]), T.Y(trail[i - 1][1])); ctx.lineTo(T.X(trail[i][0]), T.Y(trail[i][1])); ctx.stroke();
            }
          }
          const st = stateRef.current;
          // Runge-Lenz vector
          const Lz = st.x * st.vy - st.y * st.vx;
          const r = Math.hypot(st.x, st.y) + 1e-9;
          const Ax = k * st.x / r - st.vy * Lz;
          const Ay = k * st.y / r + st.vx * Lz;
          if (showA) {
            const sc = 1.6;
            drawArrowWorld(ctx, T, 0, 0, Ax * sc, Ay * sc, { color: '#b8581f', lineWidth: 3, headSize: 12 });
            ctx.fillStyle = '#b8581f'; ctx.font = '13px Source Serif Pro, serif'; ctx.textAlign = 'left';
            ctx.fillText('A', T.X(Ax * sc) + 6, T.Y(Ay * sc));
          }
          // planet
          ctx.save(); ctx.shadowColor = '#2a5e9e'; ctx.shadowBlur = 8; ctx.fillStyle = '#2a5e9e';
          ctx.beginPath(); ctx.arc(T.X(st.x), T.Y(st.y), 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          // readout
          drawBadge(ctx, 12, 12, [
            eps === 0 ? 'ε = 0: A постоянен (эллипс замкнут)' : `ε = ${eps.toFixed(2)}: A вращается → прецессия`,
            `|A| = ${Math.hypot(Ax, Ay).toFixed(2)}`,
          ]);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[lrl tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [eps, showA, showTrail, running]);

  return (
    <VizWrap
      title="Эллипс Кеплера и вектор Рунге–Ленца"
      formula="A = k r̂ − [v×L]"
      captionUnder="Оранжевая стрелка A в этой конвенции (A = k r̂ − [v×L]) направлена на афелий — дальнюю точку орбиты (см. ловушку в главе). При ε=0 (потенциал ровно 1/r) она неподвижна — орбита замкнута. Любое возмущение (ε≠0) заставляет A медленно вращаться, и орбита прецессирует — рисует «розетку»."
      legend={[
        { c: '#2a5e9e', t: 'частица' },
        { c: '#c19614', t: 'центр (фокус)' },
        { c: '#6b4290', t: 'след орбиты' },
        { c: '#b8581f', t: 'вектор A' },
      ]}
      steps={[
        <span key={0}>Синяя точка — частица в поле {"$\\ddot{\\mathbf r}=-k\\,\\mathbf r/r^{3+\\varepsilon}$"}, золотая — притягивающий центр в фокусе, фиолетовый след — пройденная орбита. Оранжевая стрелка из центра — вектор Рунге–Ленца {"$\\mathbf A=k\\hat{\\mathbf r}-[\\mathbf v\\times\\mathbf L]$"}, пересчитываемый на каждом кадре.</span>,
        <span key={1}>При {"$\\varepsilon=0$"} (потенциал ровно {"$1/r$"}) выполняется {"$d\\mathbf A/dt=0$"}: вектор лежит в плоскости орбиты вдоль большой оси (в этой конвенции — на афелий), а его длина пропорциональна эксцентриситету ({"$|\\mathbf A|=ke$"}). Неподвижный {"$\\mathbf A$"} — это фиксированная ориентация эллипса: орбита замкнута.</span>,
        <span key={2}>Слайдер {"$e$"} задаёт начальные условия — запуск из перигелия {"$r_p=a(1-e)$"} с поперечной скоростью. Чем больше {"$e$"}, тем вытянутее эллипс и длиннее стрелка {"$\\mathbf A$"}.</span>,
        <span key={3}>Слайдер {"$\\varepsilon$"} ломает закон {"$1/r$"}: {"$\\mathbf A$"} перестаёт сохраняться и медленно поворачивается — перигелий прецессирует, след рисует «розетку». Знак {"$\\varepsilon$"} задаёт направление прецессии. Именно так возмущения и поправки ОТО объясняют смещение перигелия Меркурия.</span>,
        <span key={4}>Следите за плашкой: модуль {"$|\\mathbf A|$"} при малом {"$\\varepsilon$"} меняется слабо — вращается направление вектора. «Скрытая симметрия» Кеплера и есть сохранение этого направления.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Орбита</h4>
          <Slider label="Эксцентриситет e" value={ecc} setValue={(v) => { setEcc(v); reset(v); }} min={0.1} max={0.85} step={0.01} />
          <Slider label="Возмущение ε" value={eps} setValue={setEps} min={-0.3} max={0.3} step={0.01} />
          <h4>Отображение</h4>
          <Toggle label="Вектор A" value={showA} setValue={setShowA} />
          <Toggle label="След орбиты" value={showTrail} setValue={setShowTrail} />
          <Toggle label="Время идёт" value={running} setValue={setRunning} />
          <div className="ctl-row" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6 }}>
            <div className="ctl-btn" onClick={() => reset(ecc)}>Перезапустить</div>
          </div>
          <div className="ctl-note">Покрутите ε от нуля — увидите, как A поворачивается и орбита перестаёт замыкаться.</div>
        </React.Fragment>
      }
    >
      <canvas ref={cvsRef} />
    </VizWrap>
  );
}

window.RungeLenzViz = RungeLenzViz;
