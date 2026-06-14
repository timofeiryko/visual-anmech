/* eslint-disable no-undef */
// =====================================================
// Задача 4(а) — δ как предел узких пиков единичной площади.
//   ∫ δ_a(x) φ(x) dx → φ(0).  Ядра: прямоугольник, гаусс, и δ_{1a}→δ' (предел действия −φ'(0)).
// =====================================================

function DeltaSequenceViz() {
  const [a, setA] = useState(1.0);
  const [kernel, setKernel] = useState('box');
  const phi = (x) => 1.6 + 0.7 * Math.sin(x + 0.5);
  const phip0 = 0.7 * Math.cos(0.5); // φ'(0)

  const canvasRef = useCanvas((ctx, W, H) => {
    const xMin = -3, xMax = 3;
    const ker = (x) => {
      if (kernel === 'box') return Math.abs(x) <= a / 2 ? 1 / a : 0;
      if (kernel === 'gauss') return Math.exp(-x * x / (a * a)) / (a * Math.sqrt(Math.PI));
      // delta_{1a}: +1/a² on (−a,0), −1/a² on (0,a)
      if (x > -a && x < 0) return 1 / (a * a);
      if (x > 0 && x < a) return -1 / (a * a);
      return 0;
    };
    const T = makeTransform({ xMin, xMax, yMin: -2.2, yMax: 3.6, W, H, pad: 42 });
    drawAxes(ctx, T, { xLabel: 'x', yLabel: '', tickStep: 1 });

    // φ(x)
    const phiPts = []; for (let i = 0; i <= 300; i++) { const x = xMin + (i / 300) * (xMax - xMin); phiPts.push([x, phi(x)]); }
    drawPath(ctx, T, phiPts, { color: '#2a5e9e', lineWidth: 2.4 });

    // product δ_a·φ (shaded)
    ctx.save(); ctx.fillStyle = 'rgba(61,138,76,0.25)'; ctx.strokeStyle = '#3d8a4c'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(T.X(xMin), T.Y(0));
    let integral = 0; const Ngrid = 2000; const dx = (xMax - xMin) / Ngrid;
    for (let i = 0; i <= Ngrid; i++) { const x = xMin + i * dx; const p = ker(x) * phi(x); ctx.lineTo(T.X(x), T.Y(p)); integral += p * dx; }
    ctx.lineTo(T.X(xMax), T.Y(0)); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();

    // kernel outline (orange, clipped)
    const kPts = []; for (let i = 0; i <= 600; i++) { const x = xMin + (i / 600) * (xMax - xMin); kPts.push([x, ker(x)]); }
    drawPath(ctx, T, kPts, { color: '#b8581f', lineWidth: 1.8, clip: true });

    // markers — point φ(0) only meaningful when the limit IS φ(0)
    if (kernel !== 'd1a') drawDot(ctx, T, 0, phi(0), { color: '#fbf6e9', stroke: '#a8392c', r: 5, lineWidth: 2 });
    const target = kernel === 'd1a' ? -phip0 : phi(0);
    const label = kernel === 'd1a' ? "−φ'(0)" : 'φ(0)';
    drawBadge(ctx, 12, 12, [
      `∫ δ_a·φ dx = ${integral.toFixed(3)}`,
      { text: `${label} = ${target.toFixed(3)}`, color: '#a8392c' },
    ]);
  }, [a, kernel]);

  return (
    <VizWrap
      title="Сходимость δ-последовательности"
      formula="∫ δ_a(x) φ(x) dx → φ(0)"
      captionUnder="Синяя — пробная функция φ, оранжевая — узкое ядро δ_a (площадь всегда 1), зелёная заливка — их произведение. С уменьшением a интеграл (число вверху) сходится к φ(0). Для ядра δ_{1a} он сходится к −φ′(0)."
      legend={[
        { c: '#2a5e9e', t: 'пробная φ(x)' },
        { c: '#b8581f', t: 'ядро δ_a(x)' },
        { c: '#3d8a4c', t: 'произведение δ_a·φ' },
        ...(kernel === 'd1a' ? [{ c: '#a8392c', t: 'предел −φ′(0)' }] : [{ c: '#a8392c', t: 'точка φ(0)' }]),
      ]}
      steps={[
        <span key={0}>Синяя кривая — гладкая пробная функция {"$\\varphi(x)$"}; оранжевая — ядро {"$\\delta_a$"} ширины порядка {"$a$"} и единичной площади; зелёная заливка — их произведение. Число в плашке — площадь под зелёным, то есть {"$\\int\\delta_a\\varphi\\,dx$"}.</span>,
        <span key={1}>{"$\\delta$"} — функционал: {"$\\int\\delta(x)\\varphi(x)\\,dx=\\varphi(0)$"}. Любая последовательность узких пиков единичной площади стремится к {"$\\delta$"} — именно эта сходимость и проверяется на графике.</span>,
        <span key={2}>Уменьшайте {"$a$"}: пик растёт как {"$1/a$"} и сужается, произведение сосредотачивается у {"$x=0$"}, и интеграл сходится к {"$\\varphi(0)$"} — красной точке. Для прямоугольника это явно: {"$\\tfrac1a\\int_{-a/2}^{a/2}\\varphi\\,dx\\to\\varphi(0)$"}; гаусс даёт то же, только гладко.</span>,
        <span key={3}>Ядро {"$\\delta_{1a}$"} — нечётная пара пиков {"$\\pm1/a^2$"}: интеграл {"$\\approx\\tfrac1a\\big[\\varphi(-\\tfrac a2)-\\varphi(\\tfrac a2)\\big]\\to-\\varphi'(0)$"}. Но {"$-\\varphi'(0)$"} — это в точности действие {"$\\delta'$"} (ведь {"$\\int\\delta'\\varphi\\,dx=-\\varphi'(0)$"}), поэтому {"$\\delta_{1a}\\to\\delta'$"}: производная дельты «вынимает» минус производную пробной функции.</span>,
        <span key={4}>Сама {"$\\delta_a$"} при {"$a\\to0$"} ни к какой функции не сходится (пик уходит в бесконечность) — сходятся только интегралы с гладкими {"$\\varphi$"}. В этом и состоит смысл «обобщённой функции».</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Ядро</h4>
          <ButtonGroup value={kernel} setValue={setKernel} columns={1}
            options={[
              { value: 'box', label: 'Прямоугольник → δ' },
              { value: 'gauss', label: 'Гаусс → δ' },
              { value: 'd1a', label: "δ_{1a} → δ'" },
            ]} />
          <h4>Ширина</h4>
          <Slider label="a" value={a} setValue={setA} min={0.06} max={2} step={0.02} />
          <div className="ctl-note">Уменьшайте {"$a$"}: пик растёт, сужается, а интеграл «вынимает» нужное значение в нуле.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.DeltaSequenceViz = DeltaSequenceViz;
