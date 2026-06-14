/* eslint-disable no-undef */
// =====================================================
// Задача 22 — «атом Резерфорда»: заряд по спирали падает на центр, теряя энергию на излучение.
//   Кеплерова орбита ω(r)=√(k|e1 e2|/μ r³); радиус убывает по закону r³(t)=r0³−C t (из dE/dt=−I).
//   Единицы: k|e1 e2|=1, μ=1, так что ω=r^(−3/2), E=−1/(2r). C — наглядная (на деле много меньше).
// =====================================================

function RutherfordViz() {
  const [rate, setRate] = useState(0.5); // скорость падения (визуальная)
  const [running, setRunning] = useState(true);
  const r0 = 1.0;
  const stateRef = useRef({ r: r0, phi: 0 });
  const trailRef = useRef([]);
  const cvsRef = useRef(null);

  const reset = () => { stateRef.current = { r: r0, phi: 0 }; trailRef.current = []; };

  useEffect(() => {
    let raf = 0, lastT = performance.now(), alive = true;
    const C = 0.06 * rate; // dr³/dt = −C
    const tick = (now) => {
      if (!alive) return;
      try {
        const dt = Math.min(0.04, (now - lastT) / 1000); lastT = now;
        const st = stateRef.current;
        if (running && st.r > 0.04) {
          const omega = Math.pow(st.r, -1.5);          // кеплерова угловая скорость
          st.phi += omega * dt;
          // r³ = r0³ − C t  ⇒  d(r)/dt = −C/(3 r²)
          const r3 = Math.max(0, st.r * st.r * st.r - C * dt);
          st.r = Math.pow(r3, 1 / 3);
          trailRef.current.push([st.r * Math.cos(st.phi), st.r * Math.sin(st.phi)]);
          if (trailRef.current.length > 4000) trailRef.current.shift();
          if (st.r <= 0.04) { /* долетел — короткая пауза, потом перезапуск */ }
        }
        const cvs = cvsRef.current;
        if (cvs) {
          const { ctx, W, H } = setupCanvas(cvs);
          const lim = 1.15;
          const T = makeTransform({ xMin: -lim, xMax: lim, yMin: -lim, yMax: lim, W, H, pad: 22 });
          drawAxes(ctx, T, { xLabel: '', yLabel: '', tickStep: 0.5, showTicks: false });
          // начальная орбита (пунктир)
          ctx.save(); ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(60,55,40,0.3)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(T.X(0), T.Y(0), T.X(r0) - T.X(0), 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
          // спиральный след
          const trail = trailRef.current;
          for (let i = 1; i < trail.length; i++) {
            const a = i / trail.length;
            ctx.strokeStyle = `rgba(42,94,158,${0.15 + 0.6 * a})`; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(T.X(trail[i - 1][0]), T.Y(trail[i - 1][1])); ctx.lineTo(T.X(trail[i][0]), T.Y(trail[i][1])); ctx.stroke();
          }
          // ядро
          drawDot(ctx, T, 0, 0, { color: '#c19614', stroke: '#1c1810', r: 8, lineWidth: 2 });
          // электрон
          const st2 = stateRef.current;
          ctx.save(); ctx.shadowColor = '#2a5e9e'; ctx.shadowBlur = 8; ctx.fillStyle = '#2a5e9e';
          ctx.beginPath(); ctx.arc(T.X(st2.r * Math.cos(st2.phi)), T.Y(st2.r * Math.sin(st2.phi)), 6, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
          const E = -1 / (2 * Math.max(st2.r, 0.04));
          drawBadge(ctx, 12, 12, [
            { text: `r = ${st2.r.toFixed(3)}`, color: '#2a5e9e' },
            `E = −1/2r = ${E.toFixed(2)}`,
            st2.r <= 0.05 ? 'упал на центр' : 'r³ = r₀³ − C·t',
          ]);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[rutherford tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [rate, running]);

  return (
    <VizWrap
      title="Атом Резерфорда: спираль смерти"
      formula="r³(t) = r₀³ − C·t,  C ∝ (e₁e₂)·q_*²/μ²c³"
      captionUnder="Синий заряд обращается вокруг золотого центра и, теряя энергию на излучение, по спирали падает на него. Пунктир — исходная круговая орбита. Скорость обращения растёт по мере приближения (ω∝r^−3/2), а энергия E=−e₁e₂/2r уходит в минус бесконечность — классический атом неустойчив (отсюда и понадобилась квантовая механика)."
      legend={[
        { c: '#2a5e9e', t: 'заряд (электрон)' },
        { c: '#c19614', t: 'центр (ядро)' },
      ]}
      steps={[
        <span key={0}>Два заряда на круговой орбите радиуса {"$r$"} — это вращающийся диполь {"$\\mathbf d=q_*\\mathbf r$"} с эффективным зарядом {"$q_*=(e_2m_1-e_1m_2)/(m_1+m_2)$"}. Ускоренный заряд излучает по <a href="#z2-intro-radiation">Лармору</a>: {"$I=\\dfrac{2}{3c^3}\\ddot{\\mathbf d}^2=\\dfrac{2q_*^2}{3c^3}a^2$"}, {"$a=\\omega^2 r$"}.</span>,
        <span key={1}>Полная энергия круговой орбиты по теореме вириала {"$E=-\\dfrac{e_1e_2}{2r}$"} (с {"$k=1$"}). Излучение уносит энергию: {"$\\dfrac{dE}{dt}=-I$"}. Подставив {"$E(r)$"} и {"$I(r)$"}, получаем уравнение на {"$r(t)$"}.</span>,
        <span key={2}>Интегрируется в {"$r^3$"}: {"$\\dfrac{d}{dt}\\Big(\\dfrac{e_1e_2}{2r}\\Big)=I\\;\\Rightarrow\\;r^3(t)=r_0^3-Ct$"}, {"$C=\\dfrac{4\\,q_*^2e_1e_2}{\\mu^2c^3}$"}. Радиус обращается в ноль за конечное время {"$\\tau=r_0^3/C$"} — заряд падает на центр.</span>,
        <span key={3}>По мере падения частота растёт ({"$\\omega=\\sqrt{e_1e_2/\\mu r^3}\\to\\infty$"}) — спектр излучения «уезжает» вверх, а энергия {"$E\\to-\\infty$"}. Здесь слайдером скорость падения сильно завышена: реально для атома {"$\\tau\\sim10^{-11}$"} с, но «спираль смерти» именно такая.</span>,
        <span key={4}>Вывод: классическая электродинамика запрещает устойчивый атом. Это был один из главных аргументов в пользу квантовой механики. Время {"$\\tau$"} из этой задачи — стандартная оценка «времени жизни» классического атома.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Управление</h4>
          <Slider label="Скорость падения" value={rate} setValue={setRate} min={0.1} max={1.5} step={0.05} />
          <Toggle label="Время идёт" value={running} setValue={setRunning} />
          <div className="ctl-row" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6 }}>
            <div className="ctl-btn" onClick={reset}>Перезапустить</div>
          </div>
          <div className="ctl-note">Следите за плашкой: {"$r$"} убывает, частота растёт, энергия уходит в минус — атом коллапсирует.</div>
        </React.Fragment>
      }
    >
      <canvas ref={cvsRef} />
    </VizWrap>
  );
}

window.RutherfordViz = RutherfordViz;
