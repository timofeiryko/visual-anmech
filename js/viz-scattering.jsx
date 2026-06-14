/* eslint-disable no-undef */
// =====================================================
// Задача 28 — рассеяние.
//   (а) Твёрдая сфера: геометрический отскок, dσ=(R²/4)dΩ изотропно, σ=πR².
//   (б) Осциллятор с затуханием: σ(ω)=(8π/3)r₀²·ω⁴/((ω₀²−ω²)²+γ²ω²) — Рэлей, резонанс, Томсон.
// =====================================================

function ScatteringViz() {
  const [mode, setMode] = useState('sphere');
  const [g, setG] = useState(0.25); // затухание γ (в ед. ω₀)

  const canvasRef = useCanvas((ctx, W, H) => {
    if (mode === 'sphere') {
      const lim = 1.3;
      const T = makeTransform({ xMin: -lim, xMax: lim, yMin: -lim, yMax: lim, W, H, pad: 24 });
      drawAxes(ctx, T, { xLabel: '', yLabel: '', tickStep: 0.5, showTicks: false });
      const R = 0.62;
      // сфера
      ctx.save(); ctx.fillStyle = 'rgba(60,55,40,0.12)'; ctx.strokeStyle = '#3c3728'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(T.X(0), T.Y(0), T.X(R) - T.X(0), 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
      // параллельные лучи слева
      const ys = [-0.92, -0.7, -0.58, -0.48, -0.26, -0.05, 0.05, 0.26, 0.48, 0.58, 0.7, 0.92];
      for (const y0 of ys) {
        const x0 = -lim;
        if (Math.abs(y0) >= R) {
          drawPath(ctx, T, [[x0, y0], [lim, y0]], { color: 'rgba(42,94,158,0.35)', lineWidth: 1.4, clip: true });
          continue;
        }
        const xh = -Math.sqrt(R * R - y0 * y0), yh = y0; // первая точка попадания
        // падающий луч
        drawPath(ctx, T, [[x0, y0], [xh, yh]], { color: '#2a5e9e', lineWidth: 1.6, clip: true });
        // отражение: r = d − 2(d·n)n, d=(1,0), n=(xh,yh)/R
        const nx = xh / R, ny = yh / R;
        const dot = 1 * nx;
        const rx = 1 - 2 * dot * nx, ry = -2 * dot * ny;
        const L = 1.4;
        drawPath(ctx, T, [[xh, yh], [xh + L * rx, yh + L * ry]], { color: '#b8581f', lineWidth: 1.6, clip: true });
      }
      drawBadge(ctx, 12, 12, [
        { text: 'dσ/dΩ = R²/4 (изотропно)', color: '#b8581f' },
        'полное σ = πR²',
      ]);
    } else {
      // σ(ω) в лог-лог
      const om0 = 1, r0 = 1;
      const sigma = (om) => (8 * Math.PI / 3) * r0 * r0 * om ** 4 / ((om0 * om0 - om * om) ** 2 + g * g * om * om);
      const pts = [];
      let lo = 9e9, hi = -9e9;
      for (let i = 0; i <= 300; i++) {
        const lom = -1.4 + (i / 300) * 2.8; // lg ω/ω0 from -1.4 to 1.4
        const om = Math.pow(10, lom);
        const ls = Math.log10(sigma(om));
        pts.push([lom, ls]); lo = Math.min(lo, ls); hi = Math.max(hi, ls);
      }
      const T = makeTransform({ xMin: -1.4, xMax: 1.4, yMin: lo - 0.3, yMax: hi + 0.3, W, H, pad: 46 });
      drawAxes(ctx, T, { xLabel: 'lg(ω/ω₀)', yLabel: 'lg σ', tickStep: 0.7 });
      // томсоновская полка
      const thom = Math.log10((8 * Math.PI / 3) * r0 * r0);
      ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(61,138,76,0.7)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(T.X(-1.4), T.Y(thom)); ctx.lineTo(T.X(1.4), T.Y(thom)); ctx.stroke(); ctx.restore();
      // резонанс ω=ω0
      ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(168,57,44,0.6)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(lo - 0.3)); ctx.lineTo(T.X(0), T.Y(hi + 0.3)); ctx.stroke(); ctx.restore();
      drawPath(ctx, T, pts, { color: '#6b4290', lineWidth: 2.6 });
      drawBadge(ctx, 46, 10, [
        { text: 'σ = (8π/3)r₀² ω⁴/((ω₀²−ω²)²+γ²ω²)', color: '#6b4290' },
        'ω≪ω₀: Рэлей σ∝ω⁴ · резонанс ω≈ω₀ · ω≫ω₀: Томсон',
      ]);
    }
  }, [mode, g]);

  return (
    <VizWrap
      title="Рассеяние: сфера и осциллятор"
      formula={mode === 'sphere' ? 'σ = πR²' : 'σ_T = (8π/3) r₀²'}
      captionUnder={mode === 'sphere'
        ? 'Параллельные частицы (синие) бьются о твёрдую сферу и отражаются (оранжевые) по закону «угол падения = угол отражения» от радиальной нормали. Хотя отскок зеркальный, в сумме по всем прицельным параметрам рассеяние оказывается изотропным: dσ/dΩ=R²/4, а полное сечение равно геометрическому, πR².'
        : 'Сечение рассеяния света на осцилляторе с затуханием в лог-лог осях. Слева (ω≪ω₀) — рэлеевский закон σ∝ω⁴ (почему небо синее), в центре — резонансный пик при ω≈ω₀ (высота ∝1/γ²), справа (ω≫ω₀) — томсоновская полка σ=(8π/3)r₀² (рассеяние на свободном электроне). Ползунок γ меняет остроту резонанса.'}
      legend={mode === 'sphere'
        ? [{ c: '#2a5e9e', t: 'падающие частицы' }, { c: '#b8581f', t: 'рассеянные' }, { c: '#3c3728', t: 'сфера R' }]
        : [{ c: '#6b4290', t: 'σ(ω)' }, { c: '#3d8a4c', t: 'предел Томсона' }, { c: '#a8392c', t: 'резонанс ω=ω₀' }]}
      steps={[
        <span key={0}>Сечение {"$\\sigma$"} — «эффективная площадь» мишени: доля энергии (или частиц), уходящая из пучка, равна {"$\\sigma$"} раз поток. Дифференциальное {"$d\\sigma/d\\Omega$"} говорит, в какие углы рассеивается.</span>,
        <span key={1}><b>Твёрдая сфера.</b> Частица с прицельным параметром {"$\\rho$"} отражается зеркально; геометрия даёт {"$\\rho=R\\cos(\\chi/2)$"} ({"$\\chi$"} — угол рассеяния). Тогда {"$d\\sigma=\\dfrac{\\rho\\,|d\\rho/d\\chi|}{\\sin\\chi}d\\Omega=\\dfrac{R^2}{4}d\\Omega$"} — не зависит от угла (изотропно!), а {"$\\sigma=\\int d\\sigma=\\pi R^2$"} — просто площадь тени.</span>,
        <span key={2}><b>Осциллятор.</b> Поле волны раскачивает заряд: {"$m\\ddot x+m\\gamma\\dot x+m\\omega_0^2x=eE_0e^{-i\\omega t}$"}. Вынужденная амплитуда {"$x_0=\\dfrac{e E_0/m}{\\omega_0^2-\\omega^2-i\\gamma\\omega}$"}; колеблющийся диполь {"$d=ex$"} переизлучает по <a href="#z2-intro-radiation">Лармору</a>.</span>,
        <span key={3}>Деля рассеянную мощность на поток падающей волны, получаем {"$\\sigma=\\dfrac{8\\pi}{3}r_0^2\\dfrac{\\omega^4}{(\\omega_0^2-\\omega^2)^2+\\gamma^2\\omega^2}$"}, {"$r_0=e^2/mc^2$"}. Три режима видны на графике: {"$\\omega\\ll\\omega_0$"} — {"$\\sigma\\propto\\omega^4$"} (Рэлей), {"$\\omega\\approx\\omega_0$"} — резонанс, {"$\\omega\\gg\\omega_0$"} — {"$\\sigma\\to\\sigma_T=\\tfrac{8\\pi}{3}r_0^2$"} (Томсон).</span>,
        <span key={4}>Угловое распределение наследуется от диполя: {"$\\propto\\sin^2\\Theta$"} к направлению поляризации для линейно поляризованного света и {"$\\propto(1+\\cos^2\\theta)/2$"} для неполяризованного (усреднение по поляризациям). Сечение поглощения — из работы силы трения {"$m\\gamma\\dot x$"}; на резонансе оно максимально.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Что показать</h4>
          <ButtonGroup value={mode} setValue={setMode} columns={1}
            options={[
              { value: 'sphere', label: '(а) Твёрдая сфера' },
              { value: 'oscillator', label: '(б) Осциллятор σ(ω)' },
            ]} />
          {mode === 'oscillator' ? (
            <React.Fragment>
              <h4>Затухание</h4>
              <Slider label="γ / ω₀" value={g} setValue={setG} min={0.02} max={1.2} step={0.02} />
              <div className="ctl-note">Меньше {"$\\gamma$"} — выше и у́же резонансный пик (∝1/γ²). Томсоновская полка справа от γ не зависит.</div>
            </React.Fragment>
          ) : (
            <div className="ctl-note">Зеркальные отскоки от всех прицельных параметров складываются в изотропную картину — сечение равно геометрическому πR².</div>
          )}
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.ScatteringViz = ScatteringViz;
