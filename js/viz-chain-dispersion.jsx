/* eslint-disable no-undef */
// =====================================================
// Задача 7(в) — одноатомная цепочка: дисперсия ω(q)=2√(k/m)|sin(qa/2)|.
// Слева: продольная бегущая волна по цепочке (анимация).
// Справа: ω(q) с фазовой (хорда) и групповой (касательная) скоростями.
// Единицы a=1, k/m=1 ⇒ ω=2 sin(q/2), v_гр=cos(q/2).
// =====================================================

function ChainDispersionViz() {
  const [q, setQ] = useState(1.2);
  const [N, setN] = useState(16);
  const [running, setRunning] = useState(true);
  const [showVel, setShowVel] = useState(true);
  const tRef = useRef(0);
  const chainRef = useRef(null);

  const omega = (qq) => 2 * Math.abs(Math.sin(qq / 2));

  // LEFT: animated longitudinal wave
  useEffect(() => {
    let raf = 0, lastT = performance.now(), alive = true;
    const tick = (now) => {
      if (!alive) return;
      try {
        const dt = Math.min(0.04, (now - lastT) / 1000); lastT = now;
        if (running) tRef.current += dt;
        const cvs = chainRef.current;
        if (cvs) {
          const { ctx, W, H } = setupCanvas(cvs);
          ctx.fillStyle = '#fbf6e9'; ctx.fillRect(0, 0, W, H);
          const w = omega(q), t = tRef.current;
          const n = Math.round(N);
          const margin = 40, span = W - 2 * margin, a = span / n;
          const amp = a * 0.42;
          const y = H * 0.5;
          // equilibrium ticks
          ctx.strokeStyle = 'rgba(60,55,40,0.15)'; ctx.lineWidth = 1;
          for (let j = 0; j < n; j++) { const ex = margin + j * a + a / 2; ctx.beginPath(); ctx.moveTo(ex, y - 26); ctx.lineTo(ex, y + 26); ctx.stroke(); }
          // beads (longitudinal displacement)
          for (let j = 0; j < n; j++) {
            const u = amp * Math.cos(q * j - w * t);
            const x = margin + j * a + a / 2 + u;
            const sn = (u / amp + 1) / 2; // color by displacement
            const hue = 210 - sn * 150;
            ctx.save(); ctx.shadowColor = `hsl(${hue},60%,45%)`; ctx.shadowBlur = 5;
            ctx.fillStyle = `hsl(${hue},60%,45%)`;
            ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          }
          drawBadge(ctx, 12, 34, [`q = ${q.toFixed(2)}/a   ω = ${w.toFixed(2)}`]);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[chain tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [q, N, running]);

  // RIGHT: dispersion curve (static, redraws on q / showVel)
  const dispRef = useCanvas((ctx, W, H) => {
    const T = makeTransform({ xMin: 0, xMax: Math.PI, yMin: 0, yMax: 2.2, W, H, pad: 46 });
    drawAxes(ctx, T, { xLabel: 'q·a', yLabel: '', tickStep: Math.PI / 4, xTickFormatter: (x) => {
      const n = x / Math.PI; if (Math.abs(n) < 1e-3) return '0';
      if (Math.abs(n - 0.25) < 1e-3) return 'π/4'; if (Math.abs(n - 0.5) < 1e-3) return 'π/2';
      if (Math.abs(n - 0.75) < 1e-3) return '3π/4'; if (Math.abs(n - 1) < 1e-3) return 'π'; return '';
    } });
    const curve = [];
    for (let i = 0; i <= 200; i++) { const qq = (i / 200) * Math.PI; curve.push([qq, omega(qq)]); }
    drawPath(ctx, T, curve, { color: '#2a5e9e', lineWidth: 2.6 });
    const w = omega(q), vgr = Math.cos(q / 2), vph = w / q;
    if (showVel) {
      // phase velocity = chord from origin
      drawArrowWorld(ctx, T, 0, 0, q, w, { color: '#1f8a76', lineWidth: 1.8, headSize: 8 });
      // group velocity = tangent
      const d = 0.7;
      drawArrowWorld(ctx, T, q - d, w - vgr * d, q + d, w + vgr * d, { color: '#b8581f', lineWidth: 1.8, headSize: 8 });
    }
    drawDot(ctx, T, q, w, { color: '#fbf6e9', stroke: '#a8392c', r: 5.5, lineWidth: 2.2 });
    drawBadge(ctx, 12, 34, [
      { text: `v_ф = ω/q = ${vph.toFixed(2)}`, color: '#1f8a76' },
      { text: `v_гр = dω/dq = ${vgr.toFixed(2)}`, color: '#b8581f' },
    ]);
  }, [q, showVel]);

  return (
    <div>
      <div className="viz-wrap viz-twin">
        <div className="viz-header">Цепочка: дисперсия<span className="formula">ω(q) = 2√(k/m) |sin(qa/2)|</span></div>
        <div className="viz-twin-grid">
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Бегущая волна</div>
            <canvas ref={chainRef} />
            <VizLegend items={[
              { c: 'hsl(60,60%,45%)', t: 'смещение вправо' },
              { c: 'hsl(210,60%,45%)', t: 'смещение влево' },
            ]} />
          </div>
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Закон дисперсии</div>
            <canvas ref={dispRef} />
            <VizLegend items={[
              { c: '#2a5e9e', t: 'ω(q)' },
              { c: '#1f8a76', t: 'хорда — v_ф' },
              { c: '#b8581f', t: 'касательная — v_гр' },
              { c: '#a8392c', t: 'точка (q, ω)' },
            ]} />
          </div>
        </div>
        <div className="viz-controls viz-twin-controls">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <h4>Волна</h4>
              <Slider label="Волновое число q·a" value={q} setValue={setQ} min={0.15} max={Math.PI - 0.02} step={0.01} />
              <Slider label="Число грузов N" value={N} setValue={setN} min={8} max={28} step={1} formatter={v => String(Math.round(v))} />
            </div>
            <div>
              <h4>Отображение</h4>
              <Toggle label="Время идёт" value={running} setValue={setRunning} />
              <Toggle label="Скорости v_ф, v_гр" value={showVel} setValue={setShowVel} />
              <div className="ctl-note">У края зоны {"$q=\\pi/a$"} групповая скорость {"$\\to0$"}: волна стоячая.</div>
            </div>
          </div>
        </div>
      </div>
      <div className="viz-caption">
        Зелёная стрелка — хорда из начала координат, её наклон есть фазовая скорость {"$v_\\text{ф}=\\omega/q$"};
        оранжевая — касательная, наклон есть групповая {"$v_\\text{гр}=d\\omega/dq$"}. При больших q они заметно различаются.
      </div>
      <VizSteps steps={[
        <span key={0}>Слева — цепочка одинаковых грузов: каждый смещается вдоль цепочки по {"$u_j=A\\cos(qja-\\omega t)$"}, цвет кодирует знак смещения, поэтому видно, как сжатия и разрежения бегут вправо. Справа — закон дисперсии {"$\\omega(q)$"} с рабочей точкой.</span>,
        <span key={1}>Подстановка бегущей волны {"$x_j=A\\,e^{i(qja-\\omega t)}$"} в уравнения Ньютона даёт {"$\\omega(q)=2\\sqrt{k/m}\\,|\\sin(qa/2)|$"} — синюю кривую (здесь {"$k/m=1$"}, {"$a=1$"}).</span>,
        <span key={2}>Слайдер {"$q\\cdot a$"} двигает красную точку по кривой; частота {"$\\omega$"} читается с кривой и задаёт скорость анимации слева. Слайдер N меняет лишь число нарисованных грузов.</span>,
        <span key={3}>Зелёная хорда из начала координат имеет наклон {"$v_\\text{ф}=\\omega/q$"}, оранжевая касательная — {"$v_\\text{гр}=d\\omega/dq=\\cos(qa/2)$"}. При {"$q\\to0$"} обе совпадают: длинные волны не чувствуют дискретности — цепочка ведёт себя как сплошная среда (звук без дисперсии).</span>,
        <span key={4}>У края зоны {"$q\\to\\pi/a$"} касательная горизонтальна: {"$v_\\text{гр}\\to0$"}, соседние грузы колеблются в противофазе — волна стоячая, энергия не переносится.</span>,
      ]} />
    </div>
  );
}

window.ChainDispersionViz = ChainDispersionViz;
