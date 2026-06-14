/* eslint-disable no-undef */
// =====================================================
// Задача 1(ж) — неваляшка: качение без проскальзывания на сфере радиуса R.
// ℓ = R−H (центр масс ниже центра сферы). Полный лагранжиан:
//   A(φ)=I+M(R²+ℓ²−2Rℓcosφ),  Aφ̈ + ½A'φ̇² + Mgℓ sinφ = 0.
//   малые колебания: ω² = Mg(R−H)/(I+MH²).
// =====================================================

function RolyPolyViz() {
  const [R, setR] = useState(1.0);
  const [hRatio, setHRatio] = useState(0.5);   // H/R
  const [I, setI] = useState(0.5);             // момент инерции (M=1)
  const [running, setRunning] = useState(true);
  const stateRef = useRef({ phi: 0.8, phid: 0 });
  const canvasElRef = useRef(null);

  // reset initial angle on demand
  const launch = (a) => { stateRef.current = { phi: a, phid: 0 }; };

  useEffect(() => {
    let raf = 0, lastT = performance.now(), alive = true;
    const g = 9.8, M = 1;

    const tick = (now) => {
      if (!alive) return;
      try {
        const dt = Math.min(0.03, (now - lastT) / 1000);
        lastT = now;
        const ell = R * (1 - hRatio);   // R − H
        const H = R * hRatio;

        if (running) {
          const acc = ([phi, phid]) => {
            const A = I + M * (R * R + ell * ell - 2 * R * ell * Math.cos(phi));
            const num = M * R * ell * Math.sin(phi) * phid * phid + M * g * ell * Math.sin(phi);
            return [phid, -num / A];
          };
          const s = rk4Step((t, y) => acc(y), 0, [stateRef.current.phi, stateRef.current.phid], dt);
          if (isFinite(s[0]) && isFinite(s[1])) stateRef.current = { phi: s[0], phid: s[1] };
        }

        const cvs = canvasElRef.current;
        if (cvs) {
          const { ctx, W, Hc } = (() => { const r = setupCanvas(cvs); return { ctx: r.ctx, W: r.W, Hc: r.H }; })();
          ctx.fillStyle = '#fbf6e9'; ctx.fillRect(0, 0, W, Hc);

          const phi = stateRef.current.phi;
          const s = Math.min(W, Hc) * 0.30 / R;          // px per length
          const cx = W / 2;
          const groundY = Hc * 0.82;
          const cyC = groundY - R * s;                    // sphere center (always height R)

          // ground
          ctx.strokeStyle = 'rgba(60,55,40,0.5)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(20, groundY); ctx.lineTo(W - 20, groundY); ctx.stroke();
          // hatching
          ctx.strokeStyle = 'rgba(60,55,40,0.18)'; ctx.lineWidth = 1;
          for (let x = 30; x < W - 20; x += 16) {
            ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x - 8, groundY + 9); ctx.stroke();
          }

          // body = spherical base (circle radius R about C)
          ctx.save();
          ctx.fillStyle = 'rgba(42,94,158,0.10)';
          ctx.strokeStyle = '#2a5e9e'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(cx, cyC, R * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();

          // body orientation mark (radius rotated by φ)
          ctx.strokeStyle = 'rgba(60,55,40,0.35)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(cx, cyC);
          ctx.lineTo(cx + R * s * Math.sin(phi + 2.3), cyC + R * s * Math.cos(phi + 2.3)); ctx.stroke();

          // contact point (directly below C)
          ctx.fillStyle = '#a8392c';
          ctx.beginPath(); ctx.arc(cx, groundY, 4, 0, Math.PI * 2); ctx.fill();

          // line C → G, and center of mass
          const Gx = cx + s * ell * Math.sin(phi);
          const Gy = cyC + s * ell * Math.cos(phi);
          ctx.strokeStyle = '#564f43'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx, cyC); ctx.lineTo(Gx, Gy); ctx.stroke();
          // sphere center
          ctx.fillStyle = '#1c1810'; ctx.beginPath(); ctx.arc(cx, cyC, 3.5, 0, Math.PI * 2); ctx.fill();
          // CoM (heavy)
          ctx.save();
          ctx.shadowColor = '#b8581f'; ctx.shadowBlur = 8;
          ctx.fillStyle = '#b8581f';
          ctx.beginPath(); ctx.arc(Gx, Gy, 9, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // vertical reference
          ctx.save(); ctx.strokeStyle = 'rgba(60,55,40,0.25)'; ctx.setLineDash([3, 4]);
          ctx.beginPath(); ctx.moveTo(cx, cyC); ctx.lineTo(cx, cyC + R * s + 14); ctx.stroke(); ctx.restore();

          // readout
          const omega = Math.sqrt(Math.max(0, M * g * (R - H) / (I + M * H * H)));
          drawBadge(ctx, 12, 12, [
            `R=${R.toFixed(2)}  H=${H.toFixed(2)}  I=${I.toFixed(2)}`,
            { text: `ω = √(Mg(R−H)/(I+MH²)) = ${omega.toFixed(2)}`, color: '#b8581f' },
          ]);
        }
        raf = requestAnimationFrame(tick);
      } catch (err) { console.error('[roly tick]', err); alive = false; }
    };
    tick(performance.now());   // первый кадр сразу (rAF приостановлен на скрытой вкладке)
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [R, hRatio, I, running]);

  return (
    <VizWrap
      title="Неваляшка: качение без проскальзывания"
      formula="Aφ̈ + ½A'φ̇² + Mgℓ sin φ = 0"
      captionUnder="Сфера радиуса R катится по полу; тяжёлый центр масс на высоте H<R возвращает игрушку в вертикаль. Мгновенная ось вращения — точка контакта (красная), поэтому эффективная инерция I+MH²."
      legend={[
        { c: '#2a5e9e', t: 'сферическое основание R' },
        { c: '#b8581f', t: 'центр масс G' },
        { c: '#1c1810', t: 'центр сферы C' },
        { c: '#a8392c', t: 'точка контакта' },
      ]}
      steps={[
        <span key={0}>Неваляшка «в разрезе»: синяя окружность — сферическое основание радиуса {"$R$"}, чёрная точка — его центр {"$C$"} (при качении всегда на высоте {"$R$"}), оранжевая — тяжёлый центр масс {"$G$"} на расстоянии {"$\\ell=R-H$"} ниже {"$C$"}.</span>,
        <span key={1}>Качение без проскальзывания: мгновенная ось вращения — точка контакта (красная). Здесь интегрируется точное уравнение {"$A\\ddot\\varphi+\\tfrac12 A'\\dot\\varphi^2+Mg\\ell\\sin\\varphi=0$"} с {"$A(\\varphi)=I+M(R^2+\\ell^2-2R\\ell\\cos\\varphi)$"}.</span>,
        <span key={2}>При наклоне центр масс поднимается: {"$U=Mg(R-\\ell\\cos\\varphi)$"}, откуда возвращающая «жёсткость» {"$U''(0)=Mg(R-H)$"}. Инерция около вертикали — {"$A(0)=I+MH^2$"} (Гюйгенс–Штейнер относительно точки контакта).</span>,
        <span key={3}>Их отношение даёт частоту малых колебаний {"$\\omega=\\sqrt{Mg(R-H)/(I+MH^2)}$"} — она показана в плашке и напрямую управляется ползунками {"$R$"}, {"$H/R$"}, {"$I$"}.</span>,
        <span key={4}>Предельный случай: при {"$H\\to R$"} центр масс совпадает с центром сферы, возвращающий момент исчезает и {"$\\omega\\to0$"}. Кнопка «большой угол» показывает ангармонизм — при большом размахе качание заметно медленнее, чем по формуле малых колебаний.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Геометрия</h4>
          <Slider label="Радиус основания R" value={R} setValue={setR} min={0.5} max={1.6} step={0.01} />
          <Slider label="Высота ц.м. H/R" value={hRatio} setValue={setHRatio} min={0.1} max={0.95} step={0.01} />
          <Slider label="Момент инерции I" value={I} setValue={setI} min={0.1} max={2} step={0.01} />
          <h4>Запуск</h4>
          <Toggle label="Время идёт" value={running} setValue={setRunning} />
          <div className="ctl-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <div className="ctl-btn" onClick={() => launch(0.4)}>Малый угол</div>
            <div className="ctl-btn" onClick={() => launch(1.1)}>Большой</div>
          </div>
          <div className="ctl-note">При {"$H\\to R$"} центр масс уходит в центр сферы — возвращающий момент исчезает, {"$\\omega\\to0$"}.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasElRef} />
    </VizWrap>
  );
}

window.RolyPolyViz = RolyPolyViz;
