/* eslint-disable no-undef */
// =====================================================
// Задача 13(б) — поле точечного заряда: Кулон vs Борн–Инфельд.
//   E_Кулон = q/r²  (расходится при r→0);
//   E_БИ   = q/√(r⁴+r₀⁴)  → выходит на максимум E₀=q/r₀² при r→0.
// =====================================================

function BornInfeldViz() {
  const [r0, setR0] = useState(0.5);
  const [q, setQ] = useState(1.0);
  const [logY, setLogY] = useState(false);

  const canvasRef = useCanvas((ctx, W, H) => {
    const rMax = 3;
    const Emax = q / (r0 * r0);
    const coul = (r) => q / (r * r);
    const bi = (r) => q / Math.sqrt(r * r * r * r + r0 * r0 * r0 * r0);
    const yTop = logY ? Math.log10(Emax * 4 + 1) : Math.min(Emax * 1.3, q / (0.12 * 0.12));
    const tr = (val) => logY ? Math.log10(val + 1) : val;

    const T = makeTransform({ xMin: 0, xMax: rMax, yMin: 0, yMax: logY ? tr(Emax * 4) : yTop, W, H, pad: 48 });
    drawAxes(ctx, T, { xLabel: 'r', yLabel: logY ? 'log E' : 'E', tickStep: logY ? 1 : niceStep(yTop) });

    const cPts = [], bPts = [];
    for (let i = 1; i <= 400; i++) { const r = (i / 400) * rMax; cPts.push([r, tr(coul(r))]); bPts.push([r, tr(bi(r))]); }
    drawPath(ctx, T, cPts, { color: '#a8392c', lineWidth: 2.2, dashed: true, clip: true });
    drawPath(ctx, T, bPts, { color: '#2a5e9e', lineWidth: 2.8, clip: true });

    // E_max line for BI
    ctx.save(); ctx.strokeStyle = 'rgba(31,138,118,0.5)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(tr(Emax))); ctx.lineTo(T.X(rMax), T.Y(tr(Emax))); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#1f8a76'; ctx.font = '11px JetBrains Mono, monospace'; ctx.textAlign = 'left';
    ctx.fillText(`E_max = q/r₀² = ${Emax.toFixed(1)}`, T.X(rMax * 0.45), T.Y(tr(Emax)) - 6);
  }, [r0, q, logY]);

  return (
    <VizWrap
      title="Поле точечного заряда: Кулон vs Борн–Инфельд"
      formula="E_БИ = q/√(r⁴+r₀⁴)"
      captionUnder="Кулоновское поле уходит в бесконечность при r→0 (и собственная энергия расходится). Борн–Инфельд ограничивает поле сверху значением E₀=q/r₀², поэтому полная энергия заряда конечна. На больших r обе кривые совпадают."
      legend={[
        { c: '#a8392c', t: 'Кулон q/r² (пунктир)' },
        { c: '#2a5e9e', t: 'Борн–Инфельд q/√(r⁴+r₀⁴)' },
        { c: '#1f8a76', t: 'предел E₀ = q/r₀²' },
      ]}
      steps={[
        <span key={0}>По осям — напряжённость {"$E$"} точечного заряда от расстояния {"$r$"}. Красный пунктир — кулоновское {"$E=q/r^2$"}, синяя кривая — то же поле в электродинамике Борна–Инфельда.</span>,
        <span key={1}>Борн–Инфельд заменяет действие Максвелла на {"$S=-\\int\\sqrt{1+F^2/8\\pi}\\,d^4x$"}. Нелинейный «закон Гаусса» {"$E/\\sqrt{1-E^2/E_0^2}=q/r^2$"} решается явно: {"$E(r)=q/\\sqrt{r^4+r_0^4}$"}, где {"$r_0^2=q/E_0$"}.</span>,
        <span key={2}>При {"$r\\to0$"} Кулон расходится, а кривая БИ выходит на плато — бирюзовая пунктирная линия {"$E_0=q/r_0^2$"}. Поле ограничено сверху, поэтому собственная энергия заряда конечна: бесконечность точечного электрона исчезает.</span>,
        <span key={3}>При {"$r\\gg r_0$"} член {"$r_0^4$"} под корнем пренебрежим — кривые сливаются. Это предел слабого поля, в котором действие БИ переходит в максвелловское ({"$\\sqrt{1+x}\\approx1+x/2$"}).</span>,
        <span key={4}>Слайдер {"$r_0$"} задаёт масштаб нелинейности: чем меньше {"$r_0$"}, тем выше плато {"$E_0$"} и тем дольше БИ неотличим от Кулона (при {"$r_0\\to0$"} возвращается обычная электродинамика). Слайдер {"$q$"} масштабирует обе кривые; лог-шкала помогает разглядеть расходимость против насыщения.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Параметры</h4>
          <Slider label="Радиус r₀" value={r0} setValue={setR0} min={0.15} max={1.2} step={0.01} />
          <Slider label="Заряд q" value={q} setValue={setQ} min={0.3} max={2} step={0.05} />
          <Toggle label="Лог. масштаб" value={logY} setValue={setLogY} />
          <div className="ctl-note">Чем меньше {"$r_0$"}, тем выше предельное поле {"$E_0$"} и тем ближе к кулоновскому. При {"$r_0\\to0$"} возвращается обычная электродинамика с её бесконечностью.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.BornInfeldViz = BornInfeldViz;
