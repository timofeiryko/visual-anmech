/* eslint-disable no-undef */
// =====================================================
// Задача 2 — волновые фронты S=const и ортогональные лучи.
// Метод: пускаем лучи (траектории) одной энергии из источника, отмечаем
// положения через равные времена t_k — это и есть фронты (принцип Гюйгенса).
//   свободно: лучи прямые, фронты окружности/плоскости;
//   центральное поле: лучи искривляются, фронты деформируются.
// =====================================================

function integrateRay(x, y, vx, vy, accel, n, dt) {
  const path = [[x, y]];
  for (let i = 0; i < n; i++) {
    const f = (s) => { const a = accel(s[0], s[1]); return [s[2], s[3], a[0], a[1]]; };
    let s = [x, y, vx, vy];
    const k1 = f(s);
    const s2 = s.map((v, j) => v + dt / 2 * k1[j]); const k2 = f(s2);
    const s3 = s.map((v, j) => v + dt / 2 * k2[j]); const k3 = f(s3);
    const s4 = s.map((v, j) => v + dt * k3[j]); const k4 = f(s4);
    x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    y += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    vx += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    vy += dt / 6 * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    path.push([x, y]);
  }
  return path;
}

function HJWavefrontsViz() {
  const [mode, setMode] = useState('central');
  const [Tmax, setTmax] = useState(3.0);
  const [k, setK] = useState(2.0);
  const [showRays, setShowRays] = useState(true);

  const canvasRef = useCanvas((ctx, W, H) => {
    const T = makeTransform({ xMin: -4, xMax: 4, yMin: -3, yMax: 3, W, H, pad: 38 });
    if (mode === 'free-radial') drawPolarGrid(ctx, T, { rings: 4, spokes: 12, showLabels: false });
    else drawAxes(ctx, T, { xLabel: 'x', yLabel: 'y', tickStep: 1 });

    const dt = 0.02, eps = 0.18;
    let accel = () => [0, 0], rays = [], src = null, attractor = null, closed = false;

    if (mode === 'free-radial') {
      const N = 48; for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI; rays.push([0, 0, Math.cos(a), Math.sin(a)]); }
      src = [0, 0]; closed = true;
    } else if (mode === 'free-plane') {
      const N = 21; for (let i = 0; i < N; i++) { const y = -2.5 + 5 * i / (N - 1); rays.push([-3.6, y, 1, 0]); }
    } else {
      attractor = [0, 0]; src = [-3, 0.5]; const v0 = 1.1, N = 29;
      for (let i = 0; i < N; i++) { const a = -1.0 + 2.0 * i / (N - 1); rays.push([src[0], src[1], v0 * Math.cos(a), v0 * Math.sin(a)]); }
      accel = (x, y) => { const r2 = x * x + y * y + eps * eps; const inv = k / Math.pow(r2, 1.5); return [-inv * x, -inv * y]; };
    }

    const n = Math.round(Tmax / dt);
    const paths = rays.map(r => integrateRay(r[0], r[1], r[2], r[3], accel, n, dt));

    if (showRays) paths.forEach(p => drawPath(ctx, T, p, { color: 'rgba(60,55,40,0.28)', lineWidth: 1.1, clip: true }));

    // wavefronts at equal times
    const fracs = [0.2, 0.4, 0.6, 0.8, 1.0];
    fracs.forEach(f => {
      const idx = Math.min(n, Math.round(f * n));
      const front = paths.map(p => p[idx]);
      if (closed) front.push(front[0]);
      const color = f === 1.0 ? '#b8581f' : `hsl(${205 - f * 25}, 55%, 46%)`;
      drawPath(ctx, T, front, { color, lineWidth: f === 1.0 ? 2.8 : 1.8, clip: true });
    });

    if (attractor) drawDot(ctx, T, attractor[0], attractor[1], { color: '#c19614', stroke: '#1c1810', r: 7, lineWidth: 2 });
    if (src) drawDot(ctx, T, src[0], src[1], { color: '#fbf6e9', stroke: '#a8392c', r: 5, lineWidth: 2 });
  }, [mode, Tmax, k, showRays]);

  return (
    <VizWrap
      title="Волновые фронты и лучи"
      formula="p = ∇S,  лучи ⟂ фронтам S = const"
      captionUnder="Цветные линии — изохроны: точки, до которых лучи доходят за равное время (принцип Гюйгенса). Для свободной частицы изохроны совпадают с фронтами действия S=const (прямые/окружности), и лучи им строго перпендикулярны. В центральном поле лучи искривляются; истинные фронты S=const сгущаются у центра (где частица быстрее), а нарисованные изохроны лишь качественно близки к ним."
      legend={[
        { c: 'rgba(60,55,40,0.28)', t: 'лучи (траектории)' },
        { c: 'hsl(195,55%,46%)', t: 'изохроны (равные времена)' },
        { c: '#b8581f', t: 'изохрона при t = T' },
        ...(mode === 'central' ? [{ c: '#c19614', t: 'притягивающий центр' }] : []),
        ...(mode !== 'free-plane' ? [{ c: '#a8392c', t: 'источник' }] : []),
      ]}
      steps={[
        <span key={0}>Серые линии — лучи: траектории частиц одной энергии, выпущенные веером. Цветные линии — изохроны: точки, до которых лучи дошли за равные времена {"$t_k$"} (принцип Гюйгенса); оранжевая — последняя, {"$t=T$"}.</span>,
        <span key={1}>За картинкой — уравнение Гамильтона–Якоби {"$\\partial S/\\partial t+H(q,\\partial S/\\partial q)=0$"}. Так как {"$\\mathbf p=\\nabla S$"}, импульс в каждой точке перпендикулярен поверхности {"$S=\\mathrm{const}$"} — лучи всюду пересекают фронты под прямым углом.</span>,
        <span key={2}>(а), (б) — свободная частица: полный интеграл {"$S=\\alpha x+\\beta y-Et$"} даёт плоские фронты и прямые лучи; для точечного источника (полярные координаты, {"$\\alpha_\\varphi=0$"}) фронты — окружности, лучи — радиусы.</span>,
        <span key={3}>(в) — центральное поле {"$U(r)$"}: лучи искривляются к золотому центру. Здесь изохроны и истинные фронты {"$S=\\mathrm{const}$"} расходятся: фронт движется со скоростью {"$u=E/p$"}, поэтому настоящие фронты сгущаются у центра (где частица быстра), а нарисованные изохроны — наоборот реже. Картинка передаёт идею качественно; строгая перпендикулярность лучам — свойство именно фронтов {"$S=\\mathrm{const}$"}.</span>,
        <span key={4}>Слайдер «Время t» наращивает длину лучей — фронты разбегаются от источника; «Сила поля k» усиливает кривизну лучей в центральном случае. Сравните, как один и тот же набор лучей даёт совсем разные фронты.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Случай</h4>
          <ButtonGroup value={mode} setValue={setMode} columns={1}
            options={[
              { value: 'free-plane', label: '(а) свободно, плоский фронт' },
              { value: 'free-radial', label: '(б) свободно, точечный источник' },
              { value: 'central', label: '(в) центральное поле U(r)' },
            ]} />
          <h4>Параметры</h4>
          <Slider label="Время t" value={Tmax} setValue={setTmax} min={0.4} max={5} step={0.05} />
          {mode === 'central' ? <Slider label="Сила поля k" value={k} setValue={setK} min={0.3} max={4} step={0.05} /> : null}
          <Toggle label="Показывать лучи" value={showRays} setValue={setShowRays} />
          <div className="ctl-note">Двигайте «Время» — фронты разбегаются от источника. В центральном поле видно, как они огибают притягивающий центр.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.HJWavefrontsViz = HJWavefrontsViz;
