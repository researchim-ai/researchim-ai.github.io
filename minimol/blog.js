// Newest first. Plain-text posts use bilingual paragraphs. Rich layouts can
// supply a trusted render function instead (see the MolShift study).
const topics = {
  vision:["Распознавание рисунков","Molecular images"],
  rna:["РНК","RNA"],
  proteins:["Белки","Proteins"],
  agents:["ИИ-агенты","AI agents"],
  research: ["Исследования", "Research"],
  guides: ["Практика", "Guides"],
  lab: ["Лаборатория", "Lab notes"]
};

const posts = [
  {
    slug:"reading-drawings", date:"2026-12-16", topic:"vision",
    title:["Когда компьютер неверно читает рисунок молекулы","When a computer misreads a molecular drawing"],
    intro:["На рисунке одна линия, а программа увидела две. Получилась другая молекула с вполне допустимой записью. Как обнаружить такую ошибку?","A reader sees two lines where the drawing shows one. It returns a valid description of a different molecule. How can we catch that mistake?"],
    paragraphs:[
      {heading:["Рисунок и строка","A picture and a string"]},
      ["В статье молекулу часто изображают линиями и буквами. Для поиска по базе данных удобнее текстовая запись структуры, например SMILES. В ней у одинарной и двойной связи разные обозначения. Если программа ошибётся в числе линий, проверка синтаксиса может пройти успешно.",
       "Papers often show molecules as lines and letters. A database search is easier with a text representation such as SMILES. Single and double bonds have different symbols. A reader can count the lines incorrectly and still produce a string that passes a syntax check."],
      ["В MiniMol Vision мы пробуем прочитать один рисунок в нескольких масштабах. Иногда получаем несколько правдоподобных структур. Тогда возникают два разных вопроса. Есть ли среди них правильная? И если есть, какую выберет программа?",
       "MiniMol Vision reads the same drawing at several scales. Sometimes that produces several plausible structures. We can then ask two questions. Is the correct structure among them? If so, which one will the program pick?"],
      {heading:["Почему программа не справилась с 3 533 рисунками","Accounting for 3,533 misses"]},
      ["Мы разобрали 6 247 рисунков из четырёх коллекций. Для каждого сравнили результат режима Ranked с эталонной структурой. Вот как распределились ответы.",
       "We examined 6,247 drawings from four collections. For each drawing we compared the result of Ranked mode with the reference structure. Here is how the answers broke down."],
      {table:[
        [["Результат распознавания","Recognition result"],["Рисунков","Drawings"]],
        [["Выбран правильный вариант","Correct candidate selected"],2714],
        [["Правильный вариант был в списке, но выбран другой","Correct candidate available but overlooked"],203],
        [["Правильного варианта в списке не было","Correct candidate missing"],3330]
      ]},
      ["Даже если бы мы всегда выбирали лучший вариант, точность на этих рисунках выросла бы с 43,44% только до 46,69%. Поэтому для следующей версии важнее научиться находить пропущенные структуры. Эти коллекции уже использовались при разработке. Отказы от ответа мы считали ошибками.",
       "Even a perfect choice among those candidates would raise accuracy on these drawings from 43.44% to just 46.69%. The bigger opportunity is to recover missing structures. We used these collections during development and counted abstentions as misses."],
      {heading:["Как проверить результат глазами","A visual check"]},
      ["Откройте исходный рисунок рядом со структурой, построенной из полученной строки. Сверьте буквы у атомов, число линий между ними и клиновидные связи, которые передают пространственное расположение. Если два масштаба дали один ответ, это говорит о согласии двух прочтений. Оба могли пропустить одну и ту же деталь.",
       "Place the original drawing beside a rendering of the returned string. Check the atom labels, the number of lines between atoms and the wedges indicating spatial arrangement. Agreement across two scales tells you the readings agree. Both can miss the same detail."]
    ],
    link:["https://github.com/researchim-ai/minimol/blob/main/docs/Vision_Ranked.md","Таблица результатов по четырём коллекциям","Results for all four collections"]
  },
  {
    slug:"rna-ribosomes", date:"2026-12-16", topic:"rna",
    title:["На РНК больше рибосом. Будет ли больше белка?","Do more ribosomes on an RNA mean more protein?"],
    intro:["На одной РНК в среднем три рибосомы, на другой четыре. Можно ли заключить, что вторая производит на треть больше белка? Разбираемся, что измеряет MRL.","One RNA carries three ribosomes on average and another carries four. Does the second produce a third more protein? It depends on what the measurement captures."],
    paragraphs:[
      {heading:["Фотография очереди","A snapshot of a queue"]},
      ["Представьте две кассы. У одной три покупателя, у другой четыре. По фотографии трудно сказать, сколько людей обслужит каждая касса за час. Длинная очередь бывает и там, куда чаще приходят, и там, где дольше обслуживают.",
       "Picture two checkouts. Three people are waiting at one and four at the other. A photograph gives little indication of how many customers each will serve in an hour. A longer queue could reflect more arrivals or slower service."],
      ["Рибосома читает матричную РНК и собирает белковую цепь. Одну молекулу РНК могут одновременно читать несколько рибосом. Среднее число занятых на ней рибосом называют MRL. На это число влияет и то, сколько времени занимает чтение. Поэтому из значений 3 и 4 нельзя вычислить отношение скоростей производства белка.",
       "A ribosome reads messenger RNA and builds a protein chain. Several ribosomes can read one RNA molecule at once. Their average number is called mean ribosome load, or MRL. Reading time affects that number, so values of 3 and 4 alone cannot tell us the ratio of protein production rates."],
      {heading:["Где мы проверили прогноз","Where we checked the prediction"]},
      ["В одном исследовании мы отложили для проверки 1 340 записей. Родственные записи оставляли вместе, чтобы близкие примеры не попадали по разные стороны границы обучения. Среднее абсолютное расхождение прогноза MiniMol с измерением составило 0,67 единицы MRL.",
       "We held out 1,340 records from one study. We kept related records together to prevent closely linked examples from crossing the training boundary. MiniMol’s predictions differed from measurements by 0.67 MRL units on average in absolute terms."],
      ["В другом исследовании, PERSIST, мы проверили, совпадает ли порядок примеров от меньшего значения к большему. Корреляция Спирмена составила −0,141, где 1 означала бы полное совпадение. Надёжно воспроизвести порядок не удалось. Все 203 записи образовали лишь две связанные группы, поэтому результат трудно обобщать.",
       "In a second study, PERSIST, we checked whether predictions put examples in the same order as the measurements. Spearman correlation was −0.141, where 1 would mean perfect agreement. The ranking did not carry over reliably. The 203 records formed just two groups of related examples, which limits broader conclusions."],
      ["Когда видите прогноз MRL, полезно задать два вопроса. С чем его сравнивают? И измеряли ли в этом исследовании именно то свойство, которое вас интересует?",
       "When reading an MRL prediction, ask what it is being compared with and whether the study measured the property you actually care about."]
    ],
    link:["#models/mrl","Как измеряли MRL и что учитывает модель","How MRL was measured and what the model uses"]
  },
  {
    slug:"agent-replay", date:"2026-12-16", topic:"agents",
    title:["Агент написал «готово». Как проверить его работу?","The agent says it’s done. How do you check?"],
    intro:["В локальном испытании агент прошёл 14 заданий из 14. Показываем, что удалось проверить по файлам и почему этого мало для сравнения ИИ-агентов.","A local agent passed 14 out of 14 tasks. Here’s what the files let us verify and why that score alone cannot rank AI agents."],
    paragraphs:[
      {heading:["Две таблицы с одинаковой средней ошибкой","Two tables with the same average error"]},
      ["Представьте, что при повторном запуске у двух строк поменялись местами ошибки. Среднее число в отчёте осталось прежним. Чтобы заметить разницу, нужно найти в обеих таблицах одни и те же примеры по идентификаторам и сравнить каждый прогноз.",
       "Imagine two rows swap their errors on a second run. The average in the report stays the same. To spot the difference, match the examples by ID across the two tables and compare each prediction."],
      ["Поэтому в MiniMol часть заданий заканчивается проверкой файлов. В одном задании агент работал с 535 строками. Из них 387 предназначались для обучения и 148 для проверки. При повторном запуске совпали разбиение, подготовка признаков, параметры моделей и прогнозы.",
       "That is why several MiniMol tasks end with a file check. In one task the agent worked with 535 rows, including 387 for training and 148 for validation. A second run reproduced the split, feature preparation, model parameters and predictions."],
      {heading:["Можно точно повторить ошибочный вывод","A mistaken conclusion can be reproducible"]},
      ["В другом задании нужно было понять единицы измерения. Модель стабильности РНК возвращает относительный балл. Если агент подпишет ось графика «часы», все числа могут совпасть до последнего знака, а график введёт читателя в заблуждение.",
       "Another task tested units. The RNA stability model returns a relative score. If an agent labels a chart axis “hours”, every digit could match the original output while the chart misleads the reader."],
      ["В нашем прогоне агент имел доступ к репозиторию и коду проверки. Результат 14 из 14 показывает, что задания удалось выполнить в этой среде. Чтобы сравнить разных агентов, каждому нужны одинаковые условия и изоляция от проверяющего кода.",
       "Our local agent could see the repository and the grading code. The 14 passes show that the tasks could be completed in this environment. A comparison between agents would need equal conditions and a grader isolated from the participants."],
      {heading:["Что попросить у агента","What to ask the agent for"]},
      ["Попробуйте дать такую инструкцию. «Сохрани команду запуска, список примеров для проверки и таблицу прогнозов с идентификаторами. Повтори эксперимент в новой папке. Назови первое несовпадение или покажи, как проверил совпадение. Объясни единицы результата».",
       "Try this request. “Save the command, the evaluation IDs and a prediction table with IDs. Repeat the experiment in a new directory. Report the first mismatch or show how you verified agreement. Explain the units of the result.”"]
    ],
    link:["#blog/first-replay","Повторить небольшой эксперимент на CPU","Repeat a small experiment on a CPU"]
  },
  {
    slug:"protein-stability", date:"2026-12-16", topic:"proteins",
    title:["Как из 14 белков получился 22 281 вариант","How 22,281 variants came from just 14 proteins"],
    intro:["В таблице MegaScale тысячи строк. Чтобы понять, насколько разнообразна проверка, нужно разобраться, что означает одна строка.","The MegaScale evaluation table has thousands of rows. To understand how much variety they represent, start with what one row means."],
    paragraphs:[
      {heading:["Одна строка — одно сравнение","One row, one comparison"]},
      ["У короткого белка есть исходная последовательность и несколько её вариантов. Для каждого варианта исследователей интересовало, насколько изменилась устойчивость свёрнутого состояния. Если сравнить сто вариантов с одним исходным белком, получится сто строк с общей точкой отсчёта.",
       "A short protein has a reference sequence and a set of variants. For each variant the researchers wanted to know how much the stability of the folded state changed. Comparing a hundred variants with one reference gives a hundred rows sharing the same starting point."],
      ["Предположим, модель вернула значение около нуля. Она ожидает небольшое изменение относительно исходного белка. Сам исходный белок при этом может быть как устойчивым, так и малоустойчивым. Для ответа на этот вопрос нужно знать его собственное значение.",
       "Suppose the model returns a value close to zero. It predicts little change from the reference. The reference itself could be quite stable or relatively unstable. You would need its own measurement to tell."],
      {heading:["Как сравнить белки с разным числом вариантов","Which proteins count most?"]},
      ["Если просто усреднить ошибки по строкам, белок с тысячей вариантов повлияет на итог в сто раз сильнее белка с десятью. В нашей проверке 22 281 вариант происходил от 14 исходных белков. Мы вычислили показатели отдельно для восьми групп, а затем дали каждой группе одинаковый вес.",
       "A simple average over rows would give a protein with a thousand variants a hundred times the influence of one with ten. Our evaluation covered 22,281 variants from 14 reference proteins. We calculated scores separately for eight groups and gave each group equal weight."],
      {heading:["Два способа оценить ответ","Two ways to score a prediction"]},
      ["Мы сравнили линейную модель Ridge и версию с поправкой от трёх небольших нейросетей. С поправкой средняя абсолютная ошибка снизилась с 0,654 до 0,646. Разница слишком мала, чтобы уверенно говорить об улучшении.",
       "We compared a linear model called Ridge with a version that adds a correction from three small neural networks. The correction reduced mean absolute error from 0.654 to 0.646. The evidence for an improvement was inconclusive."],
      ["А если важен порядок вариантов, чуть лучше выступила Ridge. Совпадение порядка по шкале Спирмена составило 0,623 против 0,617. Поэтому полезно спросить, что требуется от модели — приблизиться к каждому измерению или правильно расставить варианты по порядку.",
       "Ridge did slightly better at preserving order. Its Spearman correlation was 0.623 compared with 0.617. When reading a score, consider whether you need an estimate close to each measurement or a reliable ordering of the variants."]
    ],
    link:["#models/megascale","Посмотреть карточку MegaScale и исходное исследование","See the MegaScale card and original study"]
  },
  {
    slug:"start-here", date:"2026-12-16", topic:"lab",
    title:["Что умеет MiniMol? Начнём со стакана воды","What can MiniMol do? Start with a glass of water"],
    intro:["Сколько вещества растворится в воде? На примере кофеина разберём, что получает модель, что означает её ответ и как проверить, можно ли ему доверять.","How much of a substance will dissolve in water? Follow caffeine through a prediction, from the molecular structure to a number you can interpret and check."],
    paragraphs:[
      ["Представьте, что у вас есть список веществ и нужно решить, какие из них измерить в лаборатории в первую очередь. Одно из свойств, которое поможет составить такой список, — растворимость. Она показывает, сколько вещества может раствориться в заданном объёме жидкости при определённых условиях.",
       "Imagine you have a list of compounds and need to decide which ones to measure first. One useful property is solubility, the amount that can dissolve in a given volume of liquid under specific conditions."],
      {heading:["Что видит модель","What the model sees"]},
      ["Откройте главную страницу. Первым показан кофеин. Его можно вращать мышью, но для модели Solv ракурс значения не имеет. Она получает список атомов, связи между ними и восемь чисел, которые описывают свойства молекулы. Одно из них — молекулярная масса.",
       "The first molecule on the home page is caffeine. You can rotate it, but the viewing angle makes no difference to Solv. The model uses atoms, the bonds between them and eight numerical properties, including molecular weight."],
      {heading:["Почему ответ отрицательный","Why the answer is negative"]},
      ["Под рисунком кофеина вы увидите сохранённый прогноз Solv около −0,61 logS. Растворимость разных веществ может различаться в миллионы раз, поэтому её удобно записывать на логарифмической шкале. Ноль на этой шкале означает 1 моль на литр, −1 означает 0,1 моль на литр, а −2 означает 0,01.",
       "Under the caffeine diagram, the saved Solv prediction is about −0.61 logS. Solubilities can vary by a factor of millions, so we use a logarithmic scale. Zero means 1 mole per litre, −1 means 0.1 moles per litre and −2 means 0.01."],
      ["Чтобы вернуться к привычной шкале концентрации, возведите 10 в степень −0,61. Получится примерно 0,25 моль/л. Это оценка модели. Температуру и кислотность конкретного раствора Solv на вход не получает.",
       "Raise 10 to the power of −0.61 to get roughly 0.25 moles per litre. That is the model’s estimate. Solv receives no information about the temperature or acidity of your particular solution."],
      {heading:["Как проверить прогноз","How to check a prediction"]},
      ["По одному примеру судить о модели трудно. В разделе MolShift мы сравниваем прогнозы с измерениями для тысяч молекул. Выберите «Мало похожие на обучающие» и посмотрите, как меняется ошибка, когда у модели мало знакомых примеров.",
       "One example tells you little about a model. In MolShift we compare predictions with measurements for thousands of molecules. Select “Low similarity to training data” to see what happens when familiar examples are scarce."],
      ["Растворимость — одна из 13 задач MiniMol. В каталоге можно также узнать, как исследователи оценивают стабильность РНК и сравнивают варианты белка. В каждой карточке есть научный вопрос, объяснение результата и ограничения модели.",
       "Solubility is one of 13 MiniMol tasks. The catalog also explores RNA stability and comparisons of protein variants. Each card explains the scientific question, how to read a result and where the model has limits."]
    ],
    link:["#models","Выбрать задачу в каталоге","Explore the task catalog"]
  },
  {
    slug:"solv-nano", date:"2026-12-16", topic:"research",
    title:["Solv Nano. Что мы потеряли, уменьшив модель в 3,7 раза?","Solv Nano. What did we lose by shrinking the model 3.7 times?"],
    intro:["На 4 897 примерах средняя ошибка почти не изменилась. Когда мы отдельно посмотрели на молекулы, мало похожие на обучающие, разница стала заметнее.","Across 4,897 examples, the average error barely changed. The gap grew when we looked at molecules with little resemblance to the training set."],
    render:nanoArticle
  },
  {
    slug:"solv-refit", date:"2026-12-15", topic:"research",
    title:["Всегда ли больше данных помогает модели?","Does more training data always help?"],
    intro:["Мы добавили 3 088 примеров для обучения Solv. В среднем ошибка прогноза растворимости снизилась на 3,02%. Почему же в демо осталась прежняя версия?","We gave Solv 3,088 more training examples. Its average error in predicting solubility dropped by 3.02%. Why did we keep the earlier version in the demo?"],
    render:refitArticle
  },
  {
    slug:"molshift", date:"2026-12-15", topic:"research",
    title:["Когда прогноз растворимости ошибается в десять раз","When solubility predictions miss by a factor of ten"],
    intro:["Мы изменили способ отбора молекул для проверки. Доля крупных ошибок у одного и того же метода выросла с 22,8% до 52%. Что изменилось в задаче?","We changed how we selected molecules for evaluation. The same method’s share of large errors jumped from 22.8% to 52%. What made the task harder?"],
    render:article
  },
  {
    slug:"read-the-leaderboard", date:"2026-12-15", topic:"guides",
    title:["Почему в таблице MolShift меняется победитель","Why the leader changes in MolShift"],
    intro:["Один метод чаще укладывается в десятикратный допуск, другой даёт меньшую среднюю ошибку. Разберём пять показателей на примере двух почти одинаковых результатов.","One method has a lower average error. The other keeps more predictions within a factor of ten. Compare five ways to judge the same two methods."],
    render:guideArticle,
    link:["#benchmark","Сравнить методы в MolShift","Compare methods in MolShift"]
  },
  {
    slug:"first-replay", date:"2026-12-15", topic:"guides",
    title:["Как повторить первый эксперимент на своём компьютере","How to repeat your first experiment on a CPU"],
    intro:["MiniMol дважды обучит три модели и проверит, совпали ли прогнозы. Покажем, где найти ответы и как понять, что повторный запуск прошёл успешно.","MiniMol trains three models twice and checks whether their predictions match. Here’s where to find the results and how to tell if the replay worked."],
    paragraphs:[
      {heading:["Что понадобится","What you need"]},
      ["Для установки нужны Linux x86_64, Python 3.12 и доступ к сети для загрузки зависимостей. Установочный архив minimol-research-preview-install.tar.gz и файл SHA256SUMS входят в отдельный комплект Research Preview. Перед распаковкой сверьте контрольную сумму архива. Если пакет Research Preview уже установлен, переходите к запуску.",
       "Installation requires Linux x86_64, Python 3.12 and internet access to download dependencies. The separate Research Preview kit provides minimol-research-preview-install.tar.gz and SHA256SUMS. Verify the archive checksum before extracting it. If Research Preview is already installed, skip to the demo."],
      {code:"tar -xzf minimol-research-preview-install.tar.gz\npython3.12 install/install_own_release_v1.py install --out minimol-preview"},
      {heading:["Запустите демо","Run the demo"]},
      ["Выполните команду в папке, где лежит каталог minimol-preview. Для результата выберите новое имя каталога. Демо само создаст учебные данные. Видеокарта не нужна.",
       "Run this command from the directory containing minimol-preview. Choose a new output directory. The demo generates its own practice data and runs on a CPU."],
      {code:"minimol-preview/env/bin/minimol-preview-demo --out first-experiment"},
      {heading:["Проверьте два файла","Check two files"]},
      ["В first-experiment/fit/predictions.csv хранятся прогнозы первого запуска. У каждой записи есть идентификатор. По нему можно найти тот же пример во втором запуске, даже если строки поменялись местами.",
       "The first run writes predictions to first-experiment/fit/predictions.csv. Each row has an ID so you can match it to the second run even if the order changes."],
      ["В first-experiment/report.json найдите строку ниже. Значение true означает, что при повторном обучении совпали разбиение данных, параметры и прогнозы.",
       "Look for the following line in first-experiment/report.json. A value of true means the data split, parameters and predictions matched on the second run."],
      {code:'"parameters_split_and_predictions_replayed_exactly": true'},
      ["Теперь вы знаете, что эксперимент воспроизводится в вашей среде. Чтобы оценить качество прогнозов на реальных молекулах, нужны лабораторные измерения. Такие результаты собраны в MolShift.",
       "You now know the experiment is reproducible in your environment. To assess prediction quality on real molecules you need laboratory measurements. MolShift presents one such comparison."]
    ],
    link:["#benchmark","Посмотреть результаты на реальных данных","View results on measured data"]
  }
];

function blogLink(slug="", english=en) {
  if(siteRoot!==undefined)return siteRoot+(english?"en/":"")+"blog/"+(slug?slug+"/":"")+"index.html";
  return "#blog"+(slug?"/"+slug:"")+(english?"?lang=en":"");
}

function blogRoute() {
  if(location.hash==="#story") return {slug:"molshift", english:en};
  const [route,query]=location.hash.split("?");
  if(route==="#models"||route.startsWith("#models/"))
    return {models:true,slug:route.slice(8),english:new URLSearchParams(query).get("lang")==="en"};
  if(route!=="#blog"&&!route.startsWith("#blog/"))return null;
  return {slug:route.slice(6),english:new URLSearchParams(query).get("lang")==="en"};
}

function postMeta(post) {
  const date=new Date(post.date+"T00:00:00Z").toLocaleDateString(en?"en-GB":"ru-RU",{
    day:"numeric",month:"long",year:"numeric",timeZone:"UTC"
  });
  return `<div class="postMeta"><span>${t(...topics[post.topic])}</span><time datetime="${post.date}">${date}</time></div>`;
}

function postList(items) {
  return items.map(post=>`<a class="postRow" href="${blogLink(post.slug)}">
    ${postMeta(post)}
    <div><h3>${esc(t(...post.title))}</h3><p>${esc(t(...post.intro))}</p></div>
   </a>`).join("") || `<p role="status">${t("Публикаций не найдено","No posts found")}</p>`;
}

function showIndex(root) {
  const heading=t("Блог лаборатории","Lab blog");
  document.title=heading+" · Minimol";
  root.innerHTML=`<div class="eyebrow">Minimol / Blog</div><h1>${heading}</h1>
    <p class="lead">${t("Как читать рисунки молекул, понимать прогнозы для РНК и белков и проверять работу ИИ-агентов.","How to read molecular drawings, interpret predictions for RNA and proteins, and check the work of AI agents.")}</p>
    <div class="blogTools"><select id="topic" aria-label="${t("Рубрика","Topic")}">
    <option value="">${t("Все рубрики","All topics")}</option>
    ${Object.entries(topics).map(([k,v])=>`<option value="${k}">${t(...v)}</option>`).join("")}</select>
    <input type="search" id="postSearch" aria-label="${t("Поиск по блогу","Search blog")}" placeholder="${t("Поиск по заголовку и описанию","Search titles and summaries")}"></div>
    <div id="postList"></div>`;
  function filter(){
    const q=$("#postSearch").value.trim().toLowerCase(), topic=$("#topic").value;
    $("#postList").innerHTML=postList(posts.filter(p=>
      (!topic||topic===p.topic)&&[...p.title,...p.intro].join(" ").toLowerCase().includes(q)));
  }
  $("#topic").onchange=filter;
  $("#postSearch").oninput=filter;
  filter();
}

function postTarget(path){
  if(path==="#models")return modelLink();
  if(path.startsWith("#models/"))return modelLink(path.slice(8));
  if(path.startsWith("#blog/"))return blogLink(path.slice(6));
  return path;
}

function postTable([head,...rows]){
  const cell=v=>typeof v==="number"?fmt(v,0):esc(t(...v));
  return `<table><thead><tr>${head.map(h=>`<th scope="col">${cell(h)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([name,value])=>`<tr><th scope="row">${cell(name)}</th><td>${cell(value)}</td></tr>`).join("")}</tbody></table>`;
}

function showPost(root,slug) {
  const post=posts.find(p=>p.slug===slug);
  const title=post?t(...post.title):t("Публикация не найдена","Post not found");
  document.title=title+" · Minimol";
  root.innerHTML=`<a class="back" href="${blogLink()}">${t("Все публикации","All posts")}</a>
    <article>${post?postMeta(post):""}<h1>${esc(title)}</h1></article>`;
  if(!post)return;
  const body=post.render?post.render():post.paragraphs.map(p=>p.table?postTable(p.table):p.heading?
    `<h3>${esc(t(...p.heading))}</h3>`:p.code?
    `<pre><code>${esc(p.code)}</code></pre>`:`<p>${esc(t(...p))}</p>`).join("");
  const link=post.link?`<a href="${postTarget(post.link[0])}">${t(post.link[1],post.link[2])}</a>`:"";
  root.querySelector("article").insertAdjacentHTML("beforeend",
    `<p class="lead">${esc(t(...post.intro))}</p>${body}${link}`);
  root.insertAdjacentHTML("beforeend",`<aside class="related"><h2>${t("Читайте также","Read next")}</h2>
    ${postList(posts.slice(posts.indexOf(post)+1).concat(posts.slice(0,posts.indexOf(post))).slice(0,2))}</aside>`);
}

function navigate() {
  const route=blogRoute();
  if(siteRoot!==undefined && route){location.replace((route.models?modelLink:blogLink)(route.slug,route.english));return}
  if(!scene||(route&&route.english!==en)){
    if(route)en=route.english;
    page();
  }
  const journal=$("#journal");
  $("#home").hidden=!!route;
  journal.hidden=!route;
  $("#blogLink").removeAttribute("aria-current");
  $("#modelsLink").removeAttribute("aria-current");
  if(route)$(route.models?"#modelsLink":"#blogLink").setAttribute("aria-current","page");
  if(route){
    if(route.models)showModels(journal,route.slug);
    else if(route.slug)showPost(journal,route.slug);
    else showIndex(journal);
    window.scrollTo(0,0);
  }else{
    document.title="Minimol — Molecular AI Lab";
    selectBenchmark();
    const target=document.getElementById(location.hash.startsWith("#bench-")?"benchmark":location.hash.slice(1));
    if(target)target.scrollIntoView();
    else window.scrollTo(0,0);
  }
}
