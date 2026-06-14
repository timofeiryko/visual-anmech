/* eslint-disable no-undef */
// =====================================================
// Задача 26 — синхротронное излучение: релятивистский «прожектор».
//   Излучение релятивистского заряда собрано в конус полуугла ~1/γ вдоль скорости.
//   Заряд бежит по орбите → конус сметает пространство как маяк; наблюдатель видит вспышки.
// =====================================================

function SynchrotronViz() {
  const [beta, setBeta] = useState(0.9);
  const [running, setRunning] = useState(true);
  const thetaRef = useRef(0);
  const flashRef = useRef(0);
  const cvsRef = useRef(null);
  const rO = 0.62;

  useEffect(() => {
    let raf = 0, lastT = performance.now(), alive = true;
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    const alpha = Math.atan(1 / gamma); // полуугол конуса ~1/γ
    const tick = (now) => {
      if (!alive) return;
      try {
        const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
        if (running) thetaRef.current += 1.1 * dt;
        const th = thetaRef.current;
        const cvs = cvsRef.current;
        if (cvs) {
          const { ctx, W, H } = setupCanvas(cvs);
          const lim = 1.15;
          const T = makeTransform({ xMin: -lim, xMax: lim, yMin: -lim, yMax: lim, W, H, pad: 22 });
          drawAxes(ctx, T, { xLabel: '', yLabel: '', tickStep: 0.5, showTicks: false });
          // орбита
          ctx.save(); ctx.strokeStyle = 'rgba(60,55,40,0.35)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(T.X(0), T.Y(0), T.X(rO) - T.X(0), 0, 2 * Math.PI); ctx.stroke(); ctx.restore();

          const px = rO * Math.cos(th), py = rO * Math.sin(th);
          const velAng = th + Math.PI / 2; // против часовой
          // конус излучения вдоль скорости
          const coneLen = 0.7;
          const sx = T.X(px), sy = T.Y(py);
          ctx.save();
          const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, (T.X(coneLen) - T.X(0)));
          grad.addColorStop(0, 'rgba(184,88,31,0.55)'); grad.addColorStop(1, 'rgba(184,88,31,0)');
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.moveTo(sx, sy);
          // экранный угол: y инвертирован, поэтому −velAng
          const aS = -velAng;
          ctx.arc(sx, sy, (T.X(coneLen) - T.X(0)), aS - alpha, aS + alpha);
          ctx.closePath(); ctx.fill();
          ctx.restore();

          // заряд
          ctx.save(); ctx.shadowColor = '#2a5e9e'; ctx.shadowBlur = 8; ctx.fillStyle = '#2a5e9e';
          ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 2 * Math.PI); ctx.fill(); ctx.restore();

          // наблюдатель справа; вспышка, когда скорость смотрит на него
          const obs = [lim * 0.94, 0];
          const toObs = Math.atan2(obs[1] - py, obs[0] - px);
          let dAng = Math.abs(((velAng - toObs + Math.PI) % (2 * Math.PI)) - Math.PI);
          if (dAng < alpha) flashRef.current = 1; else flashRef.current *= 0.86;
          drawDot(ctx, T, obs[0], obs[1], { color: `rgba(168,57,44,${0.3 + 0.7 * flashRef.current})`, stroke: '#1c1810', r: 6 + 5 * flashRef.current, lineWidth: 1.5 });
          ctx.fillStyle = 'rgba(60,55,40,0.6)'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'right';
          ctx.fillText('наблюдатель', T.X(obs[0]) - 8, T.Y(obs[1]) - 10);

          drawBadge(ctx, 12, 12, [
            { text: `β = ${beta.toFixed(3)},  γ = ${gamma.toFixed(1)}`, color: '#2a5e9e' },
            `полуугол конуса 1/γ ≈ ${Math.round(alpha * 180 / Math.PI)}°`,
            flashRef.current > 0.5 ? '⚡ вспышка на наблюдателе' : 'конус сметает как маяк',
          ]);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[synchrotron tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [beta, running]);

  return (
    <VizWrap
      title="Синхротрон: релятивистский прожектор"
      formula="конус ~1/γ,  I = (2e⁴B²/3m²c³) γ²β²"
      captionUnder="Релятивистский заряд на круговой орбите излучает не во все стороны, а в узкий конус полуугла ≈1/γ вдоль своей скорости (оранжевый). Конус сметает пространство, как луч маяка: неподвижный наблюдатель ловит короткую вспышку раз за оборот. Чем больше γ (ползунок β→1), тем у́же конус и короче вспышка — тем выше частоты в спектре."
      legend={[
        { c: '#2a5e9e', t: 'заряд на орбите' },
        { c: '#b8581f', t: 'конус излучения ~1/γ' },
        { c: '#a8392c', t: 'наблюдатель (вспышка)' },
      ]}
      steps={[
        <span key={0}>Нерелятивистский заряд на орбите излучал бы дипольно — «бублик» во все стороны (см. <a href="#viz-dipole-radiation">задачу 19</a>). Но при {"$v\\to c$"} включается релятивистский <a href="#z2-intro-radiation">эффект прожектора</a>: излучение собирается в конус полуугла {"$\\sim1/\\gamma$"} вдоль мгновенной скорости.</span>,
        <span key={1}>Полная мощность растёт катастрофически с энергией: для {"$\\mathbf a\\perp\\mathbf v$"} (магнитное поле) {"$I=\\dfrac{2e^2}{3c^3}\\gamma^4 a^2=\\dfrac{2e^4B^2}{3m^2c^3}\\gamma^2\\beta^2$"}. Поскольку {"$\\gamma=E/mc^2$"}, при фиксированном {"$B$"} потери {"$\\propto\\gamma^4$"} — почему синхротрон тяжёл для лёгких электронов.</span>,
        <span key={2}>Энергия за оборот {"$\\Delta E=I\\,T$"}, {"$T=2\\pi R/(\\beta c)$"}. Для коллайдера {"$e^+e^-$"} 100 ГэВ ({"$\\gamma\\approx2\\cdot10^5$"}), кольцо 30 км, {"$N=5\\cdot10^{12}$"} в каждом пучке — полная мощность {"$P=2N\\,\\Delta E/T$"} выходит в десятки МВт (посчитайте в главе).</span>,
        <span key={3}>Наблюдатель видит вспышку, только когда конус смотрит на него — раз за оборот. Длительность вспышки очень мала: {"$\\Delta t\\sim R/(c\\gamma^3)$"} (укорочение и от узости конуса {"$1/\\gamma$"}, и от того, что заряд «догоняет» свой свет). Короткий импульс {"$\\Rightarrow$"} широкий спектр до {"$\\omega_c\\sim c\\gamma^3/R$"} — характерная длина волны {"$\\lambda\\sim R/\\gamma^3$"}.</span>,
        <span key={4}>Двигайте {"$\\beta$"} к 1: конус сжимается (плашка показывает {"$1/\\gamma$"}), вспышка резче. Это и есть синхротронное излучение — яркий источник рентгена на ускорителях и главный ограничитель энергии кольцевых {"$e^+e^-$"}-коллайдеров.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Скорость</h4>
          <Slider label="β = v/c" value={beta} setValue={setBeta} min={0.4} max={0.999} step={0.001} />
          <Toggle label="Время идёт" value={running} setValue={setRunning} />
          <div className="ctl-note">При β→1 множитель Лоренца γ растёт, конус 1/γ сужается — излучение всё острее «вперёд».</div>
        </React.Fragment>
      }
    >
      <canvas ref={cvsRef} />
    </VizWrap>
  );
}

window.SynchrotronViz = SynchrotronViz;
