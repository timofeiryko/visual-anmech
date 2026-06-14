/* eslint-disable no-undef */
// =====================================================
// Задача 10 — дрейф ведущего центра в неоднородном B=(B₀+g·y) ẑ. q/m=1.
//   v_дрейфа = v⊥² g /(2B²) поперёк поля и градиента.
// =====================================================

function GradBDriftViz() {
  const [g, setG] = useState(0.6);
  const [showGC, setShowGC] = useState(true);
  const B0 = 2;

  const data = useMemo(() => {
    const dt = 0.01, Ttot = 50;
    const n = Math.round(Ttot / dt);
    let x = 0, y = 0, vx = 1, vy = 0;
    const path = [], gc = [];
    let cx = 0, cy = 0, cnt = 0;
    for (let i = 0; i <= n; i++) {
      path.push([x, y]);
      // guiding centre: subtract gyro radius vector  r_c = r + (v × ẑ)/B
      const B = B0 + g * y;
      gc.push([x + vy / B, y - vx / B]);
      const f = (S) => { const B2 = B0 + g * S[1]; return [S[2], S[3], S[3] * B2, -S[2] * B2]; };
      let S = [x, y, vx, vy];
      const k1 = f(S); const S2 = S.map((q, j) => q + dt / 2 * k1[j]); const k2 = f(S2);
      const S3 = S.map((q, j) => q + dt / 2 * k2[j]); const k3 = f(S3); const S4 = S.map((q, j) => q + dt * k3[j]); const k4 = f(S4);
      x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      vx += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); vy += dt / 6 * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    }
    return { path, gc };
  }, [g]);

  const canvasRef = useCanvas((ctx, W, H) => {
    let xlo = Infinity, xhi = -Infinity;
    data.path.forEach(p => { xlo = Math.min(xlo, p[0]); xhi = Math.max(xhi, p[0]); });
    const pad = 0.6;
    const T = makeTransform({ xMin: xlo - pad, xMax: xhi + pad, yMin: -1.4, yMax: 1.4, W, H, pad: 38 });
    // field strength shading (stronger at higher y)
    drawAxes(ctx, T, { xLabel: 'x', yLabel: 'y', tickStep: niceStep(xhi - xlo) });
    ctx.save();
    for (let j = 0; j < 24; j++) {
      const yy = -1.4 + 2.8 * j / 24;
      const Bb = (B0 + g * yy) / (B0 + g * 1.4);
      ctx.fillStyle = `rgba(42,94,158,${0.04 + 0.08 * Bb})`;
      ctx.fillRect(T.X(T.xMin), T.Y(yy + 2.8 / 24), T.X(T.xMax) - T.X(T.xMin), T.Y(yy) - T.Y(yy + 2.8 / 24));
    }
    ctx.restore();
    drawPath(ctx, T, data.path, { color: '#2a5e9e', lineWidth: 1.3, clip: true });
    if (showGC) drawPath(ctx, T, data.gc, { color: '#b8581f', lineWidth: 2.4, clip: true });
    // drift arrow (only when there is a drift)
    const vd = 1 * 1 * g / (2 * B0 * B0); // v⊥²g/2B²  (v⊥≈1)
    if (vd > 1e-6) {
      drawArrowWorld(ctx, T, (xlo + xhi) / 2, 1.15, (xlo + xhi) / 2 - (xhi - xlo) * 0.12, 1.15, { color: '#a8392c', lineWidth: 2.5, headSize: 10 });
    }
    drawBadge(ctx, 40, 10, ['сильнее поле выше ↑ → дрейф вбок']);
  }, [data, showGC]);

  return (
    <VizWrap
      title="Дрейф ведущего центра"
      formula="v_d = v⊥²∇B / 2B² (поперёк B и ∇B)"
      captionUnder="Синяя — траектория частицы (гирация + дрейф), оранжевая — путь ведущего центра. Сверху поле сильнее, радиус Лармора там меньше, поэтому петли не замыкаются и центр медленно сносит вбок."
      legend={[
        { c: '#2a5e9e', t: 'траектория (гирация + дрейф)' },
        { c: '#b8581f', t: 'путь ведущего центра' },
        { c: '#a8392c', t: 'направление дрейфа' },
      ]}
      steps={[
        <span key={0}>Плоскость рисунка перпендикулярна полю {"$\\mathbf B=(B_0+g\\,y)\\,\\hat z$"}: поле выходит из экрана и линейно усиливается вверх — это показывает синяя заливка фона (темнее = сильнее).</span>,
        <span key={1}>В однородном поле заряд гирирует по замкнутой окружности радиуса {"$r_L=mv_\\perp/qB$"}. Здесь {"$B$"} в верхней части витка больше, чем в нижней, поэтому верхняя дуга круче, нижняя — шире: петля не замыкается и каждый оборот смещается вбок.</span>,
        <span key={2}>Усреднение по обороту даёт градиентный дрейф ведущего центра: {"$\\mathbf v_{\\nabla B}=\\dfrac{m v_\\perp^2}{2qB^3}[\\mathbf B\\times\\nabla B]$"} — поперёк и поля, и градиента. Здесь {"$\\mathbf B\\parallel\\hat z$"}, {"$\\nabla B\\parallel\\hat y$"}, значит дрейф вдоль {"$-\\hat x$"} (красная стрелка).</span>,
        <span key={3}>Слайдер {"$\\nabla B$"} — это коэффициент {"$g$"}. При {"$g=0$"} орбита — идеальная окружность, дрейфа нет; с ростом {"$g$"} снос ускоряется (он пропорционален {"$\\nabla B$"} в формуле). Тумблер включает оранжевый путь ведущего центра — почти прямую линию.</span>,
        <span key={4}>Направление дрейфа зависит от знака заряда: частицы противоположных знаков сносит в разные стороны, так в неоднородной плазме возникают токи. Это тот же механизм, что гонит частицы радиационных поясов вокруг Земли.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Поле</h4>
          <Slider label="Градиент ∇B" value={g} setValue={setG} min={0} max={1.4} step={0.02} />
          <Toggle label="Путь ведущего центра" value={showGC} setValue={setShowGC} />
          <div className="ctl-note">При {"$\\nabla B=0$"} орбита — замкнутая окружность (дрейфа нет). С ростом градиента снос ускоряется.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.GradBDriftViz = GradBDriftViz;
