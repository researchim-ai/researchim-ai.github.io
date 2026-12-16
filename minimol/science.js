// Explanations concern the task contracts shipped in RC5. Published studies
// describe the measurements. The numerical comparisons are Minimol's own.
const papers = {
  aq: ["Sorkun, Khetan & Er · AqSolDB (2019)", "https://doi.org/10.1038/s41597-019-0151-1"],
  tdc: ["Therapeutics Data Commons · ADME", "https://tdcommons.ai/single_pred_tasks/adme/"],
  bbb: ["Meng et al. · B3DB (2021)", "https://doi.org/10.1038/s41597-021-01069-5"],
  mrl: ["Sugimoto & Ratcliffe · HP5 (2022)", "https://doi.org/10.1038/s41594-022-00819-2"],
  mrlData: ["mRNABench · Sugimoto", "https://huggingface.co/datasets/morrislab/mrl-sugimoto"],
  saluki: ["Agarwal & Kelley · Saluki (2022)", "https://doi.org/10.1186/s13059-022-02811-x"],
  salukiData: ["Saluki · Zenodo", "https://zenodo.org/records/6326409"],
  mega: ["Tsuboyama et al. · MegaScale (2023)", "https://doi.org/10.1038/s41586-023-06328-6"],
  megaData: ["RosettaCommons · MegaScale", "https://huggingface.co/datasets/RosettaCommons/MegaScale"],
  gb1: ["Wu et al. · GB1 (2016)", "https://doi.org/10.7554/eLife.16965"],
  gym: ["ProteinGym · benchmarks", "https://github.com/OATML-Markslab/ProteinGym"],
  substrate: ["Carbon-Mangels & Hutter (2011)", "https://doi.org/10.1002/minf.201100069"],
  inhibition: ["Veith et al. (2009)", "https://doi.org/10.1038/nbt.1581"]
};

const studies = {
  solv: {
    question: ["Сколько вещества растворится в воде?", "How much of a compound dissolves in water?"],
    purpose: [
      "Растворимость описывает концентрацию вещества в насыщенном растворе при заданных условиях. Она зависит от взаимодействия молекул с водой и от того, насколько трудно вывести их из исходной фазы. Solv помогает сравнивать соединения по ожидаемому порядку растворимости и разбирать расхождения между структурно похожими молекулами.",
      "Solubility describes the concentration in a saturated solution under specified conditions. It reflects interactions with water and the energetic cost of leaving the original phase. Solv helps compare compounds by approximate solubility and examine differences among structural analogues."
    ],
    measurement: [
      "AqSolDB объединяет опубликованные измерения и приводит концентрации к общей логарифмической шкале. При одинаковой структуре результат может меняться с pH, температурой и формой твёрдой фазы. Вход RC5 содержит структуру в SMILES. Условия отдельного измерения модель не получает.",
      "AqSolDB brings published measurements onto a common logarithmic scale. The same structure can give different results at different pH, temperatures or solid forms. RC5 takes a SMILES structure without the conditions of an individual measurement."
    ],
    method: [
      "Графовая сеть передаёт информацию по направленным химическим связям и собирает признаки окружения атомов. К представлению всей молекулы добавляются восемь расчётных свойств, в том числе молекулярная масса и площадь полярной поверхности. Сеть предсказывает одно число logS.",
      "The graph network passes information along directed bonds and pools features of local atomic environments. Eight calculated properties, including molecular weight and polar surface area, complement the molecular representation. A regression head predicts one logS value."
    ],
    example: [
      "logS = −3 соответствует 10⁻³ моль/л, или 1 ммоль/л. При logS = −4 концентрация в десять раз меньше. Ансамбль усредняет логарифмы, поэтому в исходных концентрациях это геометрическое среднее.",
      "A logS of −3 corresponds to 10⁻³ mol/L, or 1 mmol/L. At −4 the concentration is ten times lower. The ensemble averages log values, which corresponds to a geometric mean of concentrations."
    ],
    evidence: [
      "MAE показывает средний модуль ошибки на логарифмической шкале. Она не устанавливает границу ошибки отдельной молекулы. На 1 997 архивных строках у RC5 было три подстановки медианы обучения из-за неподдерживаемого входа. Проверяйте флаг fallback. Перенос на другой растворитель или на конкретный pH здесь не проверялся.",
      "MAE averages absolute errors in log units. It gives no error bound for a particular molecule. Three of the 1,997 archived rows required a training-median fallback for unsupported inputs. Check the fallback flag. Transfer to other solvents or a specific pH was not evaluated."
    ],
    refs:["aq","tdc"]
  },
  bbb: {
    question:["Что можно узнать о распределении вещества между мозгом и кровью?", "What can a structure tell us about brain-to-blood distribution?"],
    purpose:[
      "Гематоэнцефалический барьер регулирует обмен веществ между кровью и тканью мозга. В исследованиях распределения встречаются две формы ответа. Для части соединений известна категория проникновения, для других есть численное отношение концентраций. Профиль позволяет сопоставить эти виды данных.",
      "The blood–brain barrier regulates exchange between blood and brain tissue. Distribution studies report two kinds of evidence. Some compounds have a penetration category, while others have a measured concentration ratio. This profile lets researchers examine the two readouts together."
    ],
    measurement:[
      "B3DB объединяет записи из разных публикаций с разными правилами присвоения BBB+ и BBB−. Количественная величина logBB обычно равна log₁₀(Cмозг / Cкровь). Отношение отражает распределение в условиях исследования. На него могут влиять связывание и транспорт, поэтому по нему нельзя определить скорость пассивного прохождения барьера.",
      "B3DB brings together publications with different criteria for BBB+ and BBB−. Quantitative logBB usually means log₁₀(Cbrain / Cblood). This ratio describes distribution under study conditions. Binding and transport can affect it, so it cannot identify the rate of passive permeation."
    ],
    method:[
      "Две выходные части сети используют общее графовое представление молекулы. Одна оценивает вероятность метки BBB+, другая предсказывает logBB. Модель учится по имеющимся меткам каждого типа. Если структура не поддерживается, оба поля получают null с указанием причины.",
      "Two output heads share a molecular graph representation. One estimates the probability of the BBB+ label and the other predicts logBB. Each uses the available labels of its own type. Unsupported structures return null for both fields and a reason."
    ],
    example:[
      "При logBB = −1 отношение концентраций составляет 0,1. Значение probability = 0,8 относится к классу BBB+. Оно не означает, что 80% введённого вещества оказывается в мозге. Без общего порога из одного выхода нельзя точно вычислить другой.",
      "A logBB of −1 corresponds to a concentration ratio of 0.1. A probability of 0.8 refers to the BBB+ class. It does not mean that 80% of an administered amount reaches the brain. Without a common threshold the outputs are not interchangeable."
    ],
    evidence:[
      "В отложенной выборке есть 471 метка класса и 91 численное измерение. AUROC характеризует порядок положительных и отрицательных примеров. Brier измеряет средний квадрат ошибки вероятности. У сети выше AUROC, у ExtraTrees ниже Brier. Для logBB средняя абсолютная ошибка сети равна 0,47108. Клиническая применимость не установлена.",
      "The holdout contains 471 class labels and 91 quantitative measurements. AUROC measures ranking across classes. Brier score averages squared probability errors. The network has higher AUROC while ExtraTrees has lower Brier error. Network MAE for logBB is 0.47108. Clinical applicability is unestablished."
    ],
    refs:["bbb"]
  },
  mrl:{
    question:["Сколько рибосом в среднем связано с одной молекулой мРНК?", "How many ribosomes are associated with an mRNA molecule on average?"],
    purpose:[
      "Один ген может давать несколько вариантов транскрипта, или изоформ. У них могут различаться участки, влияющие на трансляцию. Показатель MRL помогает исследовать, насколько по-разному изоформы заняты рибосомами. Он отделяет вопрос о загрузке одной молекулы от вопроса о количестве копий РНК в клетке.",
      "One gene can produce multiple transcript isoforms. They may differ in regions associated with translation. Mean ribosome load (MRL) describes how ribosome occupancy varies among isoforms, separately from how many RNA molecules a cell contains."
    ],
    measurement:[
      "В исследовании Sugimoto и Ratcliffe метод HP5 сочетал разделение полисом с чтением 5′-концов РНК. По распределению изоформ между фракциями с разным числом рибосом оценивали среднюю загрузку. Здесь используется шкала изоформ из исследования клеток рака почки.",
      "Sugimoto and Ratcliffe combined polysome fractionation with RNA 5′-end sequencing in their HP5 study. They estimated mean load from the distribution of isoforms across fractions carrying different numbers of ribosomes. This task uses the reported isoform scale from kidney cancer cells."
    ],
    method:[
      "Сеть получает наблюдаемые 5′-нетранслируемую область, кодирующую часть и 3′-нетранслируемую область. В каждом регионе она учитывает частоты троек нуклеотидов в 16 относительных интервалах. Общая свёрточная сеть обрабатывает полученные карты. Порядок оснований внутри интервала сохраняется лишь частично.",
      "Inputs are the observed 5′ untranslated region, coding sequence and 3′ untranslated region. Each region is represented by nucleotide triplet frequencies in 16 relative bins. A shared convolutional network reads the maps. They preserve only part of the ordering within each bin."
    ],
    example:[
      "Если для двух изоформ прогнозы равны 3 и 4, модель ожидает у второй более высокую среднюю загрузку. Это не даёт отношения скоростей синтеза белка. Например, число одновременно связанных рибосом зависит и от времени прохождения кодирующего участка.",
      "Predictions of 3 and 4 indicate higher expected mean occupancy for the second isoform. They do not give a ratio of protein synthesis rates. For example, simultaneous occupancy also depends on the time ribosomes spend traversing the coding region."
    ],
    evidence:[
      "Внутри исследования отложили 1 340 строк из 941 группы, связанной по гену или совпадающим участкам. MAE ансамбля равна 0,67234 единицы MRL. На 203 записях другого исследования PERSIST корреляция Спирмена составила −0,141. Там всего две связанные группы, поэтому результат предупреждает об ограниченном переносе и не даёт общей оценки для других клеток.",
      "The within-study holdout comprised 1,340 rows in 941 groups linked by gene or identical regions. Ensemble MAE was 0.67234 MRL units. On 203 records from PERSIST, Spearman correlation was −0.141. With only two connected groups, this is a transfer warning and cannot quantify performance in other cells generally."
    ],
    refs:["mrl","mrlData"]
  },
  gb1:{
    question:["Как упорядочить варианты одного белкового домена по результату конкретного эксперимента?", "How can variants of one protein domain be ranked by an assay readout?"],
    purpose:[
      "GB1 — домен белка G, который связывает Fc-фрагмент иммуноглобулина G. Здесь изучают эпистаз — зависимость эффекта одной аминокислотной замены от других позиций. Задача модели состоит в воспроизведении порядка уже охарактеризованных вариантов в пределах одной экспериментальной системы.",
      "GB1 is a protein G domain that binds the Fc region of immunoglobulin G. This study of epistasis asks how the effect of one amino acid change depends on other sites. The model approximates the ordering of characterized variants within one assay system."
    ],
    measurement:[
      "В работе Wu и соавторов сравнивали относительную представленность вариантов до и после отбора по связыванию. Итоговый сигнал зависит и от доли правильно свёрнутого белка, и от связывания. Minimol использует опубликованный показатель DMS из ProteinGym. По нему нельзя раздельно восстановить эти два вклада.",
      "Wu and colleagues compared the relative abundance of variants before and after selection for binding. The readout depends on both the folded fraction and binding. Minimol uses the ProteinGym deep mutational scanning (DMS) score. The two contributions cannot be disentangled from that score alone."
    ],
    method:[
      "Модель учитывает только четыре переменные позиции в контексте GB1 из работы Wu. Она представляет аминокислоты и их пары категориальными признаками. При обучении учитывались ошибка численного прогноза и порядок пар вариантов. Выход возвращается в шкалу ProteinGym.",
      "The model considers only four variable positions in the Wu GB1 background. Residues and residue pairs are represented by categorical features. Training accounted for numerical error and pairwise ordering. Predictions are returned on the ProteinGym scale."
    ],
    example:[
      "Более высокий балл у варианта A означает, что модель ожидает более высокий экспериментальный показатель, чем у B. Двукратная разница баллов не означает двукратной разницы сродства. Выход не является константой диссоциации Kd. Разброс между сетями также не задаёт доверительный интервал измерения.",
      "A higher score for A means the model expects A to rank above B on this assay. A twofold score difference does not imply a twofold difference in affinity. The score is not a dissociation constant Kd, and variation among networks is not a confidence interval for the measurement."
    ],
    evidence:[
      "В тесте 15 712 вариантов. Сочетания аминокислот в двух средних позициях целиком относили к одному разделу данных. Корреляция Спирмена проверяет совпадение рангов. Даже точное ранжирование здесь ничего не доказывает о других белках, патогенности или абсолютной стабильности.",
      "The test has 15,712 variants. Each combination at the two middle sites was confined to a single partition. Spearman correlation measures agreement of ranks. Even accurate ranking here would not establish performance on other proteins, pathogenicity or absolute stability."
    ],
    refs:["gb1","gym"]
  },
  megascale:{
    question:["Насколько меняется стабильность свёрнутого состояния короткого белка?", "How much does the stability of a short protein’s folded state change?"],
    purpose:[
      "Задача сравнивает вариант белка с его исходной последовательностью. Изучается термодинамическая устойчивость свёрнутого состояния относительно развёрнутого. Это отдельное свойство, которое нельзя отождествлять со связыванием партнёра, активностью белка или временем его жизни в клетке.",
      "The task compares a protein variant with its reference sequence. It concerns the thermodynamic stability of the folded state relative to the unfolded state. That property is distinct from partner binding, biological activity and lifetime in a cell."
    ],
    measurement:[
      "В работе Tsuboyama и соавторов устойчивость оценивали косвенно по чувствительности к протеолизу. Переход к энергетической величине опирается на физические предположения о сворачивании и доступности участков для расщепления. Обучающая метка ddG_ML уже является оценкой, полученной из эксперимента.",
      "Tsuboyama and colleagues inferred stability indirectly from susceptibility to proteolysis. Converting that signal into an energy estimate relies on assumptions about folding and accessibility to cleavage. The ddG_ML training label is itself an estimate derived from the experiment."
    ],
    method:[
      "Профили сравнивают две последовательности одинаковой длины в диапазоне 37–72 аминокислот с одной или двумя заменами. Ridge даёт линейный прогноз. Candidate добавляет к нему поправку трёх небольших сетей. Их задача — описать часть расхождений, которую не объяснила линейная модель.",
      "The profiles compare equal-length sequences of 37–72 amino acids with one or two substitutions. Ridge provides a linear estimate. Candidate adds a correction from three small networks trained to capture some of the discrepancies left by the linear model."
    ],
    example:[
      "Значение около нуля означает малое предсказанное изменение относительно исходного белка в шкале ddG_ML. Оно не говорит, насколько устойчив сам исходный белок. При сравнении с другим набором сначала сверьте направление разности энергий и единицы. RC5 сохраняет знак исходной таблицы.",
      "A value near zero means little predicted change relative to the reference on the ddG_ML scale. It says nothing about the absolute stability of the reference. Check the energy difference convention and units before comparing datasets. RC5 retains the source table’s sign."
    ],
    evidence:[
      "Оценка включает 22 281 вариант, но только 14 исходных белков в восьми группах. Метрики сначала рассчитываются по группам, затем усредняются с одинаковым весом. Candidate точнее по средней абсолютной ошибке, Ridge немного лучше сохраняет порядок. Превосходство по MAE статистически не подтверждено.",
      "The evaluation contains 22,281 variants but only 14 references in eight components. Components receive equal weight in the reported averages. Candidate has lower mean absolute error while Ridge preserves the ordering slightly better. The MAE advantage is statistically inconclusive."
    ],
    refs:["mega","megaData"]
  }
};

function stabilityStudy(mouse){
  return {
    question:mouse?
      ["Как сравнить стабильность транскриптов мыши по сводным данным?", "How can we compare mouse transcript stability across studies?"]:
      ["Что общего в измерениях стабильности человеческих мРНК?", "Which stability patterns recur across measurements of human mRNA?"],
    purpose:[
      "Время полужизни мРНК характеризует скорость её исчезновения из наблюдаемого пула. Даже при одинаковом синтезе РНК разная скорость распада может влиять на количество молекул в клетке. Здесь изучают общую закономерность для транскриптов одного вида, когда измерения отдельных исследований различаются.",
      "An mRNA half-life describes how rapidly a transcript disappears from the observed pool. Even at equal synthesis rates, different decay rates can affect cellular abundance. This task investigates patterns shared across studies within one species despite variation between measurements."
    ],
    measurement:mouse?
      ["В основе мышиной шкалы Saluki лежат 27 наборов измерений распада мРНК. Для каждого транскрипта целевая величина PC1 описывает его положение вдоль направления, которое объясняет наибольшую вариацию в объединённых данных мыши. Параметры этой шкалы определены отдельно от человеческой.",
       "The mouse Saluki scale draws on 27 mRNA decay datasets. Each transcript’s PC1 target gives its coordinate along the direction accounting for the most variation in the combined mouse measurements. This scale was derived separately from the human scale."]:
      ["Авторы Saluki объединили 39 наборов измерений распада человеческих мРНК. Первая главная компонента (PC1) сводит многомерные наблюдения к одной координате, вдоль которой разброс данных максимален. Такая свёртка сохраняет общий сигнал, но теряет детали отдельных исследований.",
       "The Saluki authors compiled 39 human mRNA decay datasets. The first principal component (PC1) summarizes the observations with a single coordinate along the direction of greatest variation. It retains a shared signal while losing study-specific detail."],
    method:[
      "Сеть объединяет признаки трёх областей транскрипта, частоты кодонов и положения границ сплайсинга. Профили человека и мыши используют общие веса. Признак вида меняет обработку общего представления и выбирает соответствующий выход. Нужна реальная разметка сплайсинга, согласованная с длиной транскрипта.",
      "The network combines features from three transcript regions, codon frequencies and splice locations. Human and mouse profiles share weights. Species identity conditions the shared representation and selects the corresponding output head. The splice annotation must be genuine and aligned with the transcript."
    ],
    example:[
      "Разница 0,5 между двумя прогнозами означает половину единицы PC1 в шкале выбранного вида. Это не полчаса и не изменение на 50%. Из одного числа нельзя восстановить время полужизни в конкретной клеточной линии. Вычитать мышиный балл из человеческого напрямую некорректно.",
      "A difference of 0.5 between two predictions means half a PC1 unit on the selected species’ scale. It does not mean half an hour or a 50% change. A single score cannot recover a cell line’s half-life. Subtracting a mouse score from a human score is not a valid cross-species comparison."
    ],
    evidence:mouse?
      ["На 2 016 отложенных транскриптах мыши ошибка общей сети немного ниже. Скорректированный интервал разницы MAE от −0,01167 до +0,00006 включает ноль. Положительный итог по двум видам вместе не доказывает отдельного преимущества для мыши.",
       "On 2,016 held-out mouse transcripts the shared ensemble has slightly lower error. The adjusted MAE difference interval from −0.01167 to +0.00006 includes zero. A combined gain across species does not establish a separate mouse advantage."]:
      ["На 1 889 отложенных человеческих транскриптах интервал разницы MAE между общим и отдельным ансамблями составил от −0,01488 до −0,00380. При разбиении группировали имена генов и совпадающие участки. Оценка не гарантирует независимости всех эволюционно родственных последовательностей.",
       "Across 1,889 held-out human transcripts the adjusted MAE difference interval for shared versus separate ensembles was −0.01488 to −0.00380. Gene symbols and identical regions were grouped during splitting. This does not guarantee independence across evolutionarily related sequences."],
    refs:["saluki","salukiData"]
  };
}

// Counts, seed-11 scores and intervals from the archived six-endpoint
// assessment. Positive counts equal test size × AP of the constant predictor.
const cypEvidence={
  "cyp2c9-substrate":[135,38,.415676,-.05067,.17791],
  "cyp2c9-inhibition":[2419,770,.734217,-.02985,.03084],
  "cyp2d6-substrate":[135,43,.694321,-.11185,.16411],
  "cyp2d6-inhibition":[2626,443,.614930,-.07341,-.00070],
  "cyp3a4-substrate":[135,79,.668852,-.03246,.11498],
  "cyp3a4-inhibition":[2467,1082,.854054,-.00267,.05516]
};

function cypStudy(task){
  const [id,kind]=task.slug.split("-");
  const enzyme=id.toUpperCase(),inhib=kind==="inhibition";
  const [n,positive,seed,lo,hi]=cypEvidence[task.slug];
  const auc=task.slug==="cyp3a4-substrate";
  const interval="["+fmt(lo,5)+" … "+fmt(hi,5)+"]";
  const share=fmt(100*positive/n,1)+"%";
  const score=fmt(seed,5);
  const study={
    question:inhib?
      [`Снижает ли соединение активность ${enzyme} в тесте Veith?`,`Does the compound reduce ${enzyme} activity in the Veith assay?`]:
      [`Относится ли соединение к субстратам ${enzyme}?`,`Is the compound a substrate of ${enzyme}?`],
    purpose:inhib?
      [`Ферменты семейства цитохрома P450 участвуют в химических превращениях многих веществ. В этой задаче исследуют, как присутствие соединения связано со снижением активности ${enzyme} по отношению к тестовому субстрату. Такой профиль позволяет сопоставлять структуры с результатами одного биохимического скрининга.`,
       `Cytochrome P450 enzymes participate in the chemical transformation of many compounds. This task examines whether the presence of a compound is associated with reduced ${enzyme} activity toward a probe substrate. The profile relates molecular structures to one biochemical screening readout.`]:
      [`Субстратом называют вещество, химическое превращение которого катализирует фермент. Для ${enzyme} модель изучает связь между структурой молекулы и тем, была ли она отнесена к субстратам в опубликованных данных. Вещество может быть субстратом нескольких ферментов одновременно.`,
       `A substrate is a compound whose chemical transformation an enzyme catalyzes. The ${enzyme} model relates molecular structure to the substrate classification reported in the source data. A compound can be a substrate of several enzymes at once.`],
    measurement:inhib?
      [`В работе Veith и соавторов активность рекомбинантных ферментов оценивали с помощью биолюминесцентного сигнала. В Minimol используется бинарная метка TDC из набора Veith для ${enzyme}. Она описывает итог классификации в условиях этого скрининга. Для других субстратов и концентраций результат может измениться.`,
       `Veith and colleagues measured recombinant enzyme activity using a bioluminescent readout. Minimol uses the binary TDC label from the Veith dataset for ${enzyme}. It reflects classification under the screening conditions. Different probe substrates or concentrations can yield different results.`]:
      [`В TDC используется выборка Carbon-Mangels и Hutter. Её авторы собрали сведения о субстратах и несубстратах из шести публикаций. Положительная метка означает, что источник относит соединение к субстратам ${enzyme}. Отрицательная метка не исключает превращения другими ферментами.`,
       `TDC uses a dataset from Carbon-Mangels and Hutter that combines substrate and non-substrate annotations from six publications. A positive label identifies a reported ${enzyme} substrate. A negative label does not rule out transformation by another enzyme.`],
    method:[
      `Для этой пары «фермент и задача» обучена отдельная сеть. По SMILES вычисляются отпечаток Morgan, который кодирует локальные окружения атомов, и восемь численных дескрипторов. Многослойная сеть выдаёт вероятность положительной метки. Если обработка структуры не удалась, подставляется частота класса из обучения с флагом ошибки.`,
      `A separate network was trained for this enzyme and endpoint. A Morgan fingerprint encodes local atomic neighborhoods from SMILES alongside eight numerical descriptors. A multilayer network estimates the positive class probability. Unsupported inputs receive a flagged training prevalence fallback.`
    ],
    example:inhib?
      [`Оценка 0,8 означает высокий балл для класса ингибиторов ${enzyme}. Она не равна подавлению активности на 80% и не задаёт IC₅₀ — концентрацию, при которой активность снижается наполовину. Модель не различает механизмы ингибирования и не предсказывает клиническое взаимодействие препаратов.`,
       `A score of 0.8 is a high score for the ${enzyme} inhibitor class. It does not imply 80% inhibition or specify the IC₅₀, the concentration giving half inhibition. The model cannot distinguish mechanisms or predict a clinical drug interaction.`]:
      [`Оценка 0,8 означает высокий балл для метки «субстрат ${enzyme}». Она не означает, что фермент превращает 80% вещества. По этому ответу нельзя вычислить скорость реакции, долю метаболизма, клиренс или структуру образующегося продукта.`,
       `A score of 0.8 is a high score for the ${enzyme} substrate label. It does not imply that the enzyme transforms 80% of the compound. Reaction rate, fractional metabolism, clearance and product structure cannot be deduced from this score.`],
    evidence:[
      `В архивном тесте ${positive} положительных меток из ${n} (${share}). ${auc?"AUROC оценивает, как часто положительный пример получает более высокий балл, чем отрицательный, с половинным весом совпадений. Значение 0,5 соответствует случайному порядку.":"AP усредняет точность положительных прогнозов по мере роста полноты. Для постоянного прогноза AP здесь равна доле положительных меток. Сравнение AP между выборками с разными долями требует осторожности."} Одиночная сеть получила ${score}. Интервал разности «ансамбль минус ExtraTrees» с поправкой на шесть задач равен ${interval}.`,
      `The archived test contains ${positive} positive labels out of ${n} (${share}). ${auc?"AUROC measures how often a positive example outranks a negative one, giving ties half credit. Random ordering corresponds to 0.5.":"AP averages precision as recall increases. Here a constant score gives AP equal to the positive fraction. Be cautious when comparing AP across datasets with different prevalence."} The single network scored ${score}. The six-task adjusted interval for ensemble minus ExtraTrees is ${interval}.`
    ],
    refs:[inhib?"inhibition":"substrate","tdc"],
    related:id+"-"+(inhib?"substrate":"inhibition")
  };
  return study;
}

function science(task){
  if(task.slug.startsWith("cyp"))return cypStudy(task);
  if(task.slug.startsWith("stability-"))return stabilityStudy(task.slug.endsWith("mouse"));
  return studies[task.slug];
}

const studySections=[
  ["purpose","Зачем это изучают","Why study it?"],
  ["measurement","Что измеряли в исследовании","What the study measured"],
  ["method","Как модель получает прогноз","How the model works"],
  ["example","Как читать результат","Interpreting the result"],
  ["evidence","Что показывает проверка","What the evaluation supports"]
];

function studyBody(task){
  const study=science(task);
  const related=study.related&&tasks.find(x=>x.slug===study.related);
  const profiles=taskProfiles(task);
  const modes=profiles.length===2&&task.slug!=="megascale"?t(
    "Single — одна сеть с фиксированным seed 11. Ensemble усредняет ответы трёх сетей с seed 11, 29 и 47. Они прогнозируют одну величину. Усреднение уменьшает зависимость от отдельного запуска, но не устраняет систематическую ошибку.",
    "Single uses the fixed seed 11 network. Ensemble averages outputs from seeds 11, 29 and 47 for the same target. Averaging reduces dependence on an individual run but does not remove systematic error."
  ):null;
  return `<div class="science">
    ${studySections.map(([k,ru,english])=>`<section class="${k}"><h4>${t(ru,english)}</h4><p>${esc(t(...study[k]))}</p>
      ${k==="method"&&modes?`<p class="modes">${modes}</p>`:""}</section>`).join("")}
    ${related?`<p>${t("Одно соединение может быть и субстратом, и ингибитором. Эти вероятности не дополняют друг друга до единицы.","A compound may be both a substrate and an inhibitor. These probabilities do not sum to one.")} <a href="${modelLink(related.slug)}">${related.name}</a></p>`:""}
    <h4>${t("Публикации и данные","Papers and data")}</h4>
    <ul>${study.refs.map(k=>`<li><a href="${papers[k][1]}">${esc(papers[k][0])}</a></li>`).join("")}</ul>
    <small>${t("Источники описывают измерения. Численные результаты и разбиения относятся к оценке Minimol RC5.","Sources describe the measurements. Numerical comparisons and splits are from Minimol RC5.")}</small>
  </div>`;
}

function studyGuide(){
  return `<section class="studyGuide"><h2>${t("Что предсказывают модели?","What do the models predict?")}</h2>
    <p class="guideIntro">${t("Выберите научный вопрос. Для каждой задачи приведены смысл измерения, принцип работы модели, пример интерпретации и границы применимости.","Choose a research question to explore the measurement, model, interpretation and limitations of each task.")}</p>
    ${tasks.map(task=>`<details class="studyEntry"><summary><span>${task.name}</span>${esc(t(...science(task).question))}</summary>
      ${studyBody(task)}<a class="allPosts" href="${modelLink(task.slug)}">${t("Метрики и профили","Metrics and profiles")} · ${task.name}</a>
    </details>`).join("")}</section>`;
}
