/* eslint-disable no-undef */
// =====================================================
// Задача 7(г) — двухатомная цепочка (m₁=1, m₂=ratio, k=1, a=1).
//   ω²± = (1/m₁+1/m₂) ± √((1/m₁+1/m₂)² − 4 sin²(q/2)/(m₁m₂)).
// Собственный вектор: B/A = (2k−m₁ω²)/(k(1+e^{−iqa})).
// Слева анимация атомов, справа две ветви + щель.
// =====================================================

function DiatomicChainViz() {
  const [q, setQ] = useState(1.0);
  const [m2, setM2] = useState(2.0);
  const [branch, setBranch] = useState('acoustic');
  const [running, setRunning] = useState(true);
  const tRef = useRef(0);
  const chainRef = useRef(null);

  const omega2 = (qq, branchName, mm2) => {
    const inv = 1 + 1 / mm2;
    const disc = Math.sqrt(Math.max(0, inv * inv - 4 * Math.sin(qq / 2) ** 2 / mm2));
    return branchName === 'optical' ? inv + disc : inv - disc;
  };

  // LEFT: animated chain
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
          const w2 = omega2(q, branch, m2), w = Math.sqrt(Math.max(0, w2));
          const num = 2 - w2;                       // 2k − m₁ω²
          const reBA = num / 2;
          const imBA = num * Math.sin(q) / (2 * (1 + Math.cos(q)) || 1e-9);
          const baMag = Math.hypot(reBA, imBA);
          const t = tRef.current;
          const cells = 8, margin = 36, a = (W - 2 * margin) / cells;
          const scale = a * 0.3 / Math.max(1, baMag);
          const y = H * 0.5;
          for (let n = 0; n < cells; n++) {
            const th = q * n - w * t;
            const u = scale * Math.cos(th);
            const v = scale * (reBA * Math.cos(th) - imBA * Math.sin(th));
            const x1 = margin + n * a + u;
            const x2 = margin + n * a + a / 2 + v;
            // bonds
            ctx.strokeStyle = 'rgba(60,55,40,0.3)'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
            if (n < cells - 1) { ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(margin + (n + 1) * a + scale * Math.cos(q * (n + 1) - w * t), y); ctx.stroke(); }
            // atom 1 (light, blue)
            ctx.fillStyle = '#2a5e9e'; ctx.beginPath(); ctx.arc(x1, y, 9, 0, Math.PI * 2); ctx.fill();
            // atom 2 (heavy, red, size ~ mass)
            ctx.fillStyle = '#a8392c'; ctx.beginPath(); ctx.arc(x2, y, 9 + 4 * Math.min(1.5, m2 - 1), 0, Math.PI * 2); ctx.fill();
          }
          drawBadge(ctx, 12, 34, [{ text: `${branch === 'optical' ? 'оптическая' : 'акустическая'}: q=${q.toFixed(2)} ω=${w.toFixed(2)}`, color: branch === 'optical' ? '#b8581f' : '#1f8a76' }]);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[diatomic tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [q, m2, branch, running]);

  // RIGHT: two branches
  const dispRef = useCanvas((ctx, W, H) => {
    const wMax = Math.sqrt(2 * (1 + 1 / m2)) * 1.1;
    const T = makeTransform({ xMin: 0, xMax: Math.PI, yMin: 0, yMax: wMax, W, H, pad: 46 });
    drawAxes(ctx, T, { xLabel: 'q·a', yLabel: '', tickStep: Math.PI / 4, xTickFormatter: (x) => {
      const n = x / Math.PI; if (Math.abs(n) < 1e-3) return '0'; if (Math.abs(n - 0.5) < 1e-3) return 'π/2'; if (Math.abs(n - 1) < 1e-3) return 'π'; return '';
    } });
    const ac = [], op = [];
    for (let i = 0; i <= 200; i++) { const qq = (i / 200) * Math.PI; ac.push([qq, Math.sqrt(omega2(qq, 'acoustic', m2))]); op.push([qq, Math.sqrt(omega2(qq, 'optical', m2))]); }
    // gap band at zone edge
    const wAcEdge = Math.sqrt(omega2(Math.PI, 'acoustic', m2)), wOpEdge = Math.sqrt(omega2(Math.PI, 'optical', m2));
    ctx.save(); ctx.fillStyle = 'rgba(60,55,40,0.08)';
    ctx.fillRect(T.X(0), T.Y(wOpEdge), T.X(Math.PI) - T.X(0), T.Y(wAcEdge) - T.Y(wOpEdge)); ctx.restore();
    ctx.fillStyle = 'rgba(60,55,40,0.5)'; ctx.font = '11px JetBrains Mono, monospace'; ctx.textAlign = 'right';
    ctx.fillText('щель', T.X(Math.PI) - 6, (T.Y(wOpEdge) + T.Y(wAcEdge)) / 2);
    drawPath(ctx, T, ac, { color: '#1f8a76', lineWidth: 2.6 });
    drawPath(ctx, T, op, { color: '#b8581f', lineWidth: 2.6 });
    const w = Math.sqrt(omega2(q, branch, m2));
    drawDot(ctx, T, q, w, { color: '#fbf6e9', stroke: '#a8392c', r: 5.5, lineWidth: 2.2 });
  }, [q, m2, branch]);

  return (
    <div>
      <div className="viz-wrap viz-twin">
        <div className="viz-header">Двухатомная цепочка<span className="formula">ω²± = k(1/m₁+1/m₂) ± k√(…)</span></div>
        <div className="viz-twin-grid">
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Движение атомов</div>
            <canvas ref={chainRef} />
            <VizLegend items={[
              { c: '#2a5e9e', t: 'лёгкий атом m₁' },
              { c: '#a8392c', t: 'тяжёлый атом m₂' },
            ]} />
          </div>
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Две ветви спектра</div>
            <canvas ref={dispRef} />
            <VizLegend items={[
              { c: '#1f8a76', t: 'акустическая ω₋' },
              { c: '#b8581f', t: 'оптическая ω₊' },
              { c: '#a8392c', t: 'точка (q, ω)' },
            ]} />
          </div>
        </div>
        <div className="viz-controls viz-twin-controls">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <h4>Параметры</h4>
              <Slider label="Волновое число q·a" value={q} setValue={setQ} min={0.1} max={Math.PI - 0.02} step={0.01} />
              <Slider label="Отношение масс m₂/m₁" value={m2} setValue={setM2} min={1} max={4} step={0.05} />
            </div>
            <div>
              <h4>Ветвь</h4>
              <ButtonGroup value={branch} setValue={setBranch} columns={1}
                options={[{ value: 'acoustic', label: 'Акустическая (в фазе)' }, { value: 'optical', label: 'Оптическая (в противофазе)' }]} />
              <Toggle label="Время идёт" value={running} setValue={setRunning} />
            </div>
          </div>
          <div className="ctl-note" style={{ marginTop: 8 }}>При {"$m_2\\to m_1$"} щель закрывается — две ветви «складываются» в одноатомный закон.</div>
        </div>
      </div>
      <div className="viz-caption">
        В акустической моде соседние атомы движутся вместе (как звук в среде), в оптической — навстречу друг другу
        (центр масс ячейки почти неподвижен). Между максимумом акустической и минимумом оптической ветвей — запрещённая щель частот.
      </div>
      <VizSteps steps={[
        <span key={0}>Слева — цепочка с двумя атомами в ячейке: синий лёгкий {"$m_1$"} и красный тяжёлый {"$m_2$"} (его радиус растёт с массой). Справа — спектр: каждому волновому числу {"$q$"} отвечают две частоты, две ветви.</span>,
        <span key={1}>Вековое уравнение ячейки даёт {"$\\omega_\\pm^2=k\\big(\\tfrac1{m_1}+\\tfrac1{m_2}\\big)\\pm k\\sqrt{\\big(\\tfrac1{m_1}+\\tfrac1{m_2}\\big)^2-\\tfrac{4\\sin^2(qa/2)}{m_1m_2}}$"}. Кнопка «Ветвь» выбирает знак — точка перескакивает между кривыми, а отношение амплитуд {"$B/A$"} в анимации пересчитывается из собственного вектора.</span>,
        <span key={2}>Акустическая ветвь {"$\\omega_-$"} (зелёная): соседние атомы движутся в фазе, {"$\\omega\\to0$"} при {"$q\\to0$"} — это обычный звук. Оптическая {"$\\omega_+$"} (оранжевая): атомы в противофазе, центр масс ячейки почти неподвижен, частота конечна даже при {"$q=0$"}.</span>,
        <span key={3}>На краю зоны {"$q=\\pi/a$"} ветви не смыкаются: {"$\\omega_-=\\sqrt{2k/m_2}$"}, {"$\\omega_+=\\sqrt{2k/m_1}$"}. Серая полоса между ними — запрещённая щель: волны с такими частотами по цепочке не распространяются.</span>,
        <span key={4}>Слайдер {"$m_2/m_1$"} управляет шириной щели. При {"$m_2\\to m_1$"} щель закрывается, и две ветви складываются в одноатомный закон дисперсии задачи (в) — с вдвое более широкой зоной.</span>,
      ]} />
    </div>
  );
}

window.DiatomicChainViz = DiatomicChainViz;
