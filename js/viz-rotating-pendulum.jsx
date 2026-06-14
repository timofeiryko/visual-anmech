/* eslint-disable no-undef */
// =====================================================
// Задача 1(з) — маятник во вращающейся плоскости.
// Слева: эффективный потенциал U_eff(θ) (в единицах ml²) меняется с Ω.
// Справа: вилочная бифуркация θ*(Ω).
//   U_eff = −(g/l)cosθ − ½Ω²sin²θ;  Ω_c=√(g/l);  cosθ*=(g/l)/Ω².
//   ω²(0)=g/l−Ω²;  ω²(θ*)=Ω²−(g/l)²/Ω².
// =====================================================

function RotatingPendulumViz() {
  const [Omega, setOmega] = useState(0.6);
  const [gl, setGl] = useState(1.0);     // g/l

  const Wc = Math.sqrt(gl);              // критическая Ω
  const supercrit = Omega * Omega > gl;
  const thetaStar = supercrit ? Math.acos(gl / (Omega * Omega)) : 0;

  const piFmt = (x) => {
    const n = x / Math.PI;
    if (Math.abs(n) < 1e-3) return '0';
    if (Math.abs(n - Math.round(n)) < 1e-3) {
      const k = Math.round(n); return k === 1 ? 'π' : k === -1 ? '−π' : `${k}π`;
    }
    if (Math.abs(n * 2 - Math.round(n * 2)) < 1e-3) {
      const k = Math.round(n * 2);
      if (k === 1) return 'π/2'; if (k === -1) return '−π/2';
      if (k === 3) return '3π/2'; if (k === -3) return '−3π/2';
    }
    return '';
  };

  // ---- LEFT: effective potential ----
  const potRef = useCanvas((ctx, W, H) => {
    const Ueff = (th) => -gl * Math.cos(th) - 0.5 * Omega * Omega * Math.sin(th) * Math.sin(th);
    let lo = Infinity, hi = -Infinity;
    const N = 400, curve = [];
    for (let i = 0; i <= N; i++) {
      const th = -Math.PI + (i / N) * (2 * Math.PI);
      const u = Ueff(th); curve.push([th, u]);
      lo = Math.min(lo, u); hi = Math.max(hi, u);
    }
    const pad = 0.15 * (hi - lo || 1);
    const T = makeTransform({ xMin: -Math.PI, xMax: Math.PI, yMin: lo - pad, yMax: hi + pad, W, H, pad: 44 });
    drawAxes(ctx, T, { xLabel: 'θ', yLabel: '', tickStep: Math.PI / 2, xTickFormatter: piFmt });
    drawPath(ctx, T, curve, { color: '#2a5e9e', lineWidth: 2.6 });

    // equilibria
    if (supercrit) {
      drawDot(ctx, T, thetaStar, Ueff(thetaStar), { color: '#fbf6e9', stroke: '#1f8a76', r: 6, lineWidth: 2.4 });
      drawDot(ctx, T, -thetaStar, Ueff(-thetaStar), { color: '#fbf6e9', stroke: '#1f8a76', r: 6, lineWidth: 2.4 });
      // unstable top
      ctx.save(); ctx.strokeStyle = '#a8392c'; ctx.lineWidth = 2.4;
      const px = T.X(0), py = T.Y(Ueff(0)), r = 5;
      ctx.beginPath(); ctx.moveTo(px - r, py - r); ctx.lineTo(px + r, py + r);
      ctx.moveTo(px + r, py - r); ctx.lineTo(px - r, py + r); ctx.stroke(); ctx.restore();
    } else {
      drawDot(ctx, T, 0, Ueff(0), { color: '#fbf6e9', stroke: '#1f8a76', r: 6, lineWidth: 2.4 });
    }

    // readout
    const w2 = supercrit ? (Omega * Omega - gl * gl / (Omega * Omega)) : (gl - Omega * Omega);
    drawBadge(ctx, 12, 34, [
      { text: supercrit ? `режим: наклон θ* = ${thetaStar.toFixed(2)}` : 'режим: низ θ = 0', color: supercrit ? '#1f8a76' : '#2a5e9e' },
      { text: `ω = ${Math.sqrt(Math.max(0, w2)).toFixed(3)}`, color: '#b8581f' },
    ]);
  }, [Omega, gl, supercrit, thetaStar, Wc]);

  // ---- RIGHT: bifurcation diagram θ*(Ω) ----
  const bifRef = useCanvas((ctx, W, H) => {
    const Omax = 2.8;
    const T = makeTransform({ xMin: 0, xMax: Omax, yMin: -1.8, yMax: 1.8, W, H, pad: 44 });
    drawAxes(ctx, T, { xLabel: 'Ω', yLabel: '', tickStep: 0.5, yTickFormatter: piFmt });

    // θ=0 branch: stable then unstable
    const stable0 = []; const unstable0 = [];
    for (let i = 0; i <= 200; i++) {
      const w = (i / 200) * Omax;
      (w * w <= gl ? stable0 : unstable0).push([w, 0]);
    }
    drawPath(ctx, T, stable0, { color: '#2a5e9e', lineWidth: 3 });
    drawPath(ctx, T, unstable0, { color: '#a8392c', lineWidth: 2, dashed: true });

    // side branches
    const up = [], dn = [];
    for (let i = 0; i <= 300; i++) {
      const w = (i / 300) * Omax;
      if (w * w > gl) {
        const th = Math.acos(gl / (w * w));
        up.push([w, th]); dn.push([w, -th]);
      }
    }
    drawPath(ctx, T, up, { color: '#2a5e9e', lineWidth: 3 });
    drawPath(ctx, T, dn, { color: '#2a5e9e', lineWidth: 3 });

    // Ω_c marker
    ctx.save();
    ctx.strokeStyle = 'rgba(60,55,40,0.35)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(T.X(Wc), T.Y(-1.8)); ctx.lineTo(T.X(Wc), T.Y(1.8)); ctx.stroke();
    ctx.setLineDash([]); ctx.fillStyle = 'rgba(60,55,40,0.6)'; ctx.font = '11px JetBrains Mono, monospace';
    ctx.textAlign = 'center'; ctx.fillText('Ω_c', T.X(Wc), T.Y(1.8) - 4);
    ctx.restore();

    // current Ω + equilibria
    ctx.save();
    ctx.strokeStyle = '#b8581f'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(T.X(Omega), T.Y(-1.8)); ctx.lineTo(T.X(Omega), T.Y(1.8)); ctx.stroke();
    ctx.restore();
    if (supercrit) {
      drawDot(ctx, T, Omega, thetaStar, { color: '#1f8a76', stroke: '#1c1810', r: 5, lineWidth: 1.8 });
      drawDot(ctx, T, Omega, -thetaStar, { color: '#1f8a76', stroke: '#1c1810', r: 5, lineWidth: 1.8 });
    } else {
      drawDot(ctx, T, Omega, 0, { color: '#1f8a76', stroke: '#1c1810', r: 5, lineWidth: 1.8 });
    }
  }, [Omega, gl, supercrit, thetaStar, Wc]);

  return (
    <div>
      <div className="viz-wrap viz-twin">
        <div className="viz-header">
          Маятник во вращающейся плоскости
          <span className="formula">U_eff = −(g/l)cos θ − ½Ω²sin²θ</span>
        </div>
        <div className="viz-twin-grid">
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Эффективный потенциал</div>
            <canvas ref={potRef} />
            <VizLegend items={[
              { c: '#2a5e9e', t: 'U_eff(θ)' },
              { c: '#1f8a76', t: 'устойчивое равновесие' },
              { c: '#a8392c', t: 'неустойчивое (×)' },
            ]} />
          </div>
          <div className="viz-canvas-host" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 10, left: 14, fontFamily: 'Source Serif Pro, serif', fontSize: 13, color: 'var(--fg-mute)', pointerEvents: 'none', zIndex: 2 }}>Бифуркация θ*(Ω)</div>
            <canvas ref={bifRef} />
            <VizLegend items={[
              { c: '#2a5e9e', t: 'устойчивые ветви θ*(Ω)' },
              { c: '#a8392c', t: 'неустойчивая ветвь θ=0' },
              { c: '#b8581f', t: 'текущая Ω' },
              { c: '#1f8a76', t: 'равновесия при этой Ω' },
            ]} />
          </div>
        </div>
        <div className="viz-controls viz-twin-controls">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <h4>Управление</h4>
              <Slider label="Угловая скорость Ω" value={Omega} setValue={setOmega} min={0} max={2.8} step={0.01} />
              <Slider label="g/l" value={gl} setValue={setGl} min={0.3} max={2.0} step={0.01} />
            </div>
            <div className="ctl-note" style={{ paddingTop: 6 }}>
              Пока {"$\\Omega<\\Omega_c=\\sqrt{g/l}$"} устойчив низ ({"$\\theta=0$"}), а частота
              {" "}{"$\\omega=\\sqrt{g/l-\\Omega^2}$"} падает к нулю. За порогом низ «выключается»
              и рождаются два наклонных положения — это вилочная бифуркация.
            </div>
          </div>
        </div>
      </div>
      <div className="viz-caption">
        Сплошные синие ветви — устойчивые равновесия, красный пунктир — потерявшее устойчивость {"$\\theta=0$"}.
        Двигайте Ω: при переходе через {"$\\Omega_c$"} одна яма потенциала плавно превращается в две.
      </div>
      <VizSteps steps={[
        <span key={0}>Слева — эффективный потенциал {"$U_{\\text{eff}}(\\theta)=-(g/l)\\cos\\theta-\\tfrac12\\Omega^2\\sin^2\\theta$"} (в единицах {"$ml^2$"}); справа — диаграмма равновесий {"$\\theta_*(\\Omega)$"}.</span>,
        <span key={1}>Два конкурента: гравитация {"$-(g/l)\\cos\\theta$"} тянет груз вниз, центробежный член {"$-\\tfrac12\\Omega^2\\sin^2\\theta$"} выталкивает его от оси вращения. Их баланс задаёт форму ямы.</span>,
        <span key={2}>Пока {"$\\Omega<\\Omega_c=\\sqrt{g/l}$"} минимум один — {"$\\theta=0$"}, а частота малых колебаний {"$\\omega^2=g/l-\\Omega^2$"} падает к нулю на пороге: дно ямы становится плоским ({"$U''\\to0$"}).</span>,
        <span key={3}>За порогом {"$\\theta=0$"} превращается в максимум (красный крест), и рождаются два симметричных минимума {"$\\cos\\theta_*=g/(\\Omega^2 l)$"} с частотой {"$\\omega^2=\\Omega^2-(g/l)^2/\\Omega^2$"}. Это вилочная бифуркация.</span>,
        <span key={4}>Двигайте {"$\\Omega$"}: оранжевая линия скользит по диаграмме справа, а яма слева плавно расщепляется на две при переходе через {"$\\Omega_c$"} (серый пунктир). Ползунок {"$g/l$"} сдвигает сам порог.</span>,
      ]} />
    </div>
  );
}

window.RotatingPendulumViz = RotatingPendulumViz;
