/* eslint-disable no-undef */
// =====================================================
// Задание 2 · Задача 19 — Дипольное излучение: ближняя и волновая зоны
// (textbook problem 56, с. 488-489). Полный вывод E, B со всеми степенями 1/R.
// =====================================================

function Page_19_radiation() {
  return (
    <React.Fragment>
      <div className="eyebrow">Задача 19 · Излучение</div>
      <h1 className="page-title">Дипольное излучение: ближняя и волновая зоны</h1>
      <p className="lede">
        Точечный диполь {"$\\mathbf d(t)=\\mathbf d_0\\,e^{-i\\omega t}$"} качается на месте — и порождает поле,
        которое выглядит <em>по-разному</em> на разных расстояниях. Совсем близко это почти статический диполь
        ({"$1/R^3$"}), очень далеко — расходящаяся сферическая волна ({"$1/R$"}), а между ними «переходная» зона
        ({"$1/R^2$"}). Задача — получить <em className="h-orange">одну точную формулу</em> для {"$\\mathbf E$"} и
        {" "}{"$\\mathbf B$"}, в которой все три зоны сидят вместе как разные степени {"$1/R$"}, и выписать комплексный
        вектор поляризации {"$\\mathbf e(\\theta,\\varphi)$"} излучения. Это базовый кирпич всей теории антенн и
        рассеяния света.
      </p>

      <h2>Постановка</h2>
      <p>
        Диполь сидит в начале координат и гармонически колеблется: {"$\\mathbf d(t)=\\mathbf d_0\\,e^{-i\\omega t}$"}.
        Размер системы {"$a$"} (например, длина антенны) <em>мал</em>, расстояние до наблюдателя
        {" "}{"$R\\gg a$"} — это позволяет считать источник <em>точечным</em>. Но условия {"$R\\gg\\lambda$"} мы
        {" "}<em className="h-red">не</em> требуем: длина волны {"$\\lambda=2\\pi c/\\omega$"} может быть какой угодно
        относительно {"$R$"}. Нужно найти {"$\\mathbf E(\\mathbf R,t)$"} и {"$\\mathbf B(\\mathbf R,t)$"} на всех
        расстояниях и комплексный единичный вектор поляризации {"$\\mathbf e(\\theta,\\varphi)$"} волновой зоны.
      </p>
      <p>
        Введём обозначения, которыми пользуемся до конца: {"$\\mathbf n=\\mathbf R/R$"} — направление на наблюдателя,
        {" "}{"$k=\\omega/c$"} — волновое число, точка над буквой — производная по времени. Аргумент полей всюду
        <em> запаздывающий</em>: всё зависит от момента {"$t-R/c$"}, когда сигнал покинул источник.
      </p>

      <h2>Аппарат: запаздывающие потенциалы точечного диполя</h2>
      <p>
        Общая кухня запаздывающих потенциалов и переход к зонам разобраны в памятке по излучению
        {" "}<a href="#z2-intro-radiation">«Излучение: запаздывающие потенциалы и зоны»</a>. Здесь — только то, что нужно
        для диполя, но с полными выкладками.
      </p>

      <Theorem name="плотности точечного диполя">
        <p>
          Точечный диполь в начале координат описывается плотностями заряда и тока через {"$\\delta$"}-функцию
          (вывод как в электростатике точечных мультиполей, см. <a href="#z2-intro-static">памятку по мультиполям</a>):
        </p>
        <p>{"$$\\rho(\\mathbf r,t)=-\\big(\\mathbf d(t)\\cdot\\boldsymbol\\nabla\\big)\\,\\delta^3(\\mathbf r),\\qquad \\mathbf j(\\mathbf r,t)=\\dot{\\mathbf d}(t)\\,\\delta^3(\\mathbf r).$$"}</p>
        <p style={{ marginBottom: 0 }}>
          <b>Почему так.</b> Диполь — это пара {"$\\pm q$"} на векторе {"$\\mathbf a$"} c {"$\\mathbf d=q\\mathbf a$"};
          разность двух {"$\\delta$"}-зарядов в пределе {"$a\\to0$"} даёт производную {"$\\delta$"}-функции — отсюда
          {" "}{"$\\boldsymbol\\nabla\\delta^3$"} в {"$\\rho$"}. Ток же — это просто движущийся заряд: подстановка
          {" "}{"$\\rho$"} в уравнение непрерывности {"$\\dot\\rho+\\operatorname{div}\\mathbf j=0$"} даёт
          {" "}{"$\\mathbf j=\\dot{\\mathbf d}\\,\\delta^3$"}.
        </p>
      </Theorem>

      <p>
        <b>Векторный потенциал.</b> Запаздывающий потенциал {"$\\mathbf A=\\dfrac{1}{c}\\displaystyle\\int\\dfrac{\\mathbf j(\\mathbf r,\\,t-|\\mathbf R-\\mathbf r|/c)}{|\\mathbf R-\\mathbf r|}\\,d^3r$"}
        {" "}с точечным током берётся мгновенно: {"$\\delta^3(\\mathbf r)$"} сажает интеграл в точку {"$\\mathbf r=0$"}, где
        {" "}{"$|\\mathbf R-\\mathbf r|\\to R$"}:
      </p>
      <p>{"$$\\mathbf A(\\mathbf R,t)=\\frac{1}{c}\\int\\frac{\\dot{\\mathbf d}\\big(t-|\\mathbf R-\\mathbf r|/c\\big)\\,\\delta^3(\\mathbf r)}{|\\mathbf R-\\mathbf r|}\\,d^3r=\\frac{\\dot{\\mathbf d}\\big(t-R/c\\big)}{cR}.$$"}</p>
      <p>
        Эта простота — главный приём задачи: <em className="h-orange">точечность источника убрала интеграл</em>, и вся
        пространственная зависимость {"$\\mathbf A$"} сидит только в {"$R$"} (и в скаляре, и в запаздывающем аргументе).
      </p>

      <p>
        <b>Скалярный потенциал.</b> Его удобнее всего получить тем же запаздывающим интегралом от
        {" "}{"$\\rho=-(\\mathbf d\\cdot\\boldsymbol\\nabla_{\\mathbf r})\\delta^3$"}. Производную {"$\\boldsymbol\\nabla_{\\mathbf r}$"},
        действующую на {"$\\delta^3(\\mathbf r)$"}, перебрасываем интегрированием по частям на всё остальное, затем меняем
        {" "}{"$\\boldsymbol\\nabla_{\\mathbf r}\\to-\\boldsymbol\\nabla_{\\mathbf R}$"} (функция зависит от
        {" "}{"$\\mathbf R-\\mathbf r$"}) и снимаем {"$\\delta$"}-функцию:
      </p>
      <p>{"$$\\varphi(\\mathbf R,t)=\\int\\frac{-(\\mathbf d\\cdot\\boldsymbol\\nabla_{\\mathbf r})\\,\\delta^3(\\mathbf r)}{|\\mathbf R-\\mathbf r|}\\,d^3r=-\\Big(\\mathbf d\\cdot\\boldsymbol\\nabla_{\\mathbf R}\\Big)\\frac{1}{R}\\Big|_{\\text{ретард.}}=-\\,\\boldsymbol\\nabla_{\\mathbf R}\\!\\cdot\\!\\frac{\\mathbf d(t-R/c)}{R}.$$"}</p>
      <p>
        Аккуратно взяв градиент (он бьёт и по {"$1/R$"}, и по запаздывающему аргументу через
        {" "}{"$\\boldsymbol\\nabla R=\\mathbf n$"}, дающему {"$\\dot{\\mathbf d}\\cdot\\mathbf n\\,(-1/c)$"}), получаем
        компактный ответ:
      </p>
      <p>{"$$\\varphi(\\mathbf R,t)=\\Big(\\mathbf n\\cdot\\frac{\\mathbf d(t-R/c)}{R^2}\\Big)+\\Big(\\mathbf n\\cdot\\frac{\\dot{\\mathbf d}(t-R/c)}{cR}\\Big).$$"}</p>
      <p>
        Здесь видны уже две степени: член {"$1/R^2$"} — «почти статический» диполь, член {"$1/R$"} — добавка
        запаздывания (антенный, излучательный). Можно было бы получить {"$\\varphi$"} и из калибровки Лоренца
        {" "}{"$\\tfrac1c\\dot\\varphi+\\operatorname{div}\\mathbf A=0$"} — ответ тот же.
      </p>

      <h2>Магнитное поле</h2>
      <p>
        {"$\\mathbf B=\\boldsymbol\\nabla\\times\\mathbf A$"}, а {"$\\mathbf A=\\dot{\\mathbf d}(t-R/c)/(cR)$"} зависит от
        координат только через {"$R$"}. Значит {"$\\boldsymbol\\nabla$"} действует как {"$\\mathbf n\\,\\partial_R$"}, и
        ротор «выносится» в множитель {"$\\mathbf n\\times$"}:
      </p>
      <p>{"$$\\mathbf B=\\boldsymbol\\nabla\\times\\frac{\\dot{\\mathbf d}(t-R/c)}{cR}=(\\boldsymbol\\nabla R)\\times\\frac{\\partial}{\\partial R}\\frac{\\dot{\\mathbf d}(t-R/c)}{cR}=\\mathbf n\\times\\Big(-\\frac{\\ddot{\\mathbf d}}{c^2R}-\\frac{\\dot{\\mathbf d}}{cR^2}\\Big).$$"}</p>
      <p>
        Здесь {"$\\partial_R$"} дала два слагаемых: производная запаздывающего аргумента {"$t-R/c$"} превращает
        {" "}{"$\\dot{\\mathbf d}\\to\\ddot{\\mathbf d}\\cdot(-1/c)$"} (член {"$1/R$"}), а производная множителя
        {" "}{"$1/R$"} даёт {"$-1/R^2$"} (член {"$1/R^2$"}). Перепишем в стандартном виде (знак {"$-$"} ушёл в порядок
        сомножителей векторного произведения):
      </p>
      <Theorem name="точное магнитное поле диполя">
        <p>{"$$\\boxed{\\;\\mathbf B(\\mathbf R,t)=\\frac{[\\,\\ddot{\\mathbf d}(t-R/c)\\times\\mathbf n\\,]}{c^2R}+\\frac{[\\,\\dot{\\mathbf d}(t-R/c)\\times\\mathbf n\\,]}{cR^2}\\;},\\qquad \\mathbf n=\\frac{\\mathbf R}{R}.$$"}</p>
        <p style={{ marginBottom: 0 }}>
          Первый член ({"$1/R$"}, через {"$\\ddot{\\mathbf d}$"}) царит в <b>волновой зоне</b> {"$R\\gg\\lambda$"} — это поле
          излучения. Второй ({"$1/R^2$"}, через {"$\\dot{\\mathbf d}$"}) царит в <b>ближней зоне</b> {"$R\\ll\\lambda$"}: там
          {" "}{"$\\dot{\\mathbf d}$"} — это элемент тока, и член {"$[\\dot{\\mathbf d}\\times\\mathbf n]/(cR^2)$"} есть в точности
          {" "}<em className="h-orange">закон Био–Савара–Лапласа</em> {"$\\mathbf B=\\!\\int[\\mathbf j\\times\\mathbf n]/(cR^2)\\,d^3r$"}
          для квазистационарного тока.
        </p>
      </Theorem>

      <h2>Электрическое поле</h2>
      <p>
        {"$\\mathbf E=-\\boldsymbol\\nabla\\varphi-\\tfrac1c\\dot{\\mathbf A}$"}. Считаем покомпонентно;
        {" "}{"$\\dot{\\mathbf A}=\\ddot{\\mathbf d}/(c^2R)$"}, а {"$\\boldsymbol\\nabla\\varphi$"} бьёт и по
        {" "}{"$1/R^2,1/R$"}, и по запаздывающим аргументам через {"$\\partial_\\alpha R=n_\\alpha$"}. Покомпонентно:
      </p>
      <p>{"$$E_\\alpha=-\\frac{1}{c}\\,\\partial_t\\frac{\\dot d_\\alpha(t-R/c)}{cR}-\\partial_\\alpha\\!\\left[\\frac{n_\\beta d_\\beta(t-R/c)}{R^2}+\\frac{n_\\beta\\dot d_\\beta(t-R/c)}{cR}\\right].$$"}</p>
      <p>
        Первый кусок — это просто {"$-\\dfrac{\\ddot d_\\alpha}{c^2R}$"}. Во втором {"$\\partial_\\alpha$"} порождает три
        типа членов: (1) производная {"$n_\\beta=R_\\beta/R$"} даёт {"$\\delta_{\\alpha\\beta}/R - R_\\alpha R_\\beta/R^3$"};
        (2) производная множителей {"$1/R^2,1/R$"} понижает степень; (3) производная запаздывающего аргумента
        {" "}{"$\\partial_\\alpha\\to n_\\alpha(-1/c)\\partial_t$"} повышает число точек над {"$\\mathbf d$"}. Собрав всё и
        сгруппировав по степеням {"$1/R$"}, получаем (это и есть «громоздкое» вычисление из учебника):
      </p>
      <p>
        Сама сборка членов чисто механическая; вся выгода — впереди, когда мы перегруппируем части {"$1/R^3$"} и
        {" "}{"$1/R^2$"} в один <em>эффективный диполь</em> {"$\\tilde{\\mathbf d}$"}, так что заранее оговорим: именно эта
        свёртка мотивирует {"$\\tilde{\\mathbf d}$"} до того, как он появится в итоговой формуле.
      </p>
      <p>{"$$E_\\alpha=-\\frac{\\ddot d_\\alpha}{c^2R}-\\Big(\\frac{d_\\alpha}{R^3}+\\frac{\\dot d_\\alpha}{cR^2}\\Big)+n_\\alpha\\Big(\\frac{3\\,n_\\beta d_\\beta}{R^3}+\\frac{n_\\beta\\dot d_\\beta}{cR^2}+\\frac{2\\,n_\\beta\\dot d_\\beta}{cR^2}+\\frac{n_\\beta\\ddot d_\\beta}{c^2R}\\Big).$$"}</p>
      <p>
        Сворачиваем по {"$\\beta$"} (везде {"$n_\\beta d_\\beta=\\mathbf n\\cdot\\mathbf d$"} и т.д.) и группируем три степени.
        Удобно ввести «эффективный диполь» {"$\\tilde{\\mathbf d}=\\mathbf d+\\dfrac{R}{c}\\dot{\\mathbf d}$"}, который собирает
        члены {"$1/R^3$"} и {"$1/R^2$"} в единую электростатическую структуру:
      </p>
      <Theorem name="точное электрическое поле диполя">
        <p>{"$$\\boxed{\\;\\mathbf E(\\mathbf R,t)=\\frac{[\\,[\\ddot{\\mathbf d}\\times\\mathbf n]\\times\\mathbf n\\,]}{c^2R}+\\frac{3\\mathbf n(\\tilde{\\mathbf d}\\cdot\\mathbf n)-\\tilde{\\mathbf d}}{R^3}\\;},\\qquad \\tilde{\\mathbf d}=\\mathbf d+\\frac{R}{c}\\,\\dot{\\mathbf d},$$"}</p>
        <p>где всё берётся в запаздывающий момент {"$t-R/c$"}. Распишем эквивалентно по трём зонам:</p>
        <p>{"$$\\mathbf E=\\underbrace{\\frac{\\mathbf n(\\mathbf n\\cdot\\ddot{\\mathbf d})-\\ddot{\\mathbf d}}{c^2R}}_{1/R\\;\\text{(волновая)}}+\\underbrace{\\frac{3\\mathbf n(\\mathbf n\\cdot\\dot{\\mathbf d})-\\dot{\\mathbf d}}{cR^2}}_{1/R^2\\;\\text{(промежуточная)}}+\\underbrace{\\frac{3\\mathbf n(\\mathbf n\\cdot\\mathbf d)-\\mathbf d}{R^3}}_{1/R^3\\;\\text{(ближняя)}}.$$"}</p>
        <p style={{ marginBottom: 0 }}>
          <b>Проверки предельных случаев.</b> При {"$R\\ll\\lambda$"} выживает член {"$1/R^3$"}: это в точности
          {" "}<em className="h-orange">поле статического диполя</em> {"$\\mathbf E=[3\\mathbf n(\\mathbf d\\cdot\\mathbf n)-\\mathbf d]/R^3$"}
          {" "}(сверьтесь с <a href="#z2-intro-static">мультипольной памяткой</a>). При {"$R\\gg\\lambda$"} выживает член
          {" "}{"$1/R$"}: поле <em>поперечно</em> к {"$\\mathbf n$"}, ведь {"$[\\ddot{\\mathbf d}\\times\\mathbf n]\\times\\mathbf n=\\mathbf n(\\mathbf n\\cdot\\ddot{\\mathbf d})-\\ddot{\\mathbf d}$"} —
          это (с точностью до знака) компонента {"$\\ddot{\\mathbf d}$"}, ортогональная {"$\\mathbf n$"}.
        </p>
      </Theorem>

      <Meaning>
        <p>
          Одна и та же качающаяся стрелка-диполь «выглядит» в трёх масштабах принципиально по-разному, и это видно
          прямо по степеням {"$1/R$"}:
        </p>
        <ul style={{ margin: '4px 0', lineHeight: 1.7 }}>
          <li>
            <b>{"$1/R^3$"} — ближняя зона ({"$R\\ll\\lambda$"}).</b> Запаздывание ещё не «успело»: поле — мгновенная
            копия статического диполя, просто его величина дышит во времени. Энергия привязана к источнику, не уносится.
          </li>
          <li>
            <b>{"$1/R^2$"} — промежуточная.</b> Переходный слой; {"$\\mathbf B$"} здесь — это Био–Савар от тока
            {" "}{"$\\dot{\\mathbf d}$"}.
          </li>
          <li>
            <b>{"$1/R$"} — волновая зона ({"$R\\gg\\lambda$"}).</b> Поля поперечны, {"$\\mathbf E\\perp\\mathbf B\\perp\\mathbf n$"},
            {" "}{"$|\\mathbf E|=|\\mathbf B|$"} — это убегающая сферическая волна, она и уносит энергию (поток
            {" "}{"$\\propto1/R^2$"}, что и нужно, чтобы через любую сферу шла одна и та же мощность).
          </li>
        </ul>
        <p style={{ marginBottom: 0 }}>
          Почему именно {"$1/R$"} излучает? Только член {"$1/R$"} даёт поток энергии, не убывающий с расстоянием
          ({"$S\\sim E^2R^2\\sim$"} const), — остальные «привязаны» к источнику.
        </p>
      </Meaning>

      <h2>Комплексный вектор поляризации</h2>
      <p>
        Подставим гармоническую зависимость {"$\\mathbf d(t)=\\mathbf d_0e^{-i\\omega t}$"}. Тогда
        {" "}{"$\\dot{\\mathbf d}=-i\\omega\\mathbf d$"}, {"$\\ddot{\\mathbf d}=-\\omega^2\\mathbf d$"}, а запаздывание даёт
        фазу: {"$\\mathbf d(t-R/c)=\\mathbf d_0\\,e^{i(kR-\\omega t)}$"} с {"$k=\\omega/c$"}. Поля становятся сферическими
        волнами с амплитудой, зависящей от направления.
      </p>
      <Example name="(а) Поля в гармоническом виде">
        <p>
          Подставляя {"$\\dot{\\mathbf d}=-i\\omega\\mathbf d$"}, {"$\\ddot{\\mathbf d}=-\\omega^2\\mathbf d$"} в точное
          {" "}{"$\\mathbf B$"} и вынося {"$k^2=\\omega^2/c^2$"}:
        </p>
        <p>{"$$\\mathbf B(\\mathbf R,t)=\\frac{[\\,\\ddot{\\mathbf d}\\times\\mathbf n\\,]}{c^2R}+\\frac{[\\,\\dot{\\mathbf d}\\times\\mathbf n\\,]}{cR^2}=-k^2\\,\\frac{[\\mathbf d_0\\times\\mathbf n]}{R}\\Big(1+\\frac{i}{kR}\\Big)e^{i(kR-\\omega t)}=k^2\\,\\frac{[\\mathbf n\\times\\mathbf d_0]}{R}\\Big(1+\\frac{i}{kR}\\Big)e^{i(kR-\\omega t)}.$$"}</p>
        <p>
          <b>Как свернулось.</b> Первый член даёт {"$-\\omega^2[\\mathbf d_0\\times\\mathbf n]/(c^2R)=-k^2[\\mathbf d_0\\times\\mathbf n]/R$"} (знак минус —
          {" "}от {"$\\ddot{\\mathbf d}=-\\omega^2\\mathbf d$"}); второй — {"$-i\\omega[\\mathbf d_0\\times\\mathbf n]/(cR^2)=-i\\,k^2[\\mathbf d_0\\times\\mathbf n]/(kR\\cdot R)$"}, то есть
          относительно первого члена множитель {"$+i/(kR)$"}. Отношение зон управляется единственным параметром {"$kR=2\\pi R/\\lambda$"}: при
          {" "}{"$kR\\gg1$"} остаётся {"$1$"} (волна), при {"$kR\\ll1$"} доминирует {"$i/(kR)$"} (ближняя).
        </p>
        <p style={{ marginBottom: 0 }}>
          Электрическое поле в волновой зоне ({"$kR\\gg1$"}) равно {"$\\mathbf E=\\mathbf B\\times\\mathbf n$"}, то есть
          {" "}{"$\\mathbf E=k^2\\,\\dfrac{[\\,[\\mathbf n\\times\\mathbf d_0]\\times\\mathbf n\\,]}{R}\\,e^{i(kR-\\omega t)}=k^2\\,\\dfrac{\\mathbf d_{0\\perp}}{R}\\,e^{i(kR-\\omega t)}$"},
          {" "}где {"$\\mathbf d_{0\\perp}=\\mathbf d_0-\\mathbf n(\\mathbf n\\cdot\\mathbf d_0)$"} — поперечная к {"$\\mathbf n$"}
          часть {"$\\mathbf d_0$"} (использовали {"$[\\mathbf n\\times\\mathbf d_0]\\times\\mathbf n=\\mathbf d_{0\\perp}$"}).
        </p>
      </Example>

      <Example name="(б) Вектор поляризации e(θ,φ)">
        <p>
          В волновой зоне поле направлено вдоль поперечной части диполя. Определим единичный комплексный вектор
          {" "}<em className="h-orange">поляризации</em> как направление {"$\\mathbf E$"}:
        </p>
        <p>{"$$\\mathbf E_{\\text{волн}}=\\frac{k^2|\\mathbf d_{0\\perp}|}{R}\\,e^{i(kR-\\omega t)}\\,\\mathbf e,\\qquad \\mathbf e=\\frac{\\mathbf d_{0\\perp}}{|\\mathbf d_{0\\perp}|}=\\frac{\\mathbf n\\times[\\mathbf d_0\\times\\mathbf n]}{|\\mathbf n\\times[\\mathbf d_0\\times\\mathbf n]|}.$$"}</p>
        <p>
          <b>Линейный диполь.</b> Если {"$\\mathbf d_0$"} вещественный (диполь качается вдоль одной оси, возьмём её за
          {" "}{"$\\hat{\\mathbf z}$"}), то {"$\\mathbf d_{0\\perp}=d_0\\sin\\theta\\,\\hat{\\boldsymbol\\theta}$"}, и
        </p>
        <p>{"$$\\mathbf e=\\hat{\\boldsymbol\\theta},\\qquad |\\mathbf d_{0\\perp}|=d_0\\sin\\theta.$$"}</p>
        <p>
          Поляризация лежит в «меридиональной» плоскости вдоль {"$\\hat{\\boldsymbol\\theta}$"} — это линейная
          поляризация; интенсивность {"$\\propto\\sin^2\\theta$"} даёт знаменитую «бублик»-диаграмму без излучения вдоль
          оси диполя ({"$\\theta=0$"}).
        </p>
        <p style={{ marginBottom: 0 }}>
          <b>Когда {"$\\mathbf e$"} по-настоящему комплексный.</b> Если {"$\\mathbf d_0$"} комплексный, например
          {" "}{"$\\mathbf d_0=d_0(\\hat{\\mathbf x}+i\\hat{\\mathbf y})$"} (вращающийся диполь), то {"$\\mathbf e$"} тоже
          комплексен — это <em className="h-orange">круговая/эллиптическая</em> поляризация. Для наблюдателя вдоль оси
          {" "}{"$\\mathbf n=\\hat{\\mathbf z}$"}: {"$\\mathbf e\\propto\\hat{\\mathbf x}+i\\hat{\\mathbf y}$"} — чистая
          круговая. Поэтому в задаче и подчёркивают: {"$\\mathbf e(\\theta,\\varphi)$"} в общем случае <em>комплексный</em>
          единичный вектор, кодирующий направление и тип поляризации в каждом направлении.
        </p>
      </Example>

      <Trap>
        <p>
          <b>«Излучает всё поле».</b> Нет: уносит энергию только член {"$1/R$"}. Члены {"$1/R^2$"} и {"$1/R^3$"} дают
          поток, спадающий быстрее {"$1/R^2$"}, и через бесконечную сферу несут нулевую мощность — это «приклеенное»
          к источнику поле, а не излучение.
        </p>
        <p>
          <b>Путают зоны с производными.</b> Степень {"$1/R$"} жёстко связана с числом точек над {"$\\mathbf d$"}:
          {" "}{"$\\ddot{\\mathbf d}\\!\\to\\!1/R$"}, {"$\\dot{\\mathbf d}\\!\\to\\!1/R^2$"}, {"$\\mathbf d\\!\\to\\!1/R^3$"}. Это не
          совпадение: каждая лишняя {"$\\partial_t$"} приносит {"$\\omega$"}, каждая лишняя {"$1/R$"} приносит
          {" "}{"$1/(kR)$"} — а параметр зон ровно {"$kR$"}.
        </p>
        <p style={{ marginBottom: 0 }}>
          <b>Знак фазы и {"$i$"}.</b> При соглашении {"$e^{-i\\omega t}$"} запаздывание {"$t-R/c$"} даёт {"$e^{+ikR}$"}, а
          {" "}{"$\\dot{\\mathbf d}=-i\\omega\\mathbf d$"} (минус!). Перепутав знак, получите расходящуюся волну с неверной
          ориентацией — проверяйте по тому, что в волновой зоне {"$|\\mathbf E|=|\\mathbf B|$"} и {"$\\mathbf E,\\mathbf B,\\mathbf n$"}
          образуют правую тройку.
        </p>
      </Trap>

      <Anchor>
        <p>
          <b>«Три точки — три зоны».</b> {"$\\ddot{\\mathbf d}$"} живёт в волновой зоне ({"$1/R$"}, излучение),
          {" "}{"$\\dot{\\mathbf d}$"} — в промежуточной ({"$1/R^2$"}, Био–Савар для {"$\\mathbf B$"}), {"$\\mathbf d$"} — в
          ближней ({"$1/R^3$"}, статический диполь). Магнитное:
          {" "}{"$\\mathbf B=k^2\\dfrac{[\\mathbf n\\times\\mathbf d_0]}{R}\\big(1+\\tfrac{i}{kR}\\big)e^{i(kR-\\omega t)}$"} — одна
          скобка {"$\\big(1+\\tfrac{i}{kR}\\big)$"} переключает зоны параметром {"$kR=2\\pi R/\\lambda$"}.
        </p>
      </Anchor>

      <VizCallout href="#viz-dipole-radiation" play>Интерактив: поле осциллирующего диполя — от ближней зоны к волновой</VizCallout>
      <p>
        В интерактиве покрутите частоту (то есть {"$\\lambda$"}) и расстояние: при {"$kR\\ll1$"} видна статическая
        «восьмёрка» диполя, что дышит на месте, при {"$kR\\gg1$"} — убегающие поперечные гребни волны с диаграммой
        {" "}{"$\\sin^2\\theta$"}.
      </p>

      <p>
        Дальше эти поля идут в дело: усреднение потока {"$1/R$"}-члена по сфере даёт мощность излучения
        {" "}<em>формулу Лармора</em> {"$I=\\dfrac{2}{3c^3}\\ddot{\\mathbf d}^2$"} (см. <a href="#z2-intro-radiation">Излучение: аппарат</a>), а угловое распределение {"$dI/d\\Omega\\propto\\sin^2\\theta$"} — прямое
        следствие поперечности {"$\\mathbf e=\\hat{\\boldsymbol\\theta}$"}. Сравните с электростатическим пределом в
        {" "}<a href="#z2-intro-static">мультипольной памятке</a>.
      </p>
    </React.Fragment>
  );
}

window.Page_19_radiation = Page_19_radiation;
