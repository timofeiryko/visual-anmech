/* eslint-disable no-undef */
// =====================================================
// Задача 1 — потенциал U(x), его минимум и соприкасающаяся парабола.
// Показывает, что около равновесия U(x) ≈ U(x₀)+½U″(x₀)(x−x₀)².
// =====================================================

function EffectivePotentialViz() {
  const CASES = {
    a: { tag: '(а)', U: x => 0.5 * x * x,            x0: 0,           a: 1,            dom: [-3, 3],    note: 'a=m, U=kx²/2' },
    b: { tag: '(б)', U: x => -Math.sin(x),           x0: Math.PI / 2, a: 1,            dom: [-1, Math.PI + 0.6], note: 'a=1, U=−sin x' },
    v: { tag: '(в)', U: x => x / 2 + 1 / (2 * x),    x0: 1,           a: 1,            dom: [0.25, 4],  note: 'a=1/x, U=x/2+1/2x' },
    g: { tag: '(г)', U: x => x * x * Math.exp(x),    x0: 0,           a: 0.5,          dom: [-3, 1.6],  note: 'a=½, U=x²eˣ' },
    d: { tag: '(д)', U: x => Math.cosh(x),           x0: 0,           a: 2,            dom: [-2.5, 2.5], note: 'a=2ch x, U=ch x' },
    e: { tag: '(е)', U: x => x / Math.log(x),        x0: Math.E,      a: 2 / Math.E,   dom: [1.15, 5],  note: 'a=2/x, U=x/ln x' },
  };
  const [key, setKey] = useState('a');
  const [zoom, setZoom] = useState(1);

  const canvasRef = useCanvas((ctx, W, H) => {
    const C = CASES[key];
    const { U, x0, a, dom } = C;
    const h = 1e-3;
    const Upp = (U(x0 + h) - 2 * U(x0) + U(x0 - h)) / (h * h); // U''(x0)
    const U0 = U(x0);
    const omega = Math.sqrt(Math.max(0, Upp / a));
    const parab = x => U0 + 0.5 * Upp * (x - x0) * (x - x0);

    // window around x0 (zoom narrows it)
    const half = ((dom[1] - dom[0]) / 2) / zoom;
    let xMin = Math.max(dom[0], x0 - half);
    let xMax = Math.min(dom[1], x0 + half);
    if (xMax - xMin < 1e-3) { xMin = x0 - half; xMax = x0 + half; }

    // y-range from U over window
    let yLo = Infinity, yHi = -Infinity;
    const N = 400;
    for (let i = 0; i <= N; i++) {
      const x = xMin + (i / N) * (xMax - xMin);
      const u = U(x);
      if (isFinite(u)) { yLo = Math.min(yLo, u); yHi = Math.max(yHi, u); }
    }
    const pad = 0.15 * (yHi - yLo || 1);
    const T = makeTransform({ xMin, xMax, yMin: yLo - pad, yMax: yHi + pad * 1.4, W, H, pad: 44 });
    drawAxes(ctx, T, { xLabel: 'x', yLabel: 'U', tickStep: niceStep(xMax - xMin) });

    // U(x)
    const curve = [];
    for (let i = 0; i <= N; i++) {
      const x = xMin + (i / N) * (xMax - xMin);
      curve.push([x, U(x)]);
    }
    drawPath(ctx, T, curve, { color: '#2a5e9e', lineWidth: 2.6 });

    // osculating parabola
    const pcurve = [];
    for (let i = 0; i <= N; i++) {
      const x = xMin + (i / N) * (xMax - xMin);
      pcurve.push([x, parab(x)]);
    }
    drawPath(ctx, T, pcurve, { color: '#b8581f', lineWidth: 2, dashed: true });

    // equilibrium
    drawDot(ctx, T, x0, U0, { color: '#fbf6e9', stroke: '#a8392c', r: 6, lineWidth: 2.4 });

    // readout
    drawBadge(ctx, 44, 12, [
      `x₀ = ${fmtNum(x0)}`,
      `U''(x₀) = ${fmtNum(Upp)}`,
      `a(x₀) = ${fmtNum(a)}`,
      { text: `ω = √(U''/a) = ${fmtNum(omega)}`, color: '#b8581f' },
    ]);
  }, [key, zoom]);

  return (
    <VizWrap
      title="Потенциал и парабола в минимуме"
      formula="U(x) ≈ U(x₀) + ½U''(x₀)(x−x₀)²"
      captionUnder="Синяя — истинный потенциал, оранжевая пунктирная — парабола малых колебаний. У дна они сливаются (там движение гармоническое), вдали расходятся. Увеличьте окно ползунком, чтобы увидеть, как точно парабола повторяет U около минимума."
      legend={[
        { c: '#2a5e9e', t: 'потенциал U(x)' },
        { c: '#b8581f', t: 'парабола малых колебаний' },
        { c: '#a8392c', t: 'равновесие x₀' },
      ]}
      steps={[
        <span key={0}>На графике — потенциал {"$U(x)$"} (синяя кривая) для выбранного пункта задачи и соприкасающаяся парабола (оранжевый пунктир) в точке равновесия {"$x_0$"}, где {"$U'(x_0)=0$"}.</span>,
        <span key={1}>Парабола — квадратичный член ряда Тейлора: {"$U(x)\\approx U(x_0)+\\tfrac12 U''(x_0)(x-x_0)^2$"}. Линейный член исчез именно потому, что в равновесии {"$U'=0$"}.</span>,
        <span key={2}>Частота малых колебаний — {"$\\omega^2=U''(x_0)/a(x_0)$"}, где {"$a(x_0)$"} — обобщённая «масса» (коэффициент при {"$\\tfrac12\\dot x^2$"}) в точке равновесия. Все эти числа ({"$x_0$"}, {"$U''$"}, {"$a$"} и {"$\\omega$"}) выводятся в плашке сверху.</span>,
        <span key={3}>Кнопки переключают пункты (а)–(е) с разными {"$U$"} и {"$a$"}; ползунок масштаба сужает окно вокруг {"$x_0$"} — синяя и оранжевая кривые становятся неразличимы. Это и есть смысл гармонического приближения.</span>,
        <span key={4}>Вдали от минимума кривые расходятся: там движение уже не гармоническое, и частота начинает зависеть от амплитуды (об этом — задача 8).</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Пункт задачи</h4>
          <ButtonGroup
            columns={3}
            value={key}
            setValue={setKey}
            options={Object.keys(CASES).map(k => ({ value: k, label: CASES[k].tag }))}
          />
          <div className="ctl-note">{CASES[key].note}</div>
          <h4>Масштаб</h4>
          <Slider label="Приближение к минимуму" value={zoom} setValue={setZoom} min={1} max={10} step={0.1} />
          <div className="ctl-note">Чем больше — тем ближе к {"$x_0$"}: парабола и потенциал становятся неразличимы.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.EffectivePotentialViz = EffectivePotentialViz;
