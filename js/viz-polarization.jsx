/* eslint-disable no-undef */
// =====================================================
// Задача 20 — поляризация суммы двух взаимно перпендикулярных волн.
//   E_x = a_x cos(ωt),  E_y = a_y cos(ωt − δ).
//   Конец вектора E рисует фигуру Лиссажу: прямая (δ=0,π), эллипс, круг (a_x=a_y, δ=±π/2).
//   Знак sin δ задаёт направление обхода (правая/левая поляризация).
// =====================================================

function PolarizationViz() {
  const [delta, setDelta] = useState(Math.PI / 2);
  const [ay, setAy] = useState(1.0);
  const [running, setRunning] = useState(true);
  const tRef = useRef(0);
  const cvsRef = useRef(null);
  const ax = 1;

  // классификация поляризации
  const kind = (() => {
    const s = Math.sin(delta);
    const lin = Math.abs(s) < 1e-3; // δ ≈ 0 или π
    if (lin) return { name: 'линейная', hand: '' };
    const circ = Math.abs(ay - ax) < 1e-2 && Math.abs(Math.abs(s) - 1) < 1e-2;
    const hand = s > 0 ? 'против часовой' : 'по часовой';
    return { name: circ ? 'круговая' : 'эллиптическая', hand };
  })();

  useEffect(() => {
    let raf = 0, lastT = performance.now(), alive = true;
    const w = 1.6;
    const tick = (now) => {
      if (!alive) return;
      try {
        const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
        if (running) tRef.current += dt;
        const t = tRef.current;
        const cvs = cvsRef.current;
        if (cvs) {
          const { ctx, W, H } = setupCanvas(cvs);
          const lim = 1.45;
          const T = makeTransform({ xMin: -lim, xMax: lim, yMin: -lim, yMax: lim, W, H, pad: 38 });
          drawAxes(ctx, T, { xLabel: 'E_x', yLabel: 'E_y', tickStep: 0.5 });

          // полная фигура поляризации (замкнутая кривая по фазе φ)
          const fig = [];
          for (let i = 0; i <= 240; i++) {
            const ph = (i / 240) * 2 * Math.PI;
            fig.push([ax * Math.cos(ph), ay * Math.cos(ph - delta)]);
          }
          drawPath(ctx, T, fig, { color: '#6b4290', lineWidth: 2.6 });

          // мгновенные компоненты
          const Ex = ax * Math.cos(w * t);
          const Ey = ay * Math.cos(w * t - delta);

          // «тени» компонент на осях — две перпендикулярные волны
          drawDot(ctx, T, Ex, -lim + 0.08, { color: '#2a5e9e', stroke: '#1c1810', r: 4, lineWidth: 1 });
          drawDot(ctx, T, -lim + 0.08, Ey, { color: '#b8581f', stroke: '#1c1810', r: 4, lineWidth: 1 });
          // пунктир-проекции
          ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(60,55,40,0.5)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(T.X(Ex), T.Y(Ey)); ctx.lineTo(T.X(Ex), T.Y(-lim + 0.08)); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(T.X(Ex), T.Y(Ey)); ctx.lineTo(T.X(-lim + 0.08), T.Y(Ey)); ctx.stroke();
          ctx.restore();

          // мгновенный вектор E
          drawArrowWorld(ctx, T, 0, 0, Ex, Ey, { color: '#a8392c', lineWidth: 2.6, headSize: 11 });
          drawDot(ctx, T, Ex, Ey, { color: '#fbf6e9', stroke: '#a8392c', r: 5, lineWidth: 2 });

          drawBadge(ctx, 12, 12, [
            { text: `${kind.name}${kind.hand ? ' · ' + kind.hand : ''}`, color: '#6b4290' },
            `δ = ${(delta / Math.PI).toFixed(2)}π,  a_y/a_x = ${ay.toFixed(2)}`,
          ]);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[polarization tick]', err); alive = false; }
    };
    tick(performance.now());
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [delta, ay, running, kind.name, kind.hand]);

  return (
    <VizWrap
      title="Поляризация суммы двух волн"
      formula="E_x = a_x cos ωt,  E_y = a_y cos(ωt − δ)"
      captionUnder="Фиолетовая кривая — фигура, которую рисует конец суммарного вектора E (красная стрелка). Синяя и оранжевая точки на осях — мгновенные значения двух перпендикулярных волн. При δ=0,π фигура вырождается в прямую (линейная поляризация); при равных амплитудах и δ=±π/2 — в окружность (круговая); в общем случае — эллипс."
      legend={[
        { c: '#6b4290', t: 'фигура поляризации' },
        { c: '#a8392c', t: 'суммарный вектор E' },
        { c: '#2a5e9e', t: 'компонента E_x' },
        { c: '#b8581f', t: 'компонента E_y' },
      ]}
      steps={[
        <span key={0}>Складываем две монохроматические волны одной частоты, поляризованные вдоль {"$x$"} и {"$y$"}: {"$E_x=a_x\\cos\\omega t$"}, {"$E_y=a_y\\cos(\\omega t-\\delta)$"}. Синяя и оранжевая точки на осях — это и есть две «исходные» волны; красная стрелка — их векторная сумма {"$\\mathbf E=(E_x,E_y)$"}.</span>,
        <span key={1}>За период {"$2\\pi/\\omega$"} конец вектора {"$\\mathbf E$"} обегает замкнутую кривую (фиолетовая). Исключив время из пары {"$E_x,E_y$"}, получаем уравнение эллипса: {"$\\dfrac{E_x^2}{a_x^2}+\\dfrac{E_y^2}{a_y^2}-\\dfrac{2E_xE_y}{a_xa_y}\\cos\\delta=\\sin^2\\delta$"}. Это общий вид — эллиптическая поляризация.</span>,
        <span key={2}>Предельные случаи. {"$\\delta=0$"} или {"$\\pi$"}: правая часть обнуляется, эллипс схлопывается в прямую {"$E_y=\\pm(a_y/a_x)E_x$"} — <b>линейная</b> поляризация. Равные амплитуды {"$a_x=a_y$"} и {"$\\delta=\\pm\\pi/2$"}: перекрёстный член исчезает, остаётся {"$E_x^2+E_y^2=a^2$"} — <b>круговая</b> (именно этот случай в условии задачи: амплитуды одинаковы).</span>,
        <span key={3}>Направление обхода задаёт знак {"$\\sin\\delta$"}: величина {"$E_x\\dot E_y-E_y\\dot E_x=a_xa_y\\,\\omega\\sin\\delta$"} постоянна во времени и определяет, по или против часовой стрелки крутится вектор (правая/левая поляризация). При {"$\\sin\\delta=0$"} вращения нет — отсюда и линейный случай.</span>,
        <span key={4}>Покрутите {"$\\delta$"} при {"$a_y/a_x=1$"}: фигура плавно перетекает прямая → эллипс → круг → эллипс → прямая. Это и есть ответ задачи: сумма двух перпендикулярных волн в общем случае эллиптически поляризована, а равные амплитуды со сдвигом {"$\\pi/2$"} дают круговую поляризацию.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Сдвиг фаз</h4>
          <Slider label="δ" value={delta} setValue={setDelta} min={0} max={2 * Math.PI} step={0.01}
            formatter={(v) => `${(v / Math.PI).toFixed(2)}π`} />
          <h4>Амплитуды</h4>
          <Slider label="a_y / a_x" value={ay} setValue={setAy} min={0.2} max={1.8} step={0.02} />
          <Toggle label="Время идёт" value={running} setValue={setRunning} />
          <div className="ctl-note">Условие задачи — равные амплитуды ({"$a_y/a_x=1$"}). Поставьте {"$\\delta=\\pm0.5\\pi$"}: получите круговую поляризацию.</div>
        </React.Fragment>
      }
    >
      <canvas ref={cvsRef} />
    </VizWrap>
  );
}

window.PolarizationViz = PolarizationViz;
