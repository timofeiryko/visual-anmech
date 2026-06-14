/* eslint-disable no-undef */
// =====================================================
// Задача 9 — гирация в медленно растущем B(t)=B₀(1+s·t). q/m=1.
// Вихревое E=(Ḃ/2)(y,−x) подкачивает p⊥; орбита сжимается, но p⊥²/B=const.
// Слева — спираль, справа — B, v и инвариант v²/B (нормированы).
// =====================================================

function AdiabaticBViz() {
  const [s, setS] = useState(0.15);
  const B0 = 1;

  // integrate once over a time window
  const data = useMemo(() => {
    const dt = 0.01, Ttot = 8;
    const n = Math.round(Ttot / dt);
    let x = 1, y = 0, vx = 0, vy = -1;
    const path = [[x, y]]; const ser = [];
    const Bd = B0 * s;
    const accel = (X, Y, VX, VY, B) => [(Bd / 2) * Y + VY * B, -(Bd / 2) * X - VX * B];
    for (let i = 0; i <= n; i++) {
      const t = i * dt; const B = B0 * (1 + s * t);
      const v = Math.hypot(vx, vy);
      ser.push([t, B, v, v * v / B]);
      const f = (S) => { const B2 = B0 * (1 + s * t); const a = accel(S[0], S[1], S[2], S[3], B2); return [S[2], S[3], a[0], a[1]]; };
      let S = [x, y, vx, vy];
      const k1 = f(S); const S2 = S.map((q, j) => q + dt / 2 * k1[j]); const k2 = f(S2);
      const S3 = S.map((q, j) => q + dt / 2 * k2[j]); const k3 = f(S3); const S4 = S.map((q, j) => q + dt * k3[j]); const k4 = f(S4);
      x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      vx += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); vy += dt / 6 * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
      path.push([x, y]);
    }
    return { path, ser, Ttot };
  }, [s]);

  const orbitRef = useCanvas((ctx, W, H) => {
    const T = makeTransform({ xMin: -1.3, xMax: 1.3, yMin: -1.3, yMax: 1.3, W, H, pad: 30 });
    drawAxes(ctx, T, { xLabel: 'x', yLabel: '', tickStep: 0.5, showTicks: false });
    drawDot(ctx, T, 0, 0, { color: '#c19614', stroke: '#1c1810', r: 4, lineWidth: 1.5 });
    drawPath(ctx, T, data.path, { color: '#2a5e9e', lineWidth: 1.5, clip: true });
    const last = data.path[data.path.length - 1];
    drawDot(ctx, T, last[0], last[1], { color: '#a8392c', stroke: '#1c1810', r: 5, lineWidth: 1.6 });
    drawBadge(ctx, 12, 34, ['орбита сжимается по мере роста B']);
  }, [data]);

  const traceRef = useCanvas((ctx, W, H) => {
    const ser = data.ser;
    const T = makeTransform({ xMin: 0, xMax: data.Ttot, yMin: 0, yMax: 3.2, W, H, pad: 44 });
    drawAxes(ctx, T, { xLabel: 't', yLabel: '', tickStep: 2 });
    const Bn = ser.map(p => [p[0], p[1] / ser[0][1]]);
    const vn = ser.map(p => [p[0], p[2] / ser[0][2]]);
    const mun = ser.map(p => [p[0], (p[3]) / ser[0][3]]);
    drawPath(ctx, T, Bn, { color: '#2a5e9e', lineWidth: 2.2 });
    drawPath(ctx, T, vn, { color: '#3d8a4c', lineWidth: 2.2 });
    drawPath(ctx, T, mun, { color: '#b8581f', lineWidth: 3 });
  }, [data]);

  return (
    <div>
      <div className="viz-wrap viz-twin">
        <div className="viz-header">Адиабатический инвариант<span className="formula">p⊥²/B = const при медленном B(t)</span></div>
        <div className="viz-twin-grid">
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Орбита (ведущий центр в нуле)</div>
            <canvas ref={orbitRef} />
            <VizLegend items={[
              { c: '#2a5e9e', t: 'траектория частицы' },
              { c: '#c19614', t: 'ведущий центр' },
              { c: '#a8392c', t: 'текущее положение' },
            ]} />
          </div>
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Во времени (нормировано)</div>
            <canvas ref={traceRef} />
            <VizLegend items={[
              { c: '#2a5e9e', t: 'B/B₀ — поле' },
              { c: '#3d8a4c', t: 'v/v₀ — скорость' },
              { c: '#b8581f', t: 'v²/B — инвариант' },
            ]} />
          </div>
        </div>
        <div className="viz-controls viz-twin-controls">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <h4>Параметр</h4>
              <Slider label="Скорость роста поля s" value={s} setValue={setS} min={0.02} max={1.2} step={0.01} />
            </div>
            <div className="ctl-note" style={{ paddingTop: 6 }}>
              При малом s (адиабатично) оранжевая кривая {"$v^2/B$"} идеально плоская: поле и скорость растут,
              радиус падает, а инвариант держится. Увеличьте s — адиабатичность нарушается, кривая «гуляет».
            </div>
          </div>
        </div>
      </div>
      <div className="viz-caption">
        Поле растёт ⇒ {"$B/B_0$"} (синяя) вверх, {"$v\\propto\\sqrt B$"} (зелёная) вверх, но магнитный момент
        {" "}{"$\\mu\\propto v^2/B$"} (оранжевая) остаётся постоянным — это и есть адиабатический инвариант.
      </div>
      <VizSteps steps={[
        <span key={0}>Слева — траектория заряда в плоскости, перпендикулярной полю {"$\\mathbf B$"}, которое медленно растёт: {"$B(t)=B_0(1+st)$"}. Справа — то же во времени: {"$B/B_0$"}, {"$v/v_0$"} и комбинация {"$v^2/B$"}, нормированные на начальные значения.</span>,
        <span key={1}>Рост {"$B$"} по закону Фарадея порождает вихревое электрическое поле {"$E_\\varphi=-\\tfrac{r}{2}\\dot B$"}. Именно оно совершает работу и разгоняет частицу: {"$v\\propto\\sqrt{B}$"} — зелёная кривая идёт как корень из синей.</span>,
        <span key={2}>Для финитного движения с медленно меняющимся параметром сохраняется действие {"$I=\\oint p\\,dq$"}. Для ларморовской окружности это даёт {"$p_\\perp^2/B=\\text{const}$"} — оранжевая кривая. Радиус {"$r_L=p_\\perp/qB\\propto1/\\sqrt{B}$"} падает, поэтому спираль слева сжимается.</span>,
        <span key={3}>Слайдер {"$s$"} задаёт скорость роста поля. Адиабатичность — это «{"$B$"} меняется мало за один оборот»: при малом {"$s$"} оранжевая линия идеально горизонтальна.</span>,
        <span key={4}>Выкрутите {"$s$"} вверх — изменение поля за оборот перестаёт быть малым, и инвариант «дышит»: {"$v^2/B$"} заметно гуляет. Это наглядная граница применимости адиабатического приближения.</span>,
      ]} />
    </div>
  );
}

window.AdiabaticBViz = AdiabaticBViz;
