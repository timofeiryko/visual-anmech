/* eslint-disable no-undef */
// =====================================================
// Задача 18 — магнитная линза. Поле у оси: B_z = B₀ − h z, B_r = (h/2) r (из div B = 0).
//   Силовые линии расходятся (труба потока расширяется там, где B_z слабее); заряженный пучок фокусируется.
// =====================================================

function MagneticLensViz() {
  const [h, setH] = useState(1.0);
  const B0 = 2;

  const canvasRef = useCanvas((ctx, W, H) => {
    const xMin = -1.1, xMax = 1.1, lim = 1.0;
    const T = makeTransform({ xMin, xMax, yMin: -lim, yMax: lim, W, H, pad: 30 });
    drawAxes(ctx, T, { xLabel: 'z', yLabel: 'r', tickStep: 0.5 });

    // фон: интенсивность B_z (темнее слева — сильнее)
    ctx.save();
    for (let i = 0; i < 30; i++) {
      const x = xMin + (xMax - xMin) * i / 30;
      const Bz = Math.max(0, B0 - h * x) / B0;
      ctx.fillStyle = `rgba(42,94,158,${0.03 + 0.1 * Bz})`;
      ctx.fillRect(T.X(x), T.Y(lim), T.X(x + (xMax - xMin) / 30) - T.X(x), T.Y(-lim) - T.Y(lim));
    }
    ctx.restore();

    // силовые линии: r(z)=r0·sqrt(B_z(xs)/B_z(z))  (труба потока, r²B_z=const)
    const xs = xMin;
    const Bzs = B0 - h * xs;
    const r0s = [0.18, 0.36, 0.55, 0.78];
    for (const sgn of [1, -1]) {
      for (const r0 of r0s) {
        const pts = [];
        for (let i = 0; i <= 120; i++) {
          const x = xMin + (xMax - xMin) * i / 120;
          const Bz = B0 - h * x;
          if (Bz <= 0.05) break;
          pts.push([x, sgn * r0 * Math.sqrt(Bzs / Bz)]);
        }
        drawPath(ctx, T, pts, { color: 'rgba(42,94,158,0.6)', lineWidth: 1.5, clip: true });
        drawArrowHeadAt(ctx, T, pts, 0.6, { color: 'rgba(42,94,158,0.8)', size: 6 });
      }
    }
    // ось
    ctx.save(); ctx.setLineDash([2, 4]); ctx.strokeStyle = 'rgba(60,55,40,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(T.X(xMin), T.Y(0)); ctx.lineTo(T.X(xMax), T.Y(0)); ctx.stroke(); ctx.restore();

    // пучок фокусируется: две сходящиеся траектории к фокусу справа
    const xf = xMax - 0.15;
    for (const sgn of [1, -1]) {
      drawPath(ctx, T, [[xMin, sgn * 0.5], [xf, 0]], { color: '#b8581f', lineWidth: 2, dashed: true, clip: true });
    }
    drawDot(ctx, T, xf, 0, { color: '#b8581f', stroke: '#1c1810', r: 4, lineWidth: 1.2 });
    ctx.fillStyle = '#b8581f'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('фокус', T.X(xf) - 6, T.Y(0) - 8);

    drawBadge(ctx, 30, 10, [
      { text: 'B_r = (h/2) r,  B_z = B₀ − h z', color: '#2a5e9e' },
      'силовые линии расходятся → пучок фокусируется',
    ]);
  }, [h]);

  return (
    <VizWrap
      title="Магнитная линза"
      formula="div B = 0  ⇒  B_r = −(r/2) ∂B_z/∂z = (h/2) r"
      captionUnder="Поле направлено вдоль оси z и слабеет с постоянным градиентом (фон светлеет вправо). Из div B = 0 поле НЕ может быть всюду строго вдоль оси: появляется радиальная компонента B_r=(h/2)r, и силовые линии (синие) расходятся — труба потока расширяется там, где B_z меньше. Радиальное поле закручивает и фокусирует пролетающий заряженный пучок (оранжевый) — это магнитная линза."
      legend={[
        { c: '#2a5e9e', t: 'силовые линии B' },
        { c: '#b8581f', t: 'пучок частиц' },
      ]}
      steps={[
        <span key={0}>Условие задачи: на оси {"$B_z(z)$"} убывает с постоянным градиентом {"$\\partial B_z/\\partial z=-h$"}. Вопрос: может ли поле всюду быть строго {"$\\parallel z$"}?</span>,
        <span key={1}>Нет. Если бы {"$\\mathbf B=(0,0,B_z(z))$"} везде, то {"$\\operatorname{div}\\mathbf B=\\partial B_z/\\partial z=-h\\neq0$"} — а магнитных зарядов нет, {"$\\operatorname{div}\\mathbf B=0$"}. Значит вне оси обязана быть радиальная компонента.</span>,
        <span key={2}>Найдём её. В цилиндрических координатах {"$\\operatorname{div}\\mathbf B=\\dfrac1r\\dfrac{\\partial(rB_r)}{\\partial r}+\\dfrac{\\partial B_z}{\\partial z}=0$"}. У оси {"$\\partial B_z/\\partial z\\approx-h$"} постоянно, поэтому {"$\\dfrac{\\partial(rB_r)}{\\partial r}=h\\,r\\;\\Rightarrow\\;rB_r=\\dfrac{h}{2}r^2\\;\\Rightarrow\\;B_r=\\dfrac{h}{2}r$"}. (Проверка: {"$\\operatorname{rot}\\mathbf B=0$"} — токов нет.)</span>,
        <span key={3}>Силовые линии следуют из сохранения потока: {"$r^2B_z=\\text{const}$"} вдоль трубки, поэтому {"$r(z)=r_0\\sqrt{B_z(z_0)/B_z(z)}$"} ({"$z_0$"} — плоскость входа слева, где {"$r=r_0$"}) — линии расходятся там, где поле слабее (синие кривые). Это и есть «горлышко» линзы.</span>,
        <span key={4}>Заряженная частица, летящая вдоль оси, в поле {"$B_r$"} получает азимутальную силу {"$\\propto v_z B_r$"}, закручивается, а затем радиальное поле даёт силу <em>к оси</em> — пучок фокусируется (оранжевый). Так работают магнитные линзы в электронных микроскопах и ускорителях.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Градиент</h4>
          <Slider label="h = −∂B_z/∂z" value={h} setValue={setH} min={0.2} max={1.6} step={0.05} />
          <div className="ctl-note">Больше {"$h$"} — сильнее радиальная компонента {"$B_r=(h/2)r$"} и круче расходятся линии.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.MagneticLensViz = MagneticLensViz;
