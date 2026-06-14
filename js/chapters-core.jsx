/* eslint-disable no-undef */
// =====================================================
// Общие компоненты глав: врезки + ссылка-callout на визуализацию.
// Должен грузиться РАНЬШЕ остальных chapters-*.jsx.
// =====================================================

const Theorem = ({ name, children }) => (
  <div className="box theorem">
    <div className="box-title">Теорема{name ? ` · ${name}` : ''}</div>
    {children}
  </div>
);
const Def = ({ name, children }) => (
  <div className="box def">
    <div className="box-title">Определение{name ? ` · ${name}` : ''}</div>
    {children}
  </div>
);
const Meaning = ({ children }) => (
  <div className="box meaning">
    <div className="box-title">Что это значит по сути</div>
    {children}
  </div>
);
const Anchor = ({ children }) => (
  <div className="box anchor">
    <div className="box-title">Якорь для памяти</div>
    {children}
  </div>
);
const Trap = ({ children }) => (
  <div className="box trap">
    <div className="box-title">Где путают</div>
    {children}
  </div>
);
const Example = ({ name, children }) => (
  <div className="box example">
    <div className="box-title">{name || 'Разбор'}</div>
    {children}
  </div>
);
const Extra = ({ children }) => (
  <div className="box extra">
    <div className="box-title">Дополнительно (вне минимума)</div>
    {children}
  </div>
);

// Ссылка-плашка на интерактив. play=true для анимированных (пульсирующая точка).
const VizCallout = ({ href, play, children }) => (
  <a className={`viz-callout ${play ? 'play' : ''}`} href={href}>{children}</a>
);

Object.assign(window, { Theorem, Def, Meaning, Anchor, Trap, Example, Extra, VizCallout });
