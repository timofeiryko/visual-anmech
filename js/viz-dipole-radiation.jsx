/* eslint-disable no-undef */
// =====================================================
// Задача 19 — диаграмма дипольного излучения dI/dΩ ∝ sin²θ.
//   Колеблющийся диполь не излучает вдоль своей оси и максимально — поперёк.
//   Анимация: расходящиеся волновые фронты с яркостью ∝ sin²(угол от оси диполя).
// =====================================================

function DipoleRadiationViz() {
  const [psi, setPsi] = useState(Math.PI / 2); // ось диполя (от оси x)
  const [running, setRunning] = useState(true);
  const tRef = useRef(0);
  const cvsRef = useRef(null);

  useEffect(() => {
    let raf = 0, lastT = performance.now(), alive = true;
    const spacing = 0.34, speed = 0.5, nRings = 6;
    const tick = (now) => {
      if (!alive) return;
      try {
        const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
        if (running) tRef.current += dt;
        const t = tRef.current;
        const cvs = cvsRef.current;
        if (cvs) {
          const { ctx, W, H } = setupCanvas(cvs);
          const lim = 1.25;
          const T = makeTransform({ xMin: -lim, xMax: lim, yMin: -lim, yMax: lim, W, H, pad: 22 });
          drawAxes(ctx, T, { xLabel: '', yLabel: '', tickStep: 0.5, showTicks: false });

          // диаграмма направленности: лепестки ρ(φ)=sin²(φ−ψ)
          const lobe = [];
          for (let i = 0; i <= 240; i++) {
            const ph = (i / 240) * 2 * Math.PI;
            const r = Math.sin(ph - psi) ** 2;
            lobe.push([r * Math.cos(ph), r * Math.sin(ph)]);
          }
          ctx.save();
          ctx.beginPath();
          lobe.forEach((p, i) => { const X = T.X(p[0]), Y = T.Y(p[1]); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
          ctx.closePath();
          ctx.fillStyle = 'rgba(184,88,31,0.13)'; ctx.fill();
          ctx.strokeStyle = 'rgba(184,88,31,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.restore();

          // расходящиеся волновые фронты, яркость ∝ sin²(φ−ψ)
          const off = (t * speed) % spacing;
          for (let k = 0; k < nRings; k++) {
            const R = off + k * spacing + 0.12;
            if (R > lim * 1.45) continue;
            const fade = Math.max(0, 1 - R / (lim * 1.45));
            const seg = 90;
            for (let i = 0; i < seg; i++) {
              const ph = (i / seg) * 2 * Math.PI;
              const ph2 = ((i + 1) / seg) * 2 * Math.PI;
              const a = Math.sin(ph - psi) ** 2;
              ctx.strokeStyle = `rgba(42,94,158,${0.5 * a * fade})`;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(T.X(R * Math.cos(ph)), T.Y(R * Math.sin(ph)));
              ctx.lineTo(T.X(R * Math.cos(ph2)), T.Y(R * Math.sin(ph2)));
              ctx.stroke();
            }
          }

          // диполь: двойная стрелка вдоль ψ, длина ∝ cos ωt
          const amp = 0.34 * Math.cos(6 * t);
          const ux = Math.cos(psi), uy = Math.sin(psi);
          drawArrowWorld(ctx, T, 0, 0, amp * ux, amp * uy, { color: '#a8392c', lineWidth: 3, headSize: 10 });
          drawArrowWorld(ctx, T, 0, 0, -amp * ux, -amp * uy, { color: '#a8392c', lineWidth: 3, headSize: 10 });
          // ось диполя пунктиром
          ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(168,57,44,0.45)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(T.X(-lim * ux), T.Y(-lim * uy)); ctx.lineTo(T.X(lim * ux), T.Y(lim * uy)); ctx.stroke(); ctx.restore();

          drawBadge(ctx, 12, 12, [
            { text: 'dI/dΩ ∝ sin²θ', color: '#b8581f' },
            'нет излучения вдоль оси, максимум поперёк',
          ]);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[dipole-rad tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [psi, running]);

  return (
    <VizWrap
      title="Диаграмма дипольного излучения"
      formula="dI/dΩ = (d̈²/4πc³) sin²θ"
      captionUnder="Красная двойная стрелка — колеблющийся диполь (пунктир — его ось). Оранжевый контур — диаграмма направленности sin²θ: «бублик» (тор) без излучения вдоль оси и с максимумом в перпендикулярной плоскости. Синие расходящиеся фронты ярче там, где излучение сильнее. Поверните диполь — диаграмма поворачивается вместе с ним."
      legend={[
        { c: '#a8392c', t: 'диполь d(t)' },
        { c: '#b8581f', t: 'диаграмма sin²θ' },
        { c: '#2a5e9e', t: 'волновые фронты' },
      ]}
      steps={[
        <span key={0}>Гармонически колеблющийся диполь {"$\\mathbf d(t)=\\mathbf d_0\\cos\\omega t$"} (красная стрелка) излучает электромагнитные волны. В <a href="#z2-intro-radiation">волновой зоне</a> поле {"$\\mathbf E\\propto[\\,[\\ddot{\\mathbf d}\\times\\mathbf n]\\times\\mathbf n\\,]$"} — это поперечная к лучу {"$\\mathbf n$"} проекция ускорения диполя.</span>,
        <span key={1}>Мощность в телесный угол: {"$dI/d\\Omega=\\dfrac{\\ddot{\\mathbf d}^2}{4\\pi c^3}\\sin^2\\theta$"}, где {"$\\theta$"} — угол между лучом и осью диполя. Множитель {"$\\sin^2\\theta$"} — это и есть оранжевый контур: длина радиуса в направлении {"$\\varphi$"} равна {"$\\sin^2(\\varphi-\\psi)$"}.</span>,
        <span key={2}>Вдоль оси ({"$\\theta=0$"}) {"$\\sin^2\\theta=0$"} — излучения нет: ускорение заряда направлено прямо на наблюдателя, поперечной компоненты поля нет. Поперёк ({"$\\theta=\\pi/2$"}) — максимум. В 3D картинка осесимметрична — получается тор («бублик»).</span>,
        <span key={3}>Синие фронты расходятся со скоростью {"$c$"}; их яркость в каждом направлении взята {"$\\propto\\sin^2\\theta$"} — видно, что энергия течёт в основном вбок. Полная мощность — интеграл по сфере: {"$I=\\dfrac{2}{3c^3}\\ddot{\\mathbf d}^2$"} (формула Лармора), множитель {"$2/3=\\langle\\sin^2\\theta\\rangle\\cdot$"} (телесный угол).</span>,
        <span key={4}>Поверните диполь слайдером — вся диаграмма жёстко поворачивается за ним: направление «молчания» всегда вдоль оси. Это ключ к задаче 21 (диполь над зеркалом) и к поляризации излучения (вектор {"$\\mathbf e$"} лежит в плоскости {"$\\mathbf n,\\ddot{\\mathbf d}$"}).</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Диполь</h4>
          <Slider label="Наклон оси ψ" value={psi} setValue={setPsi} min={0} max={Math.PI} step={0.01}
            formatter={(v) => `${Math.round(v * 180 / Math.PI)}°`} />
          <Toggle label="Время идёт" value={running} setValue={setRunning} />
          <div className="ctl-note">Луч вдоль оси диполя всегда тёмный (нет излучения), перпендикулярный — самый яркий.</div>
        </React.Fragment>
      }
    >
      <canvas ref={cvsRef} />
    </VizWrap>
  );
}

window.DipoleRadiationViz = DipoleRadiationViz;
