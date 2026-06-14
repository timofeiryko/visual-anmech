/* eslint-disable no-undef */
// =====================================================
// Задача 21 — диполь над идеально проводящей плоскостью (метод изображений).
//   Изображение на глубине L: вертикальная компонента d сохраняется, горизонтальная меняет знак.
//   Диаграмма излучения в верхнем полупространстве = одиночная sin²θ × интерференция двух источников.
// =====================================================

function ImageDipoleViz() {
  const [hL, setHL] = useState(0.7);   // L/λ
  const [psi, setPsi] = useState(0);    // угол диполя от нормали (0 = перпендикулярно плоскости)

  const canvasRef = useCanvas((ctx, W, H) => {
    const lim = 1.25;
    const T = makeTransform({ xMin: -lim, xMax: lim, yMin: -0.5, yMax: lim + 0.4, W, H, pad: 24 });
    drawAxes(ctx, T, { xLabel: '', yLabel: '', tickStep: 0.5, showTicks: false });

    // проводящая плоскость y=0 (штриховка)
    ctx.save(); ctx.strokeStyle = '#3c3728'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(T.X(-lim), T.Y(0)); ctx.lineTo(T.X(lim), T.Y(0)); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,55,40,0.45)'; ctx.lineWidth = 1;
    for (let x = -lim; x <= lim; x += 0.13) { ctx.beginPath(); ctx.moveTo(T.X(x), T.Y(0)); ctx.lineTo(T.X(x - 0.1), T.Y(-0.12)); ctx.stroke(); }
    ctx.restore();

    // дипольные векторы: реальный d=(sinψ,cosψ), изображение (−sinψ,cosψ)
    const dR = [Math.sin(psi), Math.cos(psi)];
    const dI = [-Math.sin(psi), Math.cos(psi)];
    const kL = 2 * Math.PI * hL;

    // интенсивность I(β) в верхнем полупространстве β∈[0,π]
    const intens = (b) => {
      const n = [Math.cos(b), Math.sin(b)];
      const proj = (d) => { const dn = d[0] * n[0] + d[1] * n[1]; return [d[0] - dn * n[0], d[1] - dn * n[1]]; };
      const aR = proj(dR), aI = proj(dI);
      const aR2 = aR[0] * aR[0] + aR[1] * aR[1];
      const aI2 = aI[0] * aI[0] + aI[1] * aI[1];
      const dot = aR[0] * aI[0] + aR[1] * aI[1];
      return aR2 + aI2 + 2 * dot * Math.cos(2 * kL * Math.sin(b));
    };
    // нормировка
    let mx = 1e-9;
    for (let i = 0; i <= 360; i++) mx = Math.max(mx, intens(Math.PI * i / 360));
    const sc = 0.95;
    const lobe = [];
    for (let i = 0; i <= 360; i++) { const b = Math.PI * i / 360; const r = sc * intens(b) / mx; lobe.push([r * Math.cos(b), r * Math.sin(b)]); }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(T.X(0), T.Y(0));
    lobe.forEach(p => ctx.lineTo(T.X(p[0]), T.Y(p[1])));
    ctx.closePath();
    ctx.fillStyle = 'rgba(184,88,31,0.16)'; ctx.fill();
    ctx.strokeStyle = '#b8581f'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    // диполь (у плоскости, для наглядности на высоте 0.16) и его изображение пунктиром
    const yd = 0.16, s = 0.13;
    drawArrowWorld(ctx, T, -s * dR[0], yd - s * dR[1], s * dR[0], yd + s * dR[1], { color: '#a8392c', lineWidth: 3, headSize: 9 });
    ctx.save(); ctx.globalAlpha = 0.5; ctx.setLineDash([3, 3]);
    drawArrowWorld(ctx, T, -s * dI[0], -yd - s * dI[1], s * dI[0], -yd + s * dI[1], { color: '#2a5e9e', lineWidth: 2.4, headSize: 8 });
    ctx.restore();

    drawBadge(ctx, 12, 12, [
      { text: `L/λ = ${hL.toFixed(2)},  ψ = ${Math.round(psi * 180 / Math.PI)}° от нормали`, color: '#b8581f' },
      psi < 0.4 ? 'перпендикулярный: изображение сонаправлено' : (psi > 1.2 ? 'параллельный: изображение противоположно' : 'наклонный диполь'),
    ]);
  }, [hL, psi]);

  return (
    <VizWrap
      title="Диполь над зеркалом: интерференция"
      formula="I(θ) = I_дип(θ) · |1 ± e^{i·2kL cosθ}|²"
      captionUnder="Колеблющийся диполь (красный) над идеально проводящей плоскостью излучает вместе со своим зеркальным изображением (синий пунктир). Для перпендикулярного диполя изображение сонаправлено, для параллельного — противонаправлено. Интерференция двух когерентных источников на расстоянии 2L дробит диаграмму на лепестки (оранжевый контур). Меняйте высоту L/λ и наклон диполя."
      legend={[
        { c: '#a8392c', t: 'диполь' },
        { c: '#2a5e9e', t: 'изображение' },
        { c: '#b8581f', t: 'диаграмма I(θ)' },
        { c: '#3c3728', t: 'проводник' },
      ]}
      steps={[
        <span key={0}>Идеальный проводник требует {"$E_\\parallel=0$"} на своей поверхности. Это поле в верхнем полупространстве в точности воспроизводится <a href="#z2-intro-static">диполем-изображением</a> на глубине {"$L$"} под плоскостью — задача сводится к двум диполям без проводника.</span>,
        <span key={1}>Правило изображения для диполя: перпендикулярная плоскости (вертикальная) компонента {"$\\mathbf d$"} отражается <b>без</b> смены знака, параллельная — <b>со</b> сменой. Поэтому перпендикулярный диполь усиливается изображением, а параллельный частично гасится у самой плоскости.</span>,
        <span key={2}><b>Случай {"$L\\ll\\lambda$"}.</b> Источники почти совпадают: складываются в один эффективный диполь. Перпендикулярный — удвоенный (мощность в полупространство вчетверо больше одиночной), параллельный — почти зануляется. Диаграмма — гладкая {"$\\sin^2\\theta$"}, без лепестков.</span>,
        <span key={3}><b>Случай {"$L\\gg\\lambda$"}.</b> Два когерентных источника на расстоянии {"$2L$"} дают разность хода {"$2L\\cos\\theta$"} и интерференционный множитель {"$|1\\pm e^{i\\,2kL\\cos\\theta}|^2=2(1\\pm\\cos(2kL\\cos\\theta))$"}. Он режет диаграмму на много узких лепестков — чем больше {"$L/\\lambda$"}, тем их больше.</span>,
        <span key={4}>Крутите {"$L/\\lambda$"}: при малых значениях — одна-две доли, при больших — частый «гребень» лепестков. Меняйте {"$\\psi$"}: при {"$\\psi=0$"} (перпендикулярно) у плоскости пучность, при {"$\\psi=90^\\circ$"} (параллельно) — нуль вдоль плоскости. Тот же приём изображений объясняет работу антенн над землёй.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Геометрия</h4>
          <Slider label="Высота L/λ" value={hL} setValue={setHL} min={0.05} max={3} step={0.05} />
          <Slider label="Наклон ψ от нормали" value={psi} setValue={setPsi} min={0} max={Math.PI / 2} step={0.01}
            formatter={(v) => `${Math.round(v * 180 / Math.PI)}°`} />
          <div className="ctl-note">{"$L\\ll\\lambda$"} — гладкая доля; {"$L\\gg\\lambda$"} — много интерференционных лепестков.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.ImageDipoleViz = ImageDipoleViz;
