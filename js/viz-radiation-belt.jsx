/* eslint-disable no-undef */
// =====================================================
// Задача 11 — захват в дипольном поле. Меридиональная плоскость.
//   Силовая линия r=L cos²λ;  B(λ)=√(1+3sin²λ)/cos⁶λ (норм. на экватор).
//   Зеркало: B(λ_m)=1/sin²α_экв.  Земля r=1 ⇒ λ_E=acos(√(1/L)).
// =====================================================

function beltB(lat) { const s = Math.sin(lat); return Math.sqrt(1 + 3 * s * s) / Math.pow(Math.cos(lat), 6); }
function mirrorLat(alphaDeg) {
  const Bm = 1 / Math.pow(Math.sin(alphaDeg * Math.PI / 180), 2);
  let lo = 0, hi = 1.5; // up to ~86°
  for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (beltB(mid) < Bm) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

function RadiationBeltViz() {
  const [L, setL] = useState(4);
  const [alpha, setAlpha] = useState(35);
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
          const T = makeTransform({ xMin: -1, xMax: 6.6, yMin: -3.6, yMax: 3.6, W, H, pad: 30 });
          drawAxes(ctx, T, { xLabel: 'экв. →', yLabel: '', tickStep: 1, showTicks: false, showGrid: false });

          // dipole field lines for several L
          const lineFor = (LL) => {
            const lamE = Math.acos(Math.sqrt(Math.min(0.999, 1 / LL)));
            const pts = [];
            for (let i = 0; i <= 120; i++) { const lat = -lamE + 2 * lamE * i / 120; const r = LL * Math.cos(lat) ** 2; pts.push([r * Math.cos(lat), r * Math.sin(lat)]); }
            return pts;
          };
          [2, 3, 4, 5, 6].forEach(LL => { if (LL !== Math.round(L)) drawPath(ctx, T, lineFor(LL), { color: 'rgba(60,55,40,0.16)', lineWidth: 1 }); });
          drawPath(ctx, T, lineFor(L), { color: '#2a5e9e', lineWidth: 2.2 });

          // Earth
          ctx.save(); ctx.fillStyle = '#3d8a4c'; ctx.strokeStyle = '#1c1810'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(T.X(0), T.Y(0), T.dxToPx(1), 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();

          const lamE = Math.acos(Math.sqrt(Math.min(0.999, 1 / L)));
          let lamM = mirrorLat(alpha);
          const lost = lamM >= lamE;
          if (lost) lamM = lamE;

          // mirror-point markers
          [-1, 1].forEach(sgn => {
            const lat = sgn * lamM; const r = L * Math.cos(lat) ** 2;
            const px = r * Math.cos(lat), py = r * Math.sin(lat);
            ctx.strokeStyle = lost ? '#a8392c' : '#b8581f'; ctx.lineWidth = 2.4;
            const X = T.X(px), Y = T.Y(py), rr = 6;
            ctx.beginPath(); ctx.moveTo(X - rr, Y - rr); ctx.lineTo(X + rr, Y + rr); ctx.moveTo(X + rr, Y - rr); ctx.lineTo(X - rr, Y + rr); ctx.stroke();
          });

          // bouncing particle
          const lat = lamM * Math.sin(2 * Math.PI * tRef.current / 4);
          const r = L * Math.cos(lat) ** 2;
          const px = r * Math.cos(lat), py = r * Math.sin(lat);
          // small gyration
          const gphi = tRef.current * 9;
          const gx = px + 0.12 * Math.cos(gphi), gy = py + 0.12 * Math.sin(gphi);
          ctx.save(); ctx.shadowColor = '#a8407d'; ctx.shadowBlur = 8; ctx.fillStyle = '#a8407d';
          ctx.beginPath(); ctx.arc(T.X(gx), T.Y(gy), 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();

          const rlines = [`L = ${L.toFixed(1)}   α = ${alpha}°   λ_m = ${(lamM * 180 / Math.PI).toFixed(0)}°`];
          if (lost) rlines.push({ text: 'зеркало под поверхностью → конус потерь!', color: '#a8392c' });
          drawBadge(ctx, 12, 12, rlines);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[belt tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [L, alpha, running]);

  return (
    <VizWrap
      title="Захват в дипольном поле Земли"
      formula="r = L cos²λ,  зеркало при B = B_экв/sin²α"
      captionUnder="Частица навивается на силовую линию и отражается у полюсов там, где поле достигает зеркального значения (крестики). Чем меньше экваториальный питч-угол α, тем ближе к полюсам зеркала; если они уходят под поверхность — частица попадает в атмосферу (конус потерь)."
      legend={[
        { c: '#2a5e9e', t: 'силовая линия r = L cos²λ' },
        { c: '#a8407d', t: 'частица (отскоки + гирация)' },
        { c: '#b8581f', t: 'зеркальные точки' },
        { c: '#3d8a4c', t: 'Земля' },
      ]}
      steps={[
        <span key={0}>Меридиональный срез дипольного поля Земли (зелёный круг — планета). Синяя кривая — выбранная силовая линия {"$r=L\\cos^2\\lambda$"} ({"$\\lambda$"} — широта), серые — соседние L-оболочки. Розовая точка — частица: она навивается на линию (мелкая гирация) и бегает вдоль неё.</span>,
        <span key={1}>Вдоль линии поле быстро растёт к полюсам: {"$B(\\lambda)=\\dfrac{B_{\\text{экв}}}{\\cos^6\\lambda}\\sqrt{1+3\\sin^2\\lambda}$"}. Диполь — естественная магнитная ловушка: на концах линии «пробки» сильного поля.</span>,
        <span key={2}>Сохраняются {"$\\mu=p_\\perp^2/2mB$"} и энергия, поэтому {"$\\sin^2\\alpha/B=\\text{const}$"}. Частица отражается там, где {"$\\sin\\alpha\\to1$"}: {"$B_{\\text{зерк}}=B_{\\text{экв}}/\\sin^2\\alpha_{\\text{экв}}$"} — это и есть оранжевые крестики на широте {"$\\lambda_m$"}.</span>,
        <span key={3}>Слайдер L выбирает оболочку (расстояние линии от центра на экваторе, в радиусах Земли), слайдер {"$\\alpha$"} — экваториальный питч-угол. Чем меньше {"$\\alpha$"}, тем больше нужно {"$B_{\\text{зерк}}$"} и тем дальше к полюсам уезжают зеркала.</span>,
        <span key={4}>Линия упирается в Землю на широте {"$\\lambda_E=\\arccos\\sqrt{1/L}$"}. Если {"$\\lambda_m\\ge\\lambda_E$"}, зеркало оказалось бы под поверхностью: крестики краснеют, частица высыпается в атмосферу — она внутри конуса потерь.</span>,
        <span key={5}>Вдобавок к отскокам градиентный дрейф (см. задачу 10) медленно уносит частицу вокруг Земли — захваченные частицы образуют радиационные пояса Ван Аллена и кольцевой ток.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Орбита</h4>
          <Slider label="L-оболочка" value={L} setValue={setL} min={1.6} max={6} step={0.1} />
          <Slider label="Питч-угол α (°)" value={alpha} setValue={setAlpha} min={5} max={90} step={1} formatter={v => String(Math.round(v))} />
          <Toggle label="Время идёт" value={running} setValue={setRunning} />
          <div className="ctl-note">Уменьшайте α — зеркальные точки уходят к полюсам. На малых α частица теряется в атмосфере.</div>
        </React.Fragment>
      }
    >
      <canvas ref={cvsRef} />
    </VizWrap>
  );
}

window.RadiationBeltViz = RadiationBeltViz;
