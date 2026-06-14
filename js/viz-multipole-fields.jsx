/* eslint-disable no-undef */
// =====================================================
// Задачи 14–17 — поля мультиполей: монополь, диполь, квадруполь.
//   Силовые линии E (направление) от набора точечных зарядов; растёт угловая структура,
//   быстрее спадает поле: монополь ~1/r², диполь ~1/r³, квадруполь ~1/r⁴.
// =====================================================

function MultipoleFieldsViz() {
  const [mode, setMode] = useState('dipole');

  const charges = useMemo(() => {
    if (mode === 'monopole') return [{ q: 1, p: [0, 0] }];
    if (mode === 'dipole') return [{ q: 1, p: [0, 0.24] }, { q: -1, p: [0, -0.24] }];
    // квадруполь-«клевер»: +,−,+,− по углам
    return [
      { q: 1, p: [0.26, 0.26] }, { q: -1, p: [-0.26, 0.26] },
      { q: 1, p: [-0.26, -0.26] }, { q: -1, p: [0.26, -0.26] },
    ];
  }, [mode]);

  const canvasRef = useCanvas((ctx, W, H) => {
    const lim = 1.15;
    const T = makeTransform({ xMin: -lim, xMax: lim, yMin: -lim, yMax: lim, W, H, pad: 22 });
    drawAxes(ctx, T, { xLabel: '', yLabel: '', tickStep: 0.5, showTicks: false });

    // E-поле (нормированное направление) от суммы точечных зарядов
    const Efield = ([x, y]) => {
      let ex = 0, ey = 0;
      for (const c of charges) {
        const dx = x - c.p[0], dy = y - c.p[1];
        const r2 = dx * dx + dy * dy + 1e-4;
        const inv = c.q / (r2 * Math.sqrt(r2));
        ex += inv * dx; ey += inv * dy;
      }
      const m = Math.hypot(ex, ey) + 1e-9;
      return [ex / m, ey / m]; // единичный вектор вдоль E — ровные силовые линии
    };

    drawStreamlines(ctx, T, Efield, { seeds: 150, steps: 70, h: 0.025, color: 'rgba(42,94,158,0.4)', lineWidth: 1.2, arrowEvery: 18, arrowSize: 3.5 });

    // заряды
    for (const c of charges) {
      drawDot(ctx, T, c.p[0], c.p[1], { color: c.q > 0 ? '#a8392c' : '#2a5e9e', stroke: '#1c1810', r: 7, lineWidth: 1.5 });
      ctx.fillStyle = '#fbf6e9'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(c.q > 0 ? '+' : '−', T.X(c.p[0]), T.Y(c.p[1]));
    }

    const falloff = mode === 'monopole' ? 'E ~ 1/r²' : mode === 'dipole' ? 'E ~ 1/r³' : 'E ~ 1/r⁴';
    drawBadge(ctx, 12, 12, [{ text: falloff, color: '#2a5e9e' }]);
  }, [charges, mode]);

  return (
    <VizWrap
      title="Поля мультиполей"
      formula="φ = q/R + (d·n)/R² + Q_ab n_a n_b /2R³ + …"
      captionUnder="Силовые линии электрического поля для монополя, диполя и квадруполя (красный + и синий − — точечные заряды). Чем выше мультиполь, тем богаче угловая структура и тем быстрее спадает поле на больших расстояниях. Это наглядно объясняет, зачем нужно мультипольное разложение: далёкое поле любой системы — это сумма таких «эталонных» картинок."
      legend={[
        { c: '#a8392c', t: 'заряд +' },
        { c: '#2a5e9e', t: 'заряд −' },
        { c: 'rgba(42,94,158,0.6)', t: 'силовые линии E' },
      ]}
      steps={[
        <span key={0}>Потенциал любой ограниченной системы зарядов на больших {"$R$"} раскладывается в ряд по {"$1/R$"}: {"$\\varphi=\\dfrac{q}{R}+\\dfrac{(\\mathbf d\\cdot\\mathbf n)}{R^2}+\\dfrac{Q_{ab}n_an_b}{2R^3}+\\dots$"} (см. <a href="#z2-intro-static">аппарат</a>). Каждый член — отдельный мультиполь.</span>,
        <span key={1}>Монополь — один заряд {"$q$"}: поле {"$\\mathbf E=q\\mathbf n/R^2$"}, линии расходятся радиально, спад {"$1/R^2$"}.</span>,
        <span key={2}>Диполь — пара {"$+,-$"} (полный заряд 0, но {"$\\mathbf d\\neq0$"}): линии идут от плюса к минусу, поле {"$\\mathbf E=[3\\mathbf n(\\mathbf d\\cdot\\mathbf n)-\\mathbf d]/R^3$"}, спад {"$1/R^3$"}. Именно это поле входит в энергию двух диполей (<a href="#p14">задача 14</a>).</span>,
        <span key={3}>Квадруполь — четыре заряда {"$+,-,+,-$"} (и заряд, и диполь нулевые): остаётся бесследовый тензор {"$Q_{ab}=\\sum q_a(3x_ax_b-r^2\\delta_{ab})$"}, поле спадает как {"$1/R^4$"}. Это случай эллипсоида (<a href="#p15">задача 15</a>) и точечных мультиполей из {"$\\delta'$"}, {"$\\delta''$"} (<a href="#p17">задача 17</a>).</span>,
        <span key={4}>Переключайте мультиполь: чем выше его порядок {"$l$"}, тем больше «лепестков» в угловой картине (узлов, где поле меняет знак) и тем быстрее, как {"$1/R^{\\,l+2}$"}, поле гаснет вдали. Поэтому вдали доминирует низший ненулевой мультиполь.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Мультиполь</h4>
          <ButtonGroup value={mode} setValue={setMode} columns={1}
            options={[
              { value: 'monopole', label: 'Монополь (заряд)' },
              { value: 'dipole', label: 'Диполь' },
              { value: 'quadrupole', label: 'Квадруполь' },
            ]} />
          <div className="ctl-note">Полный заряд диполя и квадруполя равен нулю — далёкое поле создаёт уже не заряд, а форма распределения.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.MultipoleFieldsViz = MultipoleFieldsViz;
