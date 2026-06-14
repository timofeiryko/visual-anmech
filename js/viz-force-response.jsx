/* eslint-disable no-undef */
// =====================================================
// Задача 4(б) — отклик покоящейся частицы (m=1) на f=Aθ(t)+Bδ(t)+Cδ'(t).
//   ẍ = Aθ + Bδ + Cδ';  ẋ = (At+B)θ + Cδ;  x = (At²/2+Bt+C)θ.
// Три графика друг под другом на одном холсте.
// =====================================================

function ForceResponseViz() {
  const [A, setA] = useState(1.0);
  const [B, setB] = useState(1.0);
  const [C, setC] = useState(0.6);

  const canvasRef = useCanvas((ctx, W, H) => {
    ctx.fillStyle = '#fbf6e9'; ctx.fillRect(0, 0, W, H);
    const tMin = -1, tMax = 3;
    const padL = 50, padR = 16, padT = 24, gap = 18;
    const bandH = (H - padT - gap * 2 - 16) / 3;
    const bw = W - padL - padR;
    const Xof = (t) => padL + (t - tMin) / (tMax - tMin) * bw;

    const band = (idx, label, yMin, yMax, drawer) => {
      const y0 = padT + idx * (bandH + gap);
      const Y = (v) => y0 + bandH - (v - yMin) / (yMax - yMin) * bandH;
      // frame + zero line
      ctx.strokeStyle = 'rgba(60,55,40,0.18)'; ctx.lineWidth = 1;
      ctx.strokeRect(padL, y0, bw, bandH);
      ctx.strokeStyle = 'rgba(60,55,40,0.4)';
      ctx.beginPath(); ctx.moveTo(padL, Y(0)); ctx.lineTo(padL + bw, Y(0)); ctx.stroke();
      // t=0 vertical
      ctx.strokeStyle = 'rgba(60,55,40,0.2)'; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(Xof(0), y0); ctx.lineTo(Xof(0), y0 + bandH); ctx.stroke(); ctx.setLineDash([]);
      // label
      ctx.fillStyle = 'rgba(60,55,40,0.85)'; ctx.font = 'italic 14px Source Serif Pro, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(label, padL + 6, y0 + 4);
      drawer(Xof, Y, y0);
    };

    const arrow = (ctx, x, yBase, yTip, color, txt) => {
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x, yTip); ctx.stroke();
      const dir = yTip < yBase ? -1 : 1;
      ctx.beginPath(); ctx.moveTo(x, yTip); ctx.lineTo(x - 4, yTip + dir * 7); ctx.lineTo(x + 4, yTip + dir * 7); ctx.closePath(); ctx.fill();
      if (txt) { ctx.font = '11px JetBrains Mono, monospace'; ctx.textAlign = 'center'; ctx.fillText(txt, x, yTip + (dir < 0 ? -6 : 12)); }
    };

    // Band 1: acceleration
    band(0, 'ẍ(t)', -1.6, 2.2, (X, Y, y0) => {
      ctx.strokeStyle = '#2a5e9e'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(X(tMin), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.lineTo(X(0), Y(A)); ctx.lineTo(X(tMax), Y(A)); ctx.stroke();
      if (Math.abs(B) > 1e-3) arrow(ctx, X(0) - 5, Y(0), Y(0) - 28 * Math.sign(B), '#a8392c', 'Bδ');
      if (Math.abs(C) > 1e-3) { arrow(ctx, X(0) + 6, Y(0), Y(0) - 24 * Math.sign(C), '#6b4290', ''); arrow(ctx, X(0) + 12, Y(0), Y(0) + 24 * Math.sign(C), '#6b4290', "Cδ'"); }
    });
    // Band 2: velocity
    band(1, 'ẋ(t)', -0.6, 3.4, (X, Y, y0) => {
      ctx.strokeStyle = '#3d8a4c'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(X(tMin), Y(0)); ctx.lineTo(X(0), Y(0));
      // jump to B at t=0, then slope A
      ctx.lineTo(X(0), Y(B));
      for (let i = 0; i <= 100; i++) { const t = (i / 100) * tMax; ctx.lineTo(X(t), Y(A * t + B)); }
      ctx.stroke();
      if (Math.abs(C) > 1e-3) arrow(ctx, X(0) + 8, Y(0), Y(0) - 26 * Math.sign(C), '#6b4290', 'Cδ');
    });
    // Band 3: position
    band(2, 'x(t)', -0.4, 3.6, (X, Y, y0) => {
      ctx.strokeStyle = '#b8581f'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(X(tMin), Y(0)); ctx.lineTo(X(0), Y(0));
      // jump by C at t=0, then parabola
      ctx.lineTo(X(0), Y(C));
      for (let i = 0; i <= 120; i++) { const t = (i / 120) * tMax; ctx.lineTo(X(t), Y(A * t * t / 2 + B * t + C)); }
      ctx.stroke();
    });
  }, [A, B, C]);

  return (
    <VizWrap
      title="Отклик частицы на сингулярные силы"
      formula="ẍ = Aθ(t) + Bδ(t) + Cδ'(t),  m = 1"
      captionUnder="Постоянная сила Aθ даёт параболу x(t). Толчок Bδ скачком меняет скорость (излом x). «Дублет» Cδ' скачком меняет саму координату. Каждая более сингулярная сила сдвигает на один порядок резче."
      legend={[
        { c: '#2a5e9e', t: 'ẍ — ускорение' },
        { c: '#3d8a4c', t: 'ẋ — скорость' },
        { c: '#b8581f', t: 'x — координата' },
        { c: '#a8392c', t: 'толчок Bδ' },
        { c: '#6b4290', t: 'дублет Cδ′' },
      ]}
      steps={[
        <span key={0}>Три полосы — одна история сверху вниз: ускорение {"$\\ddot x(t)$"} (равно силе, так как {"$m=1$"}), скорость {"$\\dot x(t)$"}, координата {"$x(t)$"}. Пунктир — момент {"$t=0$"}; стрелки — {"$\\delta$"}-образные вклады, которые нельзя нарисовать конечным графиком.</span>,
        <span key={1}>Решение — два интегрирования подряд: {"$\\ddot x=A\\theta+B\\delta+C\\delta'$"} {"$\\Rightarrow$"} {"$\\dot x=(At+B)\\,\\theta+C\\delta$"} {"$\\Rightarrow$"} {"$x=(\\tfrac{A}{2}t^2+Bt+C)\\,\\theta$"}. Каждое интегрирование «сглаживает» сингулярность на один порядок: {"$\\delta'\\to\\delta\\to\\theta$"}.</span>,
        <span key={2}>Ступенька {"$A\\theta(t)$"}: постоянная сила после {"$t=0$"} — полка в ускорении, линейный рост скорости, парабола координаты.</span>,
        <span key={3}>Толчок {"$B\\delta(t)$"} (красная стрелка в верхней полосе): скорость скачет на {"$B$"}, координата получает излом — частица мгновенно приобретает импульс, не успев сдвинуться.</span>,
        <span key={4}>Дублет {"$C\\delta'(t)$"} (фиолетовая пара разнонаправленных стрелок): скачет сама координата на {"$C$"}; в скорости при этом остаётся {"$\\delta$"}-вклад — фиолетовая стрелка во второй полосе.</span>,
        <span key={5}>Двигайте слайдеры и обнуляйте коэффициенты по одному: видно иерархию откликов — {"$\\theta$"} даёт параболу, {"$\\delta$"} — излом, {"$\\delta'$"} — скачок. Чем сингулярнее сила, тем резче отклик.</span>,
      ]}
      controls={
        <React.Fragment>
          <h4>Коэффициенты силы</h4>
          <Slider label="A · θ(t) (ступенька)" value={A} setValue={setA} min={-1} max={2} step={0.05} />
          <Slider label="B · δ(t) (толчок)" value={B} setValue={setB} min={-1} max={2} step={0.05} />
          <Slider label="C · δ'(t) (дублет)" value={C} setValue={setC} min={-1} max={1.5} step={0.05} />
          <div className="ctl-note">Сверху вниз: ускорение, скорость, координата. Пунктир — момент {"$t=0$"}.</div>
        </React.Fragment>
      }
    >
      <canvas ref={canvasRef} />
    </VizWrap>
  );
}

window.ForceResponseViz = ForceResponseViz;
