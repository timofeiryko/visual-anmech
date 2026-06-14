/* eslint-disable no-undef */
// =====================================================
// Задача 7(а,б) — нормальные моды цепочки из 2 и 3 грузов (k/m = 1).
// Анимация: x_j(t) = X_j + amp·a_j·cos(ω_n t).
// =====================================================

const NM_SYSTEMS = {
  three: {
    label: '3 груза', n: 3, wall: false,
    modes: [
      { w: 1, a: [1, 0, -1], name: 'ω = √(k/m),  форма (1, 0, −1)' },
      { w: Math.sqrt(3), a: [1, -2, 1], name: 'ω = √(3k/m),  форма (1, −2, 1)' },
    ],
  },
  two: {
    label: '2 груза у стены', n: 2, wall: true,
    modes: [
      { w: Math.sqrt((3 - Math.sqrt(5)) / 2), a: [1, 1.618], name: 'мягкая мода, грузы в фазе' },
      { w: Math.sqrt((3 + Math.sqrt(5)) / 2), a: [1, -0.618], name: 'жёсткая мода, в противофазе' },
    ],
  },
};

function nmSpring(ctx, x1, x2, y, coils, amp) {
  ctx.beginPath(); ctx.moveTo(x1, y);
  const dx = x2 - x1, segs = coils * 2;
  ctx.lineTo(x1 + dx * 0.12, y);
  for (let i = 1; i < segs; i++) { const t = 0.12 + 0.76 * (i / segs); ctx.lineTo(x1 + dx * t, y + (i % 2 ? -amp : amp)); }
  ctx.lineTo(x1 + dx * 0.88, y); ctx.lineTo(x2, y); ctx.stroke();
}

function NormalModesViz() {
  const [sys, setSys] = useState('three');
  const [modeIdx, setModeIdx] = useState(0);
  const [amp, setAmp] = useState(0.6);
  const [running, setRunning] = useState(true);
  const tRef = useRef(0);
  const cvsRef = useRef(null);

  const system = NM_SYSTEMS[sys];
  const mode = system.modes[Math.min(modeIdx, system.modes.length - 1)];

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
          const sObj = NM_SYSTEMS[sys];
          const m = sObj.modes[Math.min(modeIdx, sObj.modes.length - 1)];
          const n = sObj.n;
          const phase = m.w * tRef.current;
          const amax = Math.max(...m.a.map(Math.abs)) || 1;
          const y = H * 0.5;
          const spacing = Math.min(W * 0.7 / (n + (sObj.wall ? 0.5 : 1)), 150);
          const x0 = W / 2 - spacing * (n - 1) / 2 - (sObj.wall ? spacing * 0.5 : 0);
          const px = (j) => x0 + (sObj.wall ? spacing * 0.5 : 0) + j * spacing + amp * spacing * 0.45 * (m.a[j] / amax) * Math.cos(phase);

          // wall
          ctx.strokeStyle = '#564f43'; ctx.lineWidth = 2;
          if (sObj.wall) {
            const wx = x0;
            ctx.fillStyle = 'rgba(60,55,40,0.5)';
            ctx.fillRect(wx - 8, y - 40, 8, 80);
            ctx.strokeStyle = '#3d8a4c'; ctx.lineWidth = 2;
            nmSpring(ctx, wx, px(0), y, 6, 8);
          }
          // springs between masses
          ctx.strokeStyle = '#3d8a4c'; ctx.lineWidth = 2;
          for (let j = 0; j < n - 1; j++) nmSpring(ctx, px(j), px(j + 1), y, 7, 8);
          // equilibrium ticks
          ctx.strokeStyle = 'rgba(60,55,40,0.2)'; ctx.setLineDash([2, 3]); ctx.lineWidth = 1;
          for (let j = 0; j < n; j++) { const ex = x0 + (sObj.wall ? spacing * 0.5 : 0) + j * spacing; ctx.beginPath(); ctx.moveTo(ex, y - 36); ctx.lineTo(ex, y + 36); ctx.stroke(); }
          ctx.setLineDash([]);
          // masses
          for (let j = 0; j < n; j++) {
            const x = px(j);
            ctx.save(); ctx.shadowColor = '#2a5e9e'; ctx.shadowBlur = 6;
            ctx.fillStyle = '#2a5e9e'; ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(String(j + 1), x, y);
          }
          // labels
          ctx.textBaseline = 'alphabetic';
          drawBadge(ctx, 12, 12, [m.name]);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[modes tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [sys, modeIdx, amp, running]);

  return (
    <VizWrap
      title="Нормальные моды"
      formula="(K − ω²M) a = 0"
      captionUnder="В нормальной моде все грузы колеблются на одной частоте с фиксированными отношениями амплитуд (форма моды). Любое движение — суперпозиция таких мод."
      legend={[
        { c: '#2a5e9e', t: 'грузы m' },
        { c: '#3d8a4c', t: 'пружины k' },
        { c: 'rgba(60,55,40,0.2)', t: 'пунктир — равновесие' },
      ]}
      steps={[
        <span key={0}>Синие круги — грузы массой {"$m$"}, зелёные зигзаги — пружины жёсткостью {"$k$"}, пунктир — положения равновесия. Каждый груз движется как {"$x_j(t)=X_j+\\mathrm{amp}\\cdot a_j\\cos\\omega_n t$"}: все — на одной частоте {"$\\omega_n$"}.</span>,
        <span key={1}>За картинкой — задача на собственные значения {"$(K-\\omega^2M)\\,\\mathbf a=0$"}: корни векового уравнения {"$\\det(K-\\omega^2M)=0$"} дают частоты {"$\\omega_n$"}, а собственные векторы {"$\\mathbf a_n$"} — формы мод, т.е. фиксированные отношения амплитуд грузов.</span>,
        <span key={2}>Три груза на двух пружинах: {"$\\omega=\\sqrt{k/m}$"} с формой {"$(1,0,-1)$"} — края в противофазе, центр стоит; {"$\\omega=\\sqrt{3k/m}$"} с формой {"$(1,-2,1)$"} — центр против краёв с удвоенной амплитудой. Нулевая мода {"$(1,1,1)$"} (сдвиг как целого, {"$\\omega=0$"}) не показана — это не колебание.</span>,
        <span key={3}>Два груза у стены: {"$\\omega^2=\\tfrac{k}{m}\\big(\\tfrac32\\pm\\tfrac{\\sqrt5}{2}\\big)$"} — мягкая мода (грузы в фазе) и жёсткая (в противофазе).</span>,
        <span key={4}>Кнопка «Мода» выбирает пару {"$(\\omega_n,\\mathbf a_n)$"}; слайдер «Амплитуда» лишь масштабирует отклонения — отношения {"$a_j$"} (форма моды) от него не зависят. Сравните отклонения грузов от пунктира с числами в форме моды.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Система</h4>
          <ButtonGroup value={sys} setValue={(v) => { setSys(v); setModeIdx(0); }} columns={1}
            options={Object.keys(NM_SYSTEMS).map(k => ({ value: k, label: NM_SYSTEMS[k].label }))} />
          <h4>Мода</h4>
          <ButtonGroup value={modeIdx} setValue={setModeIdx} columns={1}
            options={system.modes.map((mm, i) => ({ value: i, label: mm.name }))} />
          <h4>Отображение</h4>
          <Slider label="Амплитуда" value={amp} setValue={setAmp} min={0.1} max={1} step={0.02} />
          <Toggle label="Время идёт" value={running} setValue={setRunning} />
        </React.Fragment>
      }
    >
      <canvas ref={cvsRef} />
    </VizWrap>
  );
}

window.NormalModesViz = NormalModesViz;
