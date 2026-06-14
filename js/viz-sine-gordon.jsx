/* eslint-disable no-undef */
// =====================================================
// Задача 12(а,д) — кинк sine-Gordon и двойная яма φ⁴.
//   кинк: φ(x,t)=4·arctan(exp((x−vt)/√(1−v²))), бежит со скоростью v<1;
//   φ⁴: V(φ)=¼(φ²−1)², два вакуума, кинк φ=tanh(x/√2);
//   цепочка маятников — механическая модель (2π-перекрут).
// =====================================================

function SineGordonViz() {
  const [mode, setMode] = useState('kink');
  const [v, setV] = useState(0.5);
  const [running, setRunning] = useState(true);
  const tRef = useRef(0);
  const cvsRef = useRef(null);

  useEffect(() => {
    let raf = 0, lastT = performance.now(), alive = true;
    const tick = (now) => {
      if (!alive) return;
      try {
        const dt = Math.min(0.04, (now - lastT) / 1000); lastT = now;
        if (running) tRef.current += dt;
        const cvs = cvsRef.current;
        if (cvs) {
          const { ctx, W, H } = setupCanvas(cvs);
          ctx.fillStyle = '#fbf6e9'; ctx.fillRect(0, 0, W, H);
          const gamma = 1 / Math.sqrt(Math.max(1e-3, 1 - v * v));
          const xc = ((v * tRef.current + 10) % 20) - 10; // wrap in [-10,10]
          const kink = (x) => 4 * Math.atan(Math.exp((x - xc) * gamma));

          if (mode === 'kink') {
            const T = makeTransform({ xMin: -10, xMax: 10, yMin: -0.5, yMax: 2 * Math.PI + 0.5, W, H, pad: 44 });
            drawAxes(ctx, T, { xLabel: 'x', yLabel: 'φ', tickStep: 5, yTickFormatter: (y) => { const n = y / Math.PI; if (Math.abs(n) < 1e-3) return '0'; if (Math.abs(n - 1) < 1e-3) return 'π'; if (Math.abs(n - 2) < 1e-3) return '2π'; return ''; } });
            const pts = []; for (let i = 0; i <= 400; i++) { const x = -10 + 20 * i / 400; pts.push([x, kink(x)]); }
            drawPath(ctx, T, pts, { color: '#2a5e9e', lineWidth: 3 });
            drawDot(ctx, T, xc, Math.PI, { color: '#b8581f', stroke: '#1c1810', r: 5, lineWidth: 1.6 });
            drawBadge(ctx, 40, 10, [`кинк: 0 → 2π,  v=${v.toFixed(2)},  γ=${gamma.toFixed(2)}`]);
          } else if (mode === 'phi4') {
            const T = makeTransform({ xMin: -2, xMax: 2, yMin: -0.2, yMax: 1.3, W, H, pad: 44 });
            drawAxes(ctx, T, { xLabel: 'φ', yLabel: 'V', tickStep: 1 });
            const pts = []; for (let i = 0; i <= 300; i++) { const f = -2 + 4 * i / 300; pts.push([f, 0.25 * (f * f - 1) ** 2]); }
            drawPath(ctx, T, pts, { color: '#2a5e9e', lineWidth: 2.6 });
            drawDot(ctx, T, -1, 0, { color: '#fbf6e9', stroke: '#1f8a76', r: 6, lineWidth: 2.4 });
            drawDot(ctx, T, 1, 0, { color: '#fbf6e9', stroke: '#1f8a76', r: 6, lineWidth: 2.4 });
            ctx.fillStyle = 'rgba(60,55,40,0.8)'; ctx.font = '12px Source Serif Pro, serif'; ctx.textAlign = 'center';
            ctx.fillText('два вакуума φ = ±1', T.X(0), T.Y(1.15));
            ctx.fillText('кинк соединяет их: φ(x)=tanh(x/√2)', T.X(0), T.Y(1.0));
          } else {
            // chain of pendula
            const N = 34, margin = 40, span = W - 2 * margin, dx = span / (N - 1);
            const y = H * 0.52, rod = Math.min(34, dx * 0.9);
            ctx.strokeStyle = 'rgba(60,55,40,0.25)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(margin, y); ctx.lineTo(W - margin, y); ctx.stroke();
            for (let j = 0; j < N; j++) {
              const x = -10 + 20 * j / (N - 1);
              const th = kink(x); // 0..2π twist
              const bx = margin + j * dx, by = y;
              const ex = bx + rod * Math.sin(th), ey = by - rod * Math.cos(th);
              ctx.strokeStyle = '#564f43'; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
              const sn = th / (2 * Math.PI);
              ctx.fillStyle = `hsl(${210 - sn * 150},60%,48%)`;
              ctx.beginPath(); ctx.arc(ex, ey, 5, 0, Math.PI * 2); ctx.fill();
            }
            drawBadge(ctx, 12, 12, ['цепочка: 2π-перекрут бежит как солитон']);
          }
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[sg tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [mode, v, running]);

  return (
    <VizWrap
      title="Sine-Gordon и φ⁴"
      formula="□φ − sin φ = 0"
      captionUnder="Кинк — топологический солитон: устойчивый перепад поля, который движется не расплываясь и испытывает лоренцево сжатие. У φ⁴ кинк соединяет два вакуума двойной ямы. Механически это бегущий 2π-перекрут цепочки связанных маятников."
      legend={[
        { c: '#2a5e9e', t: 'профиль φ(x) / потенциал V(φ)' },
        { c: '#b8581f', t: 'центр кинка (φ = π)' },
        { c: '#1f8a76', t: 'вакуумы φ = ±1 (режим φ⁴)' },
      ]}
      steps={[
        <span key={0}>Три режима. «Кинк»: синяя кривая — профиль поля {"$\\varphi(x)$"}, бегущий вправо; оранжевая точка — центр кинка, где {"$\\varphi=\\pi$"}. «Двойная яма»: потенциал {"$V(\\varphi)$"} модели {"$\\varphi^4$"}. «Цепочка»: механическая модель из маятников.</span>,
        <span key={1}>За картинкой — уравнение sine-Gordon {"$\\Box\\varphi-\\sin\\varphi=0$"} (из лагранжиана {"$\\mathcal L=\\tfrac12\\varphi\\,\\Box\\varphi+\\cos\\varphi$"}). У него есть точное решение-кинк {"$\\varphi=4\\arctan e^{(x-vt)/\\sqrt{1-v^2}}$"}: устойчивый перепад {"$0\\to2\\pi$"} между соседними вакуумами {"$\\cos\\varphi$"}.</span>,
        <span key={2}>Слайдер {"$v$"} — скорость кинка (в долях скорости света теории). Уравнение лоренц-инвариантно, поэтому кинк ведёт себя как релятивистская частица: при разгоне его ширина сжимается в {"$\\gamma=1/\\sqrt{1-v^2}$"} раз — следите за числом {"$\\gamma$"} на плашке и крутизной ступеньки.</span>,
        <span key={3}>Режим {"$\\varphi^4$"}: потенциал {"$V=\\tfrac14(\\varphi^2-1)^2$"} имеет два вакуума {"$\\varphi=\\pm1$"} (бирюзовые точки). Кинк {"$\\varphi=\\operatorname{th}(x/\\sqrt2)$"} соединяет их; распасться он не может — пришлось бы перевалить целую полупрямую поля через горб потенциала (топологический заряд).</span>,
        <span key={4}>Режим «Цепочка»: маятники на общей упругой оси — механическая реализация sine-Gordon. Кинк здесь — {"$2\\pi$"}-перекрут: волна полного оборота бежит по цепочке, не расплываясь; цвет грузика кодирует угол поворота.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Что показать</h4>
          <ButtonGroup value={mode} setValue={setMode} columns={1}
            options={[
              { value: 'kink', label: 'Кинк sine-Gordon' },
              { value: 'phi4', label: 'Двойная яма φ⁴' },
              { value: 'chain', label: 'Цепочка маятников' },
            ]} />
          {mode !== 'phi4' ? <React.Fragment><h4>Скорость</h4><Slider label="v (доля c)" value={v} setValue={setV} min={0} max={0.92} step={0.01} /></React.Fragment> : null}
          <Toggle label="Время идёт" value={running} setValue={setRunning} />
          <div className="ctl-note">Увеличивайте {"$v$"} — кинк сжимается по {"$x$"} (релятивистский эффект).</div>
        </React.Fragment>
      }
    >
      <canvas ref={cvsRef} />
    </VizWrap>
  );
}

window.SineGordonViz = SineGordonViz;
