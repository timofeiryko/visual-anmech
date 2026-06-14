/* eslint-disable no-undef */
// =====================================================
// Главное приложение: сайдбар по группам + роутинг + KaTeX
// =====================================================

// Группы сайдбара (порядок важен)
const GROUPS = [
  { key: 'intro',   label: 'Теория курса' },
  { key: 'osc',     label: 'Колебания' },
  { key: 'hj',      label: 'Гамильтон–Якоби и Кеплер' },
  { key: 'gf',      label: 'Обобщённые функции и резонансы' },
  { key: 'coupled', label: 'Связанные системы' },
  { key: 'mag',     label: 'Магнитное поле' },
  { key: 'field',   label: 'Теория поля' },
  { key: 'z2int',   label: 'Задание 2 · Аппарат' },
  { key: 'z2mult',  label: 'Электростатика и мультиполи' },
  { key: 'z2rad',   label: 'Излучение' },
  { key: 'z2scat',  label: 'Волны и рассеяние' },
];

// Страницы. Главы теории и страницы-визуализации добавляются по мере реализации.
const PAGES = [
  { id: 'home', title: 'Главная', group: null, render: () => <VizPageHome /> },

  // --- Теория курса ---
  { id: 'theory-map', title: 'Карта курса', group: 'intro', render: () => <Page_Theory_Map /> },
  { id: 'intro-formalism', title: 'Действие, Лагранж, Гамильтон', group: 'intro', render: () => <Page_Intro_Formalism /> },
  { id: 'intro-methods', title: 'Математические приёмы', group: 'intro', render: () => <Page_Intro_Methods /> },
  { id: 'theory-osc', title: 'Теория колебаний', group: 'intro', render: () => <Page_Theory_Osc /> },
  { id: 'theory-sr', title: 'СТО и 4-векторы', group: 'intro', render: () => <Page_Theory_SR /> },
  { id: 'theory-em', title: 'Электромагнитное поле', group: 'intro', render: () => <Page_Theory_EM /> },

  // --- Колебания ---
  { id: 'p1-small', title: '1 · Малые колебания', group: 'osc', render: () => <Page_1_small /> },
  { id: 'viz-effective-potential', title: 'Потенциал и парабола', group: 'osc', isViz: true, render: () => <VizPageEffectivePotential /> },
  { id: 'viz-rotating-pendulum', title: 'Маятник во вращающейся плоскости', group: 'osc', isViz: true, isPlay: true, render: () => <VizPageRotatingPendulum /> },
  { id: 'viz-roly-poly', title: 'Неваляшка', group: 'osc', isViz: true, isPlay: true, render: () => <VizPageRolyPoly /> },
  { id: 'p5-impulse', title: '5 · Резонанс при ударах', group: 'osc', render: () => <Page_5_impulse /> },
  { id: 'viz-impulse-resonance', title: 'Резонанс от ударов', group: 'osc', isViz: true, render: () => <VizPageImpulseResonance /> },
  { id: 'p6-parametric', title: '6 · Параметрический резонанс', group: 'osc', render: () => <Page_6_parametric /> },
  { id: 'viz-parametric-resonance', title: 'Зоны параметр. резонанса', group: 'osc', isViz: true, render: () => <VizPageParametricResonance /> },
  { id: 'p8-nonlinear', title: '8 · Нелинейный осциллятор', group: 'osc', render: () => <Page_8_nonlinear /> },
  { id: 'viz-nonlinear-oscillator', title: 'Частота от амплитуды', group: 'osc', isViz: true, render: () => <VizPageNonlinearOscillator /> },

  // --- Связанные системы ---
  { id: 'p7-modes', title: '7 · Собственные колебания', group: 'coupled', render: () => <Page_7_modes /> },
  { id: 'viz-normal-modes', title: 'Нормальные моды', group: 'coupled', isViz: true, isPlay: true, render: () => <VizPageNormalModes /> },
  { id: 'viz-chain-dispersion', title: 'Дисперсия цепочки', group: 'coupled', isViz: true, isPlay: true, render: () => <VizPageChainDispersion /> },
  { id: 'viz-diatomic-chain', title: 'Двухатомная цепочка', group: 'coupled', isViz: true, isPlay: true, render: () => <VizPageDiatomicChain /> },

  // --- Гамильтон–Якоби и Кеплер ---
  { id: 'p2-hj', title: '2 · Уравнение Гамильтона–Якоби', group: 'hj', render: () => <Page_2_hj /> },
  { id: 'viz-hj-wavefronts', title: 'Волновые фронты и лучи', group: 'hj', isViz: true, render: () => <VizPageHJWavefronts /> },
  { id: 'p3-lrl', title: '3 · Вектор Рунге–Ленца', group: 'hj', render: () => <Page_3_lrl /> },
  { id: 'viz-runge-lenz', title: 'Эллипс Кеплера и вектор A', group: 'hj', isViz: true, isPlay: true, render: () => <VizPageRungeLenz /> },

  // --- Обобщённые функции и резонансы ---
  { id: 'p4-delta', title: '4 · δ-функция', group: 'gf', render: () => <Page_4_delta /> },
  { id: 'viz-delta-sequence', title: 'Сходимость δ-последовательности', group: 'gf', isViz: true, render: () => <VizPageDeltaSequence /> },
  { id: 'viz-force-response', title: 'Отклик на θ, δ, δ′', group: 'gf', isViz: true, render: () => <VizPageForceResponse /> },

  // --- Связанные системы ---

  // --- Магнитное поле ---
  { id: 'p9-adiabatic', title: '9 · Адиабатический инвариант', group: 'mag', render: () => <Page_9_adiabatic /> },
  { id: 'viz-adiabatic-b', title: 'Спираль и p⊥²/B', group: 'mag', isViz: true, render: () => <VizPageAdiabaticB /> },
  { id: 'p10-gradb', title: '10 · Слабонеоднородное поле', group: 'mag', render: () => <Page_10_gradb /> },
  { id: 'viz-gradb-drift', title: 'Дрейф ведущего центра', group: 'mag', isViz: true, render: () => <VizPageGradBDrift /> },
  { id: 'p11-belts', title: '11 · Радиационные пояса', group: 'mag', render: () => <Page_11_belts /> },
  { id: 'viz-radiation-belt', title: 'Захват в дипольном поле', group: 'mag', isViz: true, isPlay: true, render: () => <VizPageRadiationBelt /> },

  // --- Теория поля ---
  { id: 'p12-action', title: '12 · От действия к системе', group: 'field', render: () => <Page_12_action /> },
  { id: 'viz-sine-gordon', title: 'Кинк sine-Gordon и φ⁴', group: 'field', isViz: true, isPlay: true, render: () => <VizPageSineGordon /> },
  { id: 'p13-born-infeld', title: '13 · Нелинейная электродинамика', group: 'field', render: () => <Page_13_bi /> },
  { id: 'viz-born-infeld', title: 'Кулон vs Борн–Инфельд', group: 'field', isViz: true, render: () => <VizPageBornInfeld /> },

  // --- Задание 2 · Аппарат ---
  { id: 'z2-intro-static', title: 'Поле и мультиполи', group: 'z2int', render: () => <Page_Z2_Intro_Static /> },
  { id: 'z2-intro-radiation', title: 'Излучение: аппарат', group: 'z2int', render: () => <Page_Z2_Intro_Radiation /> },

  // --- Электростатика и мультиполи ---
  { id: 'p14', title: '14 · Энергия двух диполей', group: 'z2mult', render: () => <Page_14_dipoles /> },
  { id: 'p15', title: '15 · Квадруполь эллипсоида', group: 'z2mult', render: () => <Page_15_quadrupole /> },
  { id: 'p16', title: '16 · Разложение потенциала', group: 'z2mult', render: () => <Page_16_expansion /> },
  { id: 'p17', title: '17 · Точечные мультиполи', group: 'z2mult', render: () => <Page_17_pointmult /> },
  { id: 'p18', title: '18 · Магнитная линза', group: 'z2mult', render: () => <Page_18_lens /> },
  { id: 'viz-multipole-fields', title: 'Поля мультиполей', group: 'z2mult', isViz: true, render: () => <VizPageMultipoleFields /> },
  { id: 'viz-magnetic-lens', title: 'Магнитная линза', group: 'z2mult', isViz: true, render: () => <VizPageMagneticLens /> },

  // --- Излучение ---
  { id: 'p23', title: '23 · Усреднение по направлениям', group: 'z2rad', render: () => <Page_23_averaging /> },
  { id: 'p19', title: '19 · Дипольное излучение', group: 'z2rad', render: () => <Page_19_radiation /> },
  { id: 'viz-dipole-radiation', title: 'Диаграмма излучения', group: 'z2rad', isViz: true, isPlay: true, render: () => <VizPageDipoleRadiation /> },
  { id: 'p21', title: '21 · Диполь над зеркалом', group: 'z2rad', render: () => <Page_21_image /> },
  { id: 'viz-image-dipole', title: 'Диполь над зеркалом', group: 'z2rad', isViz: true, render: () => <VizPageImageDipole /> },
  { id: 'p22', title: '22 · Атом Резерфорда', group: 'z2rad', render: () => <Page_22_rutherford /> },
  { id: 'viz-rutherford', title: 'Спираль Резерфорда', group: 'z2rad', isViz: true, isPlay: true, render: () => <VizPageRutherford /> },
  { id: 'p24', title: '24 · Лобовое столкновение', group: 'z2rad', render: () => <Page_24_collision /> },
  { id: 'p25', title: '25 · Колеблющийся сфероид', group: 'z2rad', render: () => <Page_25_spheroid /> },
  { id: 'p26', title: '26 · Синхротронное излучение', group: 'z2rad', render: () => <Page_26_synchrotron /> },
  { id: 'viz-synchrotron', title: 'Синхротрон', group: 'z2rad', isViz: true, isPlay: true, render: () => <VizPageSynchrotron /> },
  { id: 'p27', title: '27 · Ондуляторное излучение', group: 'z2rad', render: () => <Page_27_undulator /> },

  // --- Волны и рассеяние ---
  { id: 'p20', title: '20 · Поляризация двух волн', group: 'z2scat', render: () => <Page_20_polarization /> },
  { id: 'viz-polarization', title: 'Поляризация', group: 'z2scat', isViz: true, isPlay: true, render: () => <VizPagePolarization /> },
  { id: 'p28', title: '28 · Рассеяние', group: 'z2scat', render: () => <Page_28_scattering /> },
  { id: 'viz-scattering', title: 'Рассеяние', group: 'z2scat', isViz: true, render: () => <VizPageScattering /> },
];

function findPage(id) {
  return PAGES.find(p => p.id === id) || PAGES[0];
}

function App() {
  const [pageId, setPageId] = useState(() => (window.location.hash || '#home').slice(1) || 'home');

  // hash routing
  useEffect(() => {
    const onHash = () => {
      const id = (window.location.hash || '#home').slice(1) || 'home';
      setPageId(id);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const page = findPage(pageId);
  const contentRef = useRef(null);

  // Render math (KaTeX) after each page change
  useEffect(() => {
    const id = setTimeout(() => {
      if (contentRef.current && window.renderMathInElement) {
        window.renderMathInElement(contentRef.current, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$',  right: '$',  display: false },
          ],
          throwOnError: false,
          strict: false,
        });
      }
    }, 30);
    return () => clearTimeout(id);
  }, [pageId]);

  // prev/next nav
  const idx = PAGES.findIndex(p => p.id === pageId);
  const prev = idx > 0 ? PAGES[idx - 1] : null;
  const next = idx >= 0 && idx < PAGES.length - 1 ? PAGES[idx + 1] : null;

  const SidebarLink = ({ p }) => (
    <a
      href={`#${p.id}`}
      className={`sidebar-link ${pageId === p.id ? 'active' : ''} ${p.isViz ? 'is-viz' : ''} ${p.isPlay ? 'is-play' : ''}`}
    >
      {p.title}
    </a>
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-title">Теория поля и колебания</div>
        <div className="sidebar-sub">МФТИ · 4 семестр · Задания 1 и 2</div>

        <SidebarLink p={PAGES[0]} />

        {GROUPS.map(g => {
          const inGroup = PAGES.filter(p => p.group === g.key);
          if (inGroup.length === 0) return null;
          return (
            <React.Fragment key={g.key}>
              <div className="sidebar-section">{g.label}</div>
              {inGroup.map(p => <SidebarLink key={p.id} p={p} />)}
            </React.Fragment>
          );
        })}
      </aside>

      <main className="content" ref={contentRef}>
        {page.render()}

        <div className="page-nav">
          {prev ? (
            <a className="prev" href={`#${prev.id}`}>
              <span className="dir">← Назад</span>
              <span className="lbl">{prev.title}</span>
            </a>
          ) : <span className="spacer" />}
          {next ? (
            <a className="next" href={`#${next.id}`}>
              <span className="dir">Далее →</span>
              <span className="lbl">{next.title}</span>
            </a>
          ) : null}
        </div>
      </main>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
