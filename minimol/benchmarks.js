// Display the recorded studies separately. Each column has its own direction and units.
function benchTabs(){
  const tabs=[
    ["benchmark","MolShift"],["bench-adme7","Minimol ADME-7"],["bench-trio","Minimol Trio"],["bench-dual","DualScale V2"],["bench-solubility",t("Растворимость · pH 7,4","Solubility · pH 7.4")],["bench-speed",t("Скорость","Efficiency")],
    ["bench-vision","Vision"],["bench-risk",t("Надёжность","Reliability")],
    ["bench-lipo",t("Липофильность","Lipophilicity")],["bench-caco","Caco-2"],["bench-ppbr","PPBR"],["bench-agents",t("Агенты","Agents")]
  ];
  return '<div class="benchTabs">'+tabs.map(([id,label])=>
    `<a href="#${id}">${label}</a>`).join("")+'</div>';
}

function selectBenchmark(){
  const tab=[...document.querySelectorAll(".benchTabs a")].find(a=>a.hash===location.hash);
  if(!tab && location.hash && location.hash!=="#top")return;
  const key=tab?.hash.startsWith("#bench-") ? tab.hash.slice(7) : "";
  for(const a of document.querySelectorAll(".benchTabs a")){
    if(a.hash===(tab?.hash||"#benchmark"))a.setAttribute("aria-current","true");
    else a.removeAttribute("aria-current");
  }
  $("#molshiftPanel").hidden=!!key;
  const panel=$("#otherBench");
  panel.hidden=!key;
  if(!key)return;
  const report=(file)=>`<a class="nanoLink" href="${repo}/blob/main/docs/${file}.md">${t("Методика и результаты","Methods and results")}</a>`;
  if(key==="adme7")return adme7Benchmark(panel,report);
  if(key==="trio")return trioBenchmark(panel,report);
  if(key==="dual")return dualBenchmark(panel,report);
  if(key==="solubility")return solubilityBenchmark(panel,report);
  if(key==="agents"){
    panel.innerHTML=`<h2>${t("Что агент умеет делать самостоятельно?","What can an agent do on its own?")}</h2>
      <p class="lead">${t("14 заданий с автоматической проверкой файлов. Контрольный запуск проверил работу оценщика. Результатов независимых агентов пока нет.","14 tasks with automatic file checks. A deterministic run verified the grader. Independent agents have yet to be evaluated.")}</p>
      <div class="benchTasks">${[
        [6,t("Получить прогнозы и сохранить правильный порядок строк","Run predictions and preserve row order")],
        [2,t("Проверить входные данные, размер модели и единицы измерения","Check inputs, model size and output units")],
        [3,t("Заметить пробелы в данных и объяснить ограничения результатов","Spot missing annotations and explain evidence limits")],
        [1,t("Найти нужную таблицу и проверить её контрольную сумму","Locate a dataset and verify its checksum")],
        [2,t("Обучить модели и воспроизвести результаты","Train models and reproduce results")]
      ].map(([count,label])=>`<div><b>${count}</b>${label}</div>`).join("")}</div>${report("Agent_Challenge_Benchmark_v1")}`;
    return;
  }
  const graph=Object.entries(nanoData.models).map(([id,m])=>[nanoNames[id],m]);
  const mae=[t("Ошибка MAE, logS","MAE, logS"),4];
  const rate=t("Совпадения, %","Exact matches, %");
  const admeColumns=[["MAE",5],[t("MAE по молекулам","Molecule MAE"),5],["RMSE",5],[t("Спирмен","Spearman"),5,true]];
  const studies={
    caco:{
      title:t("Проницаемость через слой клеток Caco-2","Permeability across a Caco-2 cell layer"),
      lead:t("Модель оценивает, насколько легко вещество проходит через клеточный слой. В архиве Wang 182 тестовых измерения для 181 молекулы. У Chemprop ниже ошибка среди графовых сетей. При добавлении CatBoost меньшая ошибка у Minimol.","The model estimates how readily a compound crosses a cell layer. The Wang archive has 182 test measurements for 181 molecules. Chemprop has lower error among graph networks. With CatBoost added, Minimol has lower error."),
      note:t("Ошибки приведены в логарифмической шкале исходных данных. У каждой смеси 25% прогноза даёт сеть и 75% — CatBoost. V2 уступает Chemprop без CatBoost. Различия статистически не подтверждены. В обучении 552 строки.","Errors use the source log scale. Each blend uses 25% graph prediction and 75% CatBoost. V2 trails Chemprop without CatBoost. The differences are inconclusive. Training used 552 rows."),
      rows:[["Minimol V1 ×3", 0.3003540178716617, 0.30064760594991113, 0.3548371940582648, 0.832870424428749], ["Chemprop ×3", 0.2825675594441717, 0.2826513850718898, 0.33946945716385407, 0.8442252685192531], ["CatBoost", 0.29585080525430424, 0.2961709707638768, 0.37642727181906, 0.8315651787138826], ["Minimol V1 ×3 + CatBoost", 0.2745115674149025, 0.2747009723180601, 0.3447598636002058, 0.8502130858614428], ["Chemprop ×3 + CatBoost", 0.28029595017690795, 0.2804894393147745, 0.3528770371503142, 0.8454121283710794], ["Minimol V2 ×3", 0.294788724187949, 0.295165231734715, 0.34828084222175043, 0.838284461000627], ["Minimol V2 ×3 + CatBoost", 0.27568864142177724, 0.27591296623310146, 0.34669067265578335, 0.8475962849037593]],cols:admeColumns,doc:"MultiScale_V2"
    },
    ppbr:{
      title:t("Связывание с белками плазмы","Plasma protein binding"),
      lead:t("Какой процент вещества связывается с белками плазмы? В архиве AstraZeneca 559 измерений для 343 молекул. Наименьшая средняя ошибка у Minimol V2. Преимущество над Chemprop статистически не подтверждено.","What percentage of a compound binds to plasma proteins? The AstraZeneca archive has 559 measurements for 343 molecules. Minimol V2 has the lowest mean absolute error. The difference versus Chemprop is inconclusive."),
      note:t("Ошибки указаны в процентных пунктах. У каждой смеси 75% прогноза даёт сеть и 25% — CatBoost. Из 2 231 строки разработки исключили 1 328 с противоречивыми значениями. На обучение осталось 734 строки, на валидацию — 169.","Errors are in percentage points. Both blends use 75% graph prediction and 25% CatBoost. Conflicting labels excluded 1,328 of 2,231 development rows, leaving 734 for training and 169 for validation."),
      rows:[["Minimol V1 ×3", 7.449854617997658, 7.056962755836009, 12.102251022512688, 0.6580383878603748], ["Chemprop ×3", 7.543537602679481, 7.126212833502137, 12.186633249459318, 0.6514653139566869], ["CatBoost", 9.73746543682497, 9.326111211934332, 14.276912259488698, 0.4686338417651309], ["Minimol V1 ×3 + CatBoost", 7.683240353664863, 7.292008575170195, 12.106425172989903, 0.6231671290980835], ["Chemprop ×3 + CatBoost", 7.774361273384735, 7.377671362228136, 12.143427739692013, 0.6236370758800934], ["Minimol V2 ×3", 7.427609917427013, 7.035948033034298, 11.992946455658373, 0.6537721595219672], ["Minimol V2 ×3 + CatBoost", 7.68956050912877, 7.300257910999655, 12.047786368027548, 0.6241464902427322]],cols:admeColumns,doc:"MultiScale_V2"
    },

    speed:{
      title:t("Сколько времени занимает прогноз?","How long does a prediction take?"),
      lead:t("Nano быстрее обеих крупных сетей на этом CPU. У Chemprop-8 ниже средняя ошибка. Время включает подготовку графа молекулы.","Nano was faster than both larger networks on this CPU. Chemprop-8 had the lowest average error. Timing includes molecular graph preparation."),
      note:t("AqSolDB TRAIN, 4 897 записей, пять разбиений по каркасам. Время указано на молекулу. Память процесса включает Python и библиотеки. Размер весов рассчитан для FP32.","AqSolDB TRAIN, 4,897 rows, five scaffold folds. Times are per molecule. Process memory includes Python and libraries. Weight size assumes FP32."),
      cols:[[t("По одной, мс","Single, ms"),3],[t("Пакет 64, мс","Batch 64, ms"),3],mae,[t("Параметры","Parameters"),0],[t("Веса, КиБ","Weights, KiB"),1],[t("Пик, МиБ","Peak, MiB"),1]],
      rows:graph.map(([name,m])=>[name,m[1],m[64],m.mae,m.parameters,m.fp32_bytes/1024,m.peak_process_mib]),
      doc:"MolShift_Nano"
    },
    risk:{
      title:t("Что меняется на непохожих молекулах?","What changes on unfamiliar molecules?"),
      lead:t("У всех трёх моделей выше средняя ошибка на структурах, у которых нет близкого аналога в обучении. У Nano средняя ошибка возрастает с 0,6864 до 0,9351 logS.","All three models show higher mean errors on structures without a close training neighbour. Nano’s MAE rises from 0.6864 to 0.9351 logS."),
      note:t("AqSolDB TRAIN. Для 1 668 молекул максимальное сходство Танимото с обучением ниже 0,40. Остальные 3 229 входят в группу похожих. Все ошибки в logS. Охват показывает долю групп, где интервал накрыл каждое измерение. Цель 90%, проверено 1 670 групп. Ширина интервалов у моделей различается.","AqSolDB TRAIN. For 1,668 molecules the highest training Tanimoto similarity is below 0.40. The other 3,229 form the similar group. All errors are in logS. Coverage counts groups where intervals included every measurement. Target 90%, evaluated on 1,670 groups. Interval widths vary across models."),
      cols:[[t("MAE непохожих","Dissimilar MAE"),4],[t("MAE похожих","Similar MAE"),4],mae,[t("Охват, %","Coverage, %"),1,90]],
      rows:graph.map(([name,m])=>[name,m.far_mae,m.near_mae,m.mae,100*m.intervals[90].coverage]),
      doc:"MolShift_Nano"
    },
    vision:{
      title:t("От рисунка к структуре молекулы","From drawing to molecular structure"),
      lead:t("На одних и тех же 512 рисунках MolScribe точно распознал 363 структуры, Minimol Vision v5 — 164. Выберите источник, чтобы сравнить результаты по отдельности.","On the same 512 drawings, MolScribe recovered 363 structures exactly and Minimol Vision v5 recovered 164. Choose a source to compare results separately."),
      note:t("По 128 рисунков из каждого источника. Учитываем стереохимию, отказ считаем ошибкой. Это часть выборки разработки. Пересечение с обучением сторонних моделей неизвестно.","128 drawings per source. Exact matching includes stereochemistry and counts abstentions as misses. This is a development subset. Overlap with third-party training data is unknown."),
      cols:[[rate,1,true],...[ "ACS","JPO","CLEF","USPTO"].map(s=>[s+" / 128",0,true])],
      rows:[["Minimol Vision v4",19,40,53,49],["Minimol Vision v5",20,42,55,47],["DECIMER",43,54,104,71],["MolScribe",93,71,103,96]].map(([name,...counts])=>[name,100*counts.reduce((a,b)=>a+b)/512,...counts]),
      doc:"Vision_Refine"
    },
    lipo:{
      title:t("Липофильность молекул","Molecular lipophilicity"),
      lead:t("На 840 молекулах из архива AstraZeneca средняя ошибка прогноза logD у Minimol V2 на 4,1% ниже, чем у Chemprop. Разница статистически не подтверждена.","On 840 molecules from the AstraZeneca archive, Minimol V2 has 4.1% lower mean absolute logD error than Chemprop. The difference is statistically inconclusive."),
      note:t("×3 означает среднее трёх запусков. В V2 258 945 параметров на сеть, в Chemprop 320 701. Интервал 98,33% для разницы MAE от −0,03685 до +0,00178 включает ноль. У 224 молекул сходство Танимото со всеми обучающими примерами ниже 0,40.","×3 means an average of three runs. Each V2 network has 258,945 parameters versus 320,701 for Chemprop. The 98.33% interval for the MAE difference from −0.03685 to +0.00178 includes zero. For 224 molecules, Tanimoto similarity to every training example is below 0.40."),
      cols:[["MAE",5],["RMSE",5],[t("Корреляция Спирмена","Spearman correlation"),5,true],[t("MAE непохожих","Dissimilar MAE"),5]],
      rows:[["Chemprop-8 ×3", 0.4323843432204396, 0.5853195314794207, 0.8644379930111595, 0.5135026022492836], ["Minimol V1 ×3", 0.43367822358748803, 0.5885420763226956, 0.8589900202431388, 0.5067546346301055], ["Minimol V1 · seed 11", 0.442102995477685, 0.5970771283564351, 0.8563177638973783, 0.5266363335535982], ["Ridge", 0.5868794198747487, 0.7725955101009144, 0.7478552370205974, 0.7525263077228833], ["Minimol MLP ×3", 0.5940712242915291, 0.7921127784653694, 0.7528708236820532, 0.7391165208012188], ["CatBoost", 0.6000488434808033, 0.7691031917917296, 0.7575492972460603, 0.7228589131099277], ["ExtraTrees", 0.6014327789770096, 0.7847016697979619, 0.7309985984841512, 0.7216242536342963], ["Minimol V2 ×3", 0.4148065164445635, 0.5538526978788259, 0.8738628617882367, 0.5004090808946019]],
      doc:"MultiScale_V2"
    }
  };
  const study=studies[key];
  if(study.cols===admeColumns)study.note+=" "+t("×3 означает среднее трёх запусков. В MAE по молекулам каждая структура имеет равный вес, даже если её измеряли несколько раз.","×3 means the average of three runs. Molecule MAE weights each structure equally, even with repeated measurements.");
  panel.innerHTML=`<h2>${study.title}</h2><p class="lead">${study.lead}</p>
    <label class="benchPick">${t("Сравнить по показателю","Compare by")}<select id="benchMetric">${study.cols.map(([name],i)=>`<option value="${i}">${name}</option>`).join("")}</select></label>
    <div id="benchResult" aria-live="polite"></div><p class="hint">${study.note}</p>
    ${key==="vision"?`<details class="faq"><summary>${t("Что показали версии Minimol на всех 6 247 рисунках?","How did the Minimol versions perform on all 6,247 drawings?")}</summary><p>${t("Vision v4 распознала 2 580 структур, v5 справилась с 2 581. Новая версия исправила 141 ошибку, но потеряла 140 верных ответов. В полной выборке преобладает USPTO (4 858 рисунков), поэтому проценты нельзя напрямую сравнивать с таблицей выше.","Vision v4 recovered 2,580 structures and v5 recovered 2,581. The newer model fixed 141 misses and lost 140 correct answers. USPTO dominates the full set (4,858 drawings), so percentages are not directly comparable to the balanced table.")}</p></details>`:""}
    ${report(study.doc)}`;
  const select=$("#benchMetric");
  function draw(){
    const i=Number(select.value),[label,digits,goal]=study.cols[i];
    const direction=g=>g===90?t("Ближе к 90%","Closer to 90%"):g?t("Больше лучше","Higher is better"):t("Меньше лучше","Lower is better");
    const score=row=>goal===90?Math.abs(row[i+1]-90):row[i+1]*(goal?-1:1);
    const rows=[...study.rows].sort((a,b)=>score(a)-score(b));
    const max=Math.max(...rows.map(r=>r[i+1]));
    $("#benchResult").innerHTML=`<strong>${label} · ${direction(goal)}</strong>
      ${rows.map(r=>`<div class="benchBar"><span>${r[0]}</span><i style="width:${100*r[i+1]/max}%"></i><b>${fmt(r[i+1],digits)}</b></div>`).join("")}
      <div class="benchScroll" tabindex="0"><table><thead><tr><th>${t("Модель","Model")}</th>${study.cols.map(([name,,g])=>`<th>${name}<small>${direction(g)}</small></th>`).join("")}</tr></thead>
      <tbody>${rows.map(([name,...values])=>`<tr><th scope="row">${name}</th>${values.map((v,j)=>`<td class="${j===i?"picked":""}">${fmt(v,study.cols[j][1])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  select.onchange=draw;
  draw();
}

// Document MAE, pooled MAE, median absolute error, mean within-assay Spearman.
const solv74Scores={
  "pooled/RandomForest": [
    0.7047816332346225,
    0.6609619090066141,
    0.5452449123693056,
    0.25944142764037714
  ],
  "pooled/ExtraTrees": [
    0.7127514287081226,
    0.6696210727314774,
    0.5571119334791903,
    0.198787324549321
  ],
  "pooled/Chemprop-1": [
    0.6701558635884266,
    0.6332676122500137,
    0.5053793924512943,
    0.3683209833902734
  ],
  "pooled/Chemprop-2": [
    0.6567251929299486,
    0.62316390458372,
    0.500351412582152,
    0.37431940693022536
  ],
  "pooled/Chemprop-3": [
    0.6591285157795439,
    0.62779203105459,
    0.49867870452207064,
    0.378213576429839
  ],
  "pooled/Chemprop-mean": [
    0.6553884421893327,
    0.6216615487510354,
    0.4958254423860482,
    0.38460460638556837
  ],
  "only74/RandomForest": [
    0.7159020238723819,
    0.6743690629174848,
    0.5660052233953676,
    0.24448885693035124
  ],
  "only74/ExtraTrees": [
    0.7258944878968244,
    0.6843313928947059,
    0.5767386379495234,
    0.16643180011485706
  ],
  "only74/Chemprop-1": [
    0.6936153097397809,
    0.6726024515218856,
    0.554236945259102,
    0.31468988679110543
  ],
  "only74/Chemprop-2": [
    0.7036862784069091,
    0.6782982538543768,
    0.5543534493334712,
    0.28849852390457004
  ],
  "only74/Chemprop-3": [
    0.6964232292875443,
    0.6742847058759462,
    0.5548251226524519,
    0.3066197270219866
  ],
  "only74/Chemprop-mean": [
    0.6945995856175754,
    0.6718127340320206,
    0.5510530059508014,
    0.3031625832137593
  ],
  "DualScale": [
    0.6668091232923458,
    0.637471412490011,
    0.5059781076831704,
    0.3679473292099053
  ],
  "logP": [
    0.7240006274078834,
    0.6818550735625384,
    0.5805744582983345,
    0.27635797546247926
  ],
  "blend": [
    0.6490084576132188,
    0.6177425422685269,
    0.49168835413689105,
    0.38918323120190124
  ],
  "pooled/CatBoost": [
    0.7067819877631444,
    0.6542502392869495,
    0.5345005078620548,
    0.2732338423828775
  ],
  "only74/CatBoost": [
    0.7183855178008376,
    0.6603355997734478,
    0.5409975472522646,
    0.26951433454984614
  ],
  "half/Chemprop-1": [
    0.6599815007135101,
    0.6210342030382209,
    0.5021767351477946,
    0.390385459616225
  ],
  "half/RandomForest": [
    0.7110112233834021,
    0.6682205602920948,
    0.5594340622274949,
    0.304086103753812
  ],
  "half/ExtraTrees": [
    0.714199919530812,
    0.6717900484933393,
    0.5638742200890219,
    0.29558521356870215
  ],
  "half/CatBoost": [
    0.7048877793831486,
    0.6559587831881564,
    0.5445401176609543,
    0.31227821894127594
  ]
};

function solubilityBenchmark(panel,report){
  const metrics=[t("MAE по документам","Document MAE"),t("MAE по измерениям","Measurement MAE"),t("Медианная ошибка","Median absolute error"),t("Ранжирование","Ranking")];
  const direction=i=>i===3?t("Чем больше, тем лучше","Higher is better"):t("Чем меньше, тем лучше","Lower is better");
  const help=[
    t("Сначала считаем среднюю абсолютную ошибку в каждом документе, затем усредняем по документам. Большие исследования имеют тот же вес, что и маленькие.","Average the absolute errors within each document, then average across documents. Large and small studies have equal weight."),
    t("Каждое измерение имеет одинаковый вес. Исследования с большим числом измерений сильнее влияют на результат.","Each measurement counts equally. Studies with more measurements have more influence."),
    t("У половины измерений абсолютная ошибка не превышает это значение.","Half of the measurements have an absolute error at or below this value."),
    t("Средний коэффициент Спирмена по 292 сериям. Показывает, насколько верно модель упорядочивает вещества по растворимости внутри одного эксперимента.","Mean Spearman correlation across 292 series. It measures how well the model orders compounds by solubility within each assay.")
  ];
  const tracks=[
    t("Основное сравнение","Main comparison"),
    t("Три запуска Chemprop","Three Chemprop runs"),
    t("Смеси с logP","Blends with logP"),
    t("Конкуренты только на pH 7,4","Competitors trained only at pH 7.4")
  ];
  const sources=[
    t("Графовые модели и деревья получили 1 612 структур при pH 6,8 и 977 измерений при pH 7,4. Линейная модель logP использует только вторую выборку. В основном сравнении у Chemprop один запуск с seed 1.","Graph models and trees received 1,612 structures at pH 6.8 and 977 measurements at pH 7.4. The linear logP model uses only the second set. The main Chemprop comparison uses seed 1."),
    t("Меняли только начальное состояние обучения. Chemprop ×3 усредняет три прогноза. У ансамбля 963 003 параметра, у Minimol Hybrid — 211 780. Разница в ошибке по документам статистически не подтверждена.","Only the training seed changed. Chemprop ×3 averages three predictions. It has 963,003 parameters compared with 211,780 for Minimol Hybrid. The document MAE difference is inconclusive."),
    t("Каждая смесь поровну учитывает прогноз основной модели и линейной модели logP. Minimol Hybrid использует DualScale. Это дополнительное сравнение.","Each blend averages the base prediction and linear logP prediction with equal weights. Minimol Hybrid uses DualScale. This comparison is exploratory."),
    t("Здесь конкуренты получили только 977 измерений. Для ориентира оставлены исходные модели Minimol, обученные на двух источниках. Условия обучения различаются.","Here the challengers received only 977 measurements. The original Minimol models trained on two sources appear for context. Training inputs differ.")
  ];
  const base=["blend","DualScale","logP"], competitors=["Chemprop-1","RandomForest","ExtraTrees","CatBoost"];
  const ids=[competitors.map(k=>"pooled/"+k),["1","2","3","mean"].map(k=>"pooled/Chemprop-"+k),competitors.map(k=>"half/"+k),[...competitors,"Chemprop-2","Chemprop-3","Chemprop-mean"].map(k=>"only74/"+k)];
  const names={blend:"Minimol Hybrid",DualScale:"Minimol DualScale",logP:t("Линейная logP","Linear logP"),"Chemprop-mean":"Chemprop ×3",RandomForest:"Random Forest"};
  function label(key){
    const id=key.split("/").pop();
    return (names[id]||id.replace("Chemprop-","Chemprop · seed "))+(key.startsWith("half/")?" + logP":"");
  }
  const options=items=>items.map((s,i)=>`<option value="${i}">${s}</option>`).join("");
  panel.innerHTML=`<h2>${t("Как точно модель предсказывает растворимость?","How accurately can we predict solubility?")}</h2>
    <p class="lead">${t("Проверили 5 061 измерение для 4 970 молекул из 726 документов ChEMBL. Эти молекулы и их каркасы исключили из обучения.","We evaluated 5,061 measurements for 4,970 molecules from 726 ChEMBL documents. The molecules and their scaffolds were excluded from training.")}</p>
    <div class="solvControls"><label class="benchPick">${t("Сравнение","Comparison")}<select id="solvTrack">${options(tracks)}</select></label>
    <label class="benchPick">${t("Сортировка","Sort by")}<select id="benchMetric">${options(metrics)}</select></label></div>
    <div id="benchResult" aria-live="polite"></div>
    <p class="hint">${t("Ошибки указаны в log₁₀ мкг/мл. Ошибка в одну единицу означает расхождение в десять раз. Для Minimol Hybrid медианная ошибка соответствует расхождению примерно в 3,1 раза.","Errors are in log₁₀ µg/mL. An error of one unit means a tenfold difference. The median error for Minimol Hybrid corresponds to a factor of about 3.1.")}</p>
    <details class="faq"><summary>${t("Какие различия подтверждены?","Which differences are supported?")}</summary><p>${t("В основном сравнении у гибрида ниже ошибка по документам, чем у Random Forest, ExtraTrees и CatBoost. Разница с Chemprop составила −0,02115. Интервал 98,75% от −0,04443 до +0,00211 включает ноль. Уверенно назвать победителя в этой паре пока нельзя. Учли четыре сравнения и связи между документами. Результат гибрида был известен до обучения конкурентов.","The hybrid had lower document MAE than Random Forest, ExtraTrees and CatBoost in the main comparison. The difference versus Chemprop was −0.02115. The 98.75% interval from −0.04443 to +0.00211 includes zero, leaving this comparison inconclusive. The analysis accounts for four comparisons and linked documents. Hybrid results were known before fitting the challengers.")}</p></details>
    ${report("Solv_Comparators74")}`;
  function draw(){
    const i=+$("#benchMetric").value,j=+$("#solvTrack").value;
    const rows=[...base,...ids[j]].sort((a,b)=>(solv74Scores[a][i]-solv74Scores[b][i])*(i===3?-1:1));
    $("#benchResult").innerHTML=`<strong>${metrics[i]} · ${direction(i)}</strong><p>${help[i]}</p>
      <div class="benchScroll" tabindex="0"><table><thead><tr><th>${t("Модель","Model")}</th>${metrics.map((m,k)=>`<th scope="col" ${k===i?'aria-sort="'+(i===3?'descending':'ascending')+'"':""}>${m}<small>${direction(k)}</small></th>`).join("")}</tr></thead>
      <tbody>${rows.map(k=>`<tr><th scope="row">${label(k)}</th>${solv74Scores[k].map((v,n)=>`<td class="${n===i?"picked":""}">${fmt(v,5)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="hint">${sources[j]}</p>`;
  }
  $("#solvTrack").onchange=$("#benchMetric").onchange=draw;
  draw();
}

// DualScale V2 is a separate replay across the two assay collections.
const dualResults={
  "biogen": {
    "metrics": {
      "v1": {
        "mae": 0.3765271158400544
      },
      "v2": {
        "mae": 0.37973237961823414
      },
      "chemprop": {
        "mae": 0.36400170478635957
      }
    },
    "comparison": {
      "delta": 0.0032052637781797,
      "ci975": [
        -0.007497943749632562,
        0.013606776748996777
      ]
    }
  },
  "transfer": {
    "metrics": {
      "v1": {
        "mae": 0.7094864603827629
      },
      "v2": {
        "mae": 0.7103620012812404
      },
      "chemprop": {
        "mae": 0.6979196880234606
      }
    }
  },
  "replication": {
    "metrics": {
      "v1": {
        "paper_mae": 0.6490084576132188
      },
      "v2": {
        "paper_mae": 0.6512233214351902
      },
      "chemprop": {
        "paper_mae": 0.6599815007135101
      }
    },
    "comparison": {
      "delta": 0.00221486382197146,
      "ci975": [
        -0.002806673775813272,
        0.007406806797701695
      ]
    }
  }
};

function dualBenchmark(panel,report){
  const sets=[
    ["biogen",t("Biogen · pH 6,8","Biogen · pH 6.8"),
      t("373 молекулы. У каждого участника усредняем пять прогнозов. Каждой молекуле даём одинаковый вес.",
        "373 molecules. Average five predictions per model family. Each molecule counts equally.")],
    ["transfer",t("Перенос на ChEMBL · pH 6,8","Transfer to ChEMBL · pH 6.8"),
      t("Те же модели проверили на 976 молекулах из других исследований. После объединения повторных измерений осталось 1 009 пар «молекула и эксперимент».",
        "The same models scored 976 molecules from other studies. Combining replicates left 1,009 molecule and assay pairs.")],
    ["replication",t("ChEMBL · pH 7,4","ChEMBL · pH 7.4"),
      t("5 061 измерение из 726 документов. В каждой смеси участвуют одна сеть и линейная модель logP с равными весами. Для основной оценки каждый документ имеет одинаковый вес.",
        "5,061 measurements from 726 documents. Each blend averages one network and linear logP with equal weights. The primary metric weights documents equally.")]
  ];
  panel.innerHTML=`<h2>${t("Стала ли DualScale точнее?","Did DualScale get more accurate?")}</h2>
    <p class="lead">${t("Вторая версия учитывает окружение на расстоянии четырёх химических связей вместо трёх. На одну сеть приходится 259 138 параметров вместо 211 778. Данные и режим обучения остались прежними.",
      "V2 uses molecular neighborhoods up to four bonds away instead of three. Each network has 259,138 parameters, up from 211,778. Training data and schedule stayed the same.")}</p>
    <label class="benchPick">${t("Набор данных","Dataset")}<select id="dualDataset">${sets.map(([key,label])=>`<option value="${key}">${label}</option>`).join("")}</select></label>
    <div id="benchResult" aria-live="polite"></div>
    <p class="hint">${t("Это повторная проверка на знакомых архивных данных. При разных pH меняются и источники измерений, поэтому по этой таблице нельзя определить влияние одного только pH.",
      "This is a replay on previously examined archives. Sources also differ between pH settings, so these results cannot isolate the effect of pH.")}</p>
    ${report("Solv_Dual_V2")}`;
  function draw(){
    const key=$("#dualDataset").value;
    const d=dualResults[key],blend=key==="replication";
    const metric=blend?"paper_mae":"mae";
    const label=blend?t("MAE по документам","Document MAE"):t("Средняя ошибка MAE","Mean absolute error");
    const rows=["v1","v2","chemprop"].sort((a,b)=>d.metrics[a][metric]-d.metrics[b][metric]);
    const names={v1:"Minimol DualScale V1",v2:"Minimol DualScale V2",chemprop:blend?"Chemprop":"Chemprop-8 Series"};
    const comparison=d.comparison;
    const explanation=comparison?t("Разница MAE между V2 и V1","MAE difference between V2 and V1")+" "+fmt(comparison.delta,5)+". "+
      t("Интервал 97,5%","97.5% interval")+" ["+comparison.ci975.map(v=>fmt(v,5)).join(", ")+ "]. "+
      (comparison.ci975[1]<0?t("У V2 ошибка ниже.","V2 has lower error."):comparison.ci975[0]>0?t("У V1 ошибка ниже.","V1 has lower error."):t("Интервал включает ноль. Явного победителя нет.","The interval includes zero. There is no clear winner.")):
      t("Это дополнительная проверка переноса на другой источник.","This is a secondary check of transfer to another source.");
    $("#benchResult").innerHTML=`<strong>${label} · ${t("Чем меньше, тем лучше","Lower is better")}</strong>
      <p>${sets.find(s=>s[0]===key)[2]}</p>
      ${rows.map(k=>`<div class="benchBar"><span>${names[k]}${blend?" + logP":" ×5"}</span><i style="width:${100*d.metrics[k][metric]/d.metrics[rows[2]][metric]}%"></i><b>${fmt(d.metrics[k][metric],5)}</b></div>`).join("")}
      <p class="hint">${explanation}</p>
      <p class="hint">${t("Ошибка в одну единицу log₁₀ мкг/мл означает расхождение в десять раз.","One unit of error in log₁₀ µg/mL means a tenfold difference.")}</p>`;
  }
  $("#dualDataset").onchange=draw;
  draw();
}

// Only aggregate values from the matched global-split experiment.
const trioMetrics={
  "lipophilicity_astrazeneca": {
    "train": 2460,
    "validation": {
      "rows": 618,
      "molecules": 618,
      "groups": 351,
      "metrics": {
        "single": {
          "mae": 0.4402919793302248,
          "rmse": 0.5962956762247268,
          "spearman": 0.8640666172434902,
          "identity_mae": 0.4402919793302248
        },
        "joint": {
          "mae": 0.4494660296025132,
          "rmse": 0.6038389140328982,
          "spearman": 0.8592997431677701,
          "identity_mae": 0.4494660296025131
        },
        "continued": {
          "mae": 0.4348248291981065,
          "rmse": 0.5907137751555367,
          "spearman": 0.8699684879693556,
          "identity_mae": 0.4348248291981065
        },
        "transfer": {
          "mae": 0.4405570563801392,
          "rmse": 0.5963396484755046,
          "spearman": 0.8657625661655038,
          "identity_mae": 0.4405570563801392
        },
        "chemprop": {
          "mae": 0.4335609003596529,
          "rmse": 0.5852616747462631,
          "spearman": 0.8706087555266507,
          "identity_mae": 0.4335609003596528
        }
      },
      "comparison": {
        "delta": 0.009174050272288377,
        "interval": [
          -0.009899993889590054,
          0.02603589266655736
        ]
      }
    },
    "archive": {
      "rows": 840,
      "molecules": 840,
      "groups": 480,
      "metrics": {
        "single": {
          "mae": 0.4189417375752761,
          "rmse": 0.5593403675169109,
          "spearman": 0.872393242783775,
          "identity_mae": 0.4189417375752761
        },
        "joint": {
          "mae": 0.4251869235096285,
          "rmse": 0.5663739156090332,
          "spearman": 0.8714408532987451,
          "identity_mae": 0.42518692350962856
        },
        "continued": {
          "mae": 0.41368397452389066,
          "rmse": 0.5550924941135439,
          "spearman": 0.8745868798578308,
          "identity_mae": 0.4136839745238907
        },
        "transfer": {
          "mae": 0.41278525938672683,
          "rmse": 0.5566457988088238,
          "spearman": 0.8743497214221989,
          "identity_mae": 0.41278525938672683
        },
        "chemprop": {
          "mae": 0.4295053991214948,
          "rmse": 0.5827199684846903,
          "spearman": 0.8652848876373632,
          "identity_mae": 0.4295053991214948
        }
      },
      "comparison": {
        "delta": 0.006245185934352508,
        "interval": [
          -0.010359802886502045,
          0.022693850476356883
        ]
      }
    }
  },
  "caco2_wang": {
    "train": 519,
    "validation": {
      "rows": 149,
      "molecules": 149,
      "groups": 64,
      "metrics": {
        "single": {
          "mae": 0.38164758152059153,
          "rmse": 0.48809795266231126,
          "spearman": 0.7386167816521061,
          "identity_mae": 0.38164758152059153
        },
        "joint": {
          "mae": 0.3663128419330054,
          "rmse": 0.4614916271471014,
          "spearman": 0.7725678132271069,
          "identity_mae": 0.3663128419330054
        },
        "continued": {
          "mae": 0.3787648649554661,
          "rmse": 0.48076781891449294,
          "spearman": 0.7347821670905015,
          "identity_mae": 0.3787648649554661
        },
        "transfer": {
          "mae": 0.3691246902420116,
          "rmse": 0.46415847142404665,
          "spearman": 0.7780712288278203,
          "identity_mae": 0.3691246902420116
        },
        "chemprop": {
          "mae": 0.37824427207815714,
          "rmse": 0.4837705262932825,
          "spearman": 0.7147257180802551,
          "identity_mae": 0.3782442720781572
        }
      },
      "comparison": {
        "delta": -0.015334739587586133,
        "interval": [
          -0.0569694281325098,
          0.034987770058842856
        ]
      }
    },
    "archive": {
      "rows": 182,
      "molecules": 181,
      "groups": 72,
      "metrics": {
        "single": {
          "mae": 0.2945336124032267,
          "rmse": 0.35149026536082034,
          "spearman": 0.8377122538578802,
          "identity_mae": 0.294966662118346
        },
        "joint": {
          "mae": 0.2749407244027619,
          "rmse": 0.3349150618422992,
          "spearman": 0.8598010445703954,
          "identity_mae": 0.2750820370618558
        },
        "continued": {
          "mae": 0.28994238732975264,
          "rmse": 0.3500726128498841,
          "spearman": 0.8379375479593799,
          "identity_mae": 0.29055163974593917
        },
        "transfer": {
          "mae": 0.27692375267533176,
          "rmse": 0.33912529901306976,
          "spearman": 0.8574583846654216,
          "identity_mae": 0.27741932429930427
        },
        "chemprop": {
          "mae": 0.28783524046534265,
          "rmse": 0.3435422042156042,
          "spearman": 0.8449794839460758,
          "identity_mae": 0.28790638279039604
        }
      },
      "comparison": {
        "delta": -0.01959288800046481,
        "interval": [
          -0.05145716995813591,
          0.016715350094405654
        ]
      }
    }
  },
  "ppbr_az": {
    "train": 636,
    "validation": {
      "rows": 148,
      "molecules": 148,
      "groups": 96,
      "metrics": {
        "single": {
          "mae": 10.426408844425252,
          "rmse": 17.266713515214374,
          "spearman": 0.703844382224801,
          "identity_mae": 10.42640884442525
        },
        "joint": {
          "mae": 9.399246304958822,
          "rmse": 15.275551591620252,
          "spearman": 0.7392882966410513,
          "identity_mae": 9.399246304958822
        },
        "continued": {
          "mae": 10.371197950249945,
          "rmse": 17.042718452805033,
          "spearman": 0.6916029542149764,
          "identity_mae": 10.371197950249945
        },
        "transfer": {
          "mae": 9.56675727185198,
          "rmse": 15.647097510008702,
          "spearman": 0.7292094148026307,
          "identity_mae": 9.56675727185198
        },
        "chemprop": {
          "mae": 10.490927531304772,
          "rmse": 17.345179876921257,
          "spearman": 0.6732933153429574,
          "identity_mae": 10.490927531304772
        }
      },
      "comparison": {
        "delta": -1.027162539466429,
        "interval": [
          -2.17344825808816,
          0.17442989450150848
        ]
      }
    },
    "archive": {
      "rows": 559,
      "molecules": 343,
      "groups": 222,
      "metrics": {
        "single": {
          "mae": 7.634370880748913,
          "rmse": 12.464110841531047,
          "spearman": 0.632385658236508,
          "identity_mae": 7.158329116370171
        },
        "joint": {
          "mae": 6.971897216558515,
          "rmse": 11.15126986460329,
          "spearman": 0.7231943754179061,
          "identity_mae": 6.678503537696714
        },
        "continued": {
          "mae": 7.539385857278811,
          "rmse": 12.039729925203941,
          "spearman": 0.6523072659208209,
          "identity_mae": 7.1298866272941135
        },
        "transfer": {
          "mae": 6.827268853018408,
          "rmse": 11.062766394424743,
          "spearman": 0.7408108191185026,
          "identity_mae": 6.540588674907584
        },
        "chemprop": {
          "mae": 7.560490987594132,
          "rmse": 12.263912520028866,
          "spearman": 0.6403748075269505,
          "identity_mae": 7.099395744063845
        }
      },
      "comparison": {
        "delta": -0.6624736641903989,
        "interval": [
          -1.2313194810087527,
          -0.09119436418660525
        ]
      }
    }
  }
};
function trioBenchmark(panel,report){
  const tasks=[
    ["lipophilicity_astrazeneca",t("Липофильность","Lipophilicity"),"logD"],
    ["caco2_wang",t("Проницаемость Caco-2","Caco-2 permeability"),t("логарифм проницаемости","log permeability")],
    ["ppbr_az",t("Связывание с белками плазмы","Plasma protein binding"),t("процентные пункты","percentage points")]
  ];
  const labels={joint:"Minimol Trio",single:t("Minimol V2 отдельно","Minimol V2 separate"),transfer:t("Trio после дообучения","Trio fine-tuned"),continued:t("V2 после дообучения","V2 fine-tuned"),chemprop:"Chemprop-8"};
  panel.innerHTML=`<h2>${t("Три свойства за один проход","Three properties in one pass")}</h2>
    <p class="lead">${t("Одна сеть Trio с 259 331 параметром даёт три прогноза. У трёх отдельных сетей V2 в сумме 776 835 параметров. В таблице каждая модель усредняет три запуска.",
      "A single Trio network with 259,331 parameters returns three predictions. Three separate V2 networks have 776,835 parameters in total. Each result in the table averages three runs.")}</p>
    <div class="solvControls">
    <label class="benchPick">${t("Свойство","Property")}<select id="trioTask">${tasks.map(([key,label])=>`<option value="${key}">${label}</option>`).join("")}</select></label>
    <label class="benchPick">${t("Набор данных","Split")}<select id="trioSplit"><option value="archive">${t("Архивный тест","Archived test")}</option><option value="validation">${t("Валидация","Validation")}</option></select></label>
    </div>
    <div id="benchResult" aria-live="polite"></div>
    <p class="hint">${t("Для всех участников исключили из обучения 372 строки с совпадениями по молекуле или каркасу с отложенными данными любой из трёх задач. Поэтому числа в других вкладках получены в иных условиях. Дообучение означает ещё восемь эпох на одной задаче.",
      "All methods exclude 372 training rows sharing a parent or scaffold with held-out data in any task. Other tabs therefore use different training conditions. Fine-tuning adds eight epochs on a single task.")}</p>
    <p>${t("На архивном тесте у Trio ошибка MAE ниже, чем у Chemprop-8, для всех трёх свойств. На валидации по logD точнее Chemprop-8. При сравнении Trio с отдельными V2 только для связывания с белками плазмы интервал разницы MAE исключает ноль.",
      "Trio has lower MAE than Chemprop-8 for all three properties on the archived test. Chemprop-8 leads on logD validation. Only for plasma protein binding does the MAE difference interval between Trio and separate V2 networks exclude zero.")}</p>
    ${report("MultiTask_V1")}
    <h3>${t("Проверка на данных другой лаборатории","Testing across laboratories")}</h3>
    <p>${t("На 178 молекулах Biogen Trio снизила среднюю ошибку связывания с белками плазмы человека на 17% относительно Chemprop-8. Модели не дообучали на Biogen. Интервал разницы MAE составил от −3,60 до −1,14 процентного пункта при уровне доверия 98,33%.",
      "Across 178 Biogen molecules, Trio reduced mean absolute error for human plasma protein binding by 17% versus Chemprop-8. No model was fine-tuned on Biogen. The 98.33% interval for the MAE difference was −3.60 to −1.14 percentage points.")}</p>
    <div class="benchScroll" tabindex="0"><table id="trioExternal"><thead><tr><th>${t("Модель","Model")}</th><th>MAE<small>${t("Процентные пункты · меньше лучше","Percentage points · lower is better")}</small></th><th>${t("Спирмен","Spearman")}<small>${t("Больше лучше","Higher is better")}</small></th></tr></thead>
    <tbody>${[["Minimol Trio",11.44944,0.79081],["Chemprop-8",13.80207,0.71099],["Minimol V2",14.09677,0.71413]].map(([name,mae,r])=>`<tr><th scope="row">${name}</th><td>${fmt(mae,3)}</td><td>${fmt(r,3)}</td></tr>`).join("")}</tbody></table></div>
    <h3>${t("Четвёртое свойство · объём распределения","Fourth property · volume of distribution")}</h3>
    <p>${t("На 187 архивных измерениях Lombardo средняя абсолютная ошибка в log₁₀ объёма распределения (л/кг) у Chemprop-8 составила 0,328, у Trio с линейной моделью 0,361, у линейной модели только с дескрипторами 0,424. Меньше лучше. Разница между Trio и Chemprop-8 на этом наборе статистически неубедительна.",
      "On 187 archived Lombardo measurements, mean absolute error in log₁₀ volume of distribution (L/kg) was 0.328 for Chemprop-8, 0.361 for Trio with a linear model and 0.424 for descriptors alone. Lower is better. The difference between Trio and Chemprop-8 on this set is inconclusive.")}</p>
    ${report("Trio_Extension")}`;
  function draw(){
    const task=$("#trioTask").value,split=$("#trioSplit").value;
    const d=trioMetrics[task][split];
    const rows=Object.entries(d.metrics).sort((a,b)=>a[1].mae-b[1].mae);
    const dir=t("Меньше лучше","Lower is better");
    const header=[["MAE",dir],[t("MAE по молекулам","Molecule MAE"),dir],["RMSE",dir],[t("Спирмен","Spearman"),t("Больше лучше","Higher is better")]];
    $("#benchResult").innerHTML=`<strong>MAE · ${tasks.find(row=>row[0]===task)[2]} · ${dir}</strong>
      <p>${t("Измерения","Measurements")} · ${d.rows} &nbsp; ${t("Молекулы","Molecules")} · ${d.molecules}</p>
      <div class="benchScroll" tabindex="0"><table><thead><tr><th>${t("Модель","Model")}</th>${header.map(([name,dir])=>`<th>${name}<small>${dir}</small></th>`).join("")}</tr></thead>
      <tbody>${rows.map(([key,m])=>`<tr><th scope="row">${labels[key]}</th>${["mae","identity_mae","rmse","spearman"].map(k=>`<td class="${k==="mae"?"picked":""}">${fmt(m[k],5)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="hint">${t("В MAE по молекулам каждая структура учитывается с одинаковым весом. Ранжирование по Спирмену показывает, насколько верно модель упорядочивает вещества.","Molecule MAE weights each structure equally. Spearman correlation measures how well predictions rank the compounds.")}</p>`;
  }
  $("#trioTask").onchange=$("#trioSplit").onchange=draw;
  draw();
}

// Matched seven-task study. Intervals are in each endpoint's own units.
const adme7Study={
  "lipophilicity_astrazeneca": {
    "train": 2153,
    "validation": {
      "n": 495,
      "parents": 486,
      "groups": 311,
      "metrics": {
        "adme7": {
          "mae": 0.44535369780856865,
          "rmse": 0.605687447310943,
          "spearman": 0.8098465364586533
        },
        "chemprop": {
          "mae": 0.43158432977496547,
          "rmse": 0.5845071792806239,
          "spearman": 0.8182378334305552
        },
        "trio": {
          "mae": 0.4424592574392027,
          "rmse": 0.6016506919602672,
          "spearman": 0.8069640317535084
        }
      },
      "versus_chemprop": {
        "delta": 0.0137693680336032,
        "interval": [
          -0.017367427857667716,
          0.046992231915215094
        ]
      }
    },
    "archive": {
      "n": 840,
      "parents": 820,
      "groups": 480,
      "metrics": {
        "adme7": {
          "mae": 0.44090204938686206,
          "rmse": 0.5854650866426254,
          "spearman": 0.8641709202383403
        },
        "chemprop": {
          "mae": 0.44172906238413245,
          "rmse": 0.6021393577735139,
          "spearman": 0.858644775385121
        },
        "trio": {
          "mae": 0.42715977759069634,
          "rmse": 0.575116702858203,
          "spearman": 0.867819710128079
        }
      },
      "versus_chemprop": {
        "delta": -0.0008270129972704133,
        "interval": [
          -0.0284495179792216,
          0.02683767667125724
        ]
      }
    }
  },
  "caco2_wang": {
    "train": 462,
    "validation": {
      "n": 90,
      "parents": 82,
      "groups": 55,
      "metrics": {
        "adme7": {
          "mae": 0.43444730256178404,
          "rmse": 0.5389583642376439,
          "spearman": 0.7169433907130625
        },
        "chemprop": {
          "mae": 0.41969494803479473,
          "rmse": 0.5367264041895489,
          "spearman": 0.7117903215060312
        },
        "trio": {
          "mae": 0.4199500211185695,
          "rmse": 0.5239047624863771,
          "spearman": 0.7344523015810419
        }
      },
      "versus_chemprop": {
        "delta": 0.014752354526989336,
        "interval": [
          -0.08102106979133752,
          0.1178982850098761
        ]
      }
    },
    "archive": {
      "n": 182,
      "parents": 138,
      "groups": 72,
      "metrics": {
        "adme7": {
          "mae": 0.32472978614008696,
          "rmse": 0.40524439868229506,
          "spearman": 0.8236762319591432
        },
        "chemprop": {
          "mae": 0.2962434603161053,
          "rmse": 0.3574748917600401,
          "spearman": 0.8466795798198001
        },
        "trio": {
          "mae": 0.31929083870427044,
          "rmse": 0.39164668619269066,
          "spearman": 0.8268223743676953
        }
      },
      "versus_chemprop": {
        "delta": 0.028486325823981647,
        "interval": [
          -0.059849687057891045,
          0.09009980044764729
        ]
      }
    }
  },
  "ppbr_az": {
    "train": 489,
    "validation": {
      "n": 115,
      "parents": 115,
      "groups": 79,
      "metrics": {
        "adme7": {
          "mae": 7.280406550015692,
          "rmse": 11.76860093866077,
          "spearman": 0.6834527988411209
        },
        "chemprop": {
          "mae": 7.682698527984255,
          "rmse": 12.651698666879968,
          "spearman": 0.6354297191496119
        },
        "trio": {
          "mae": 7.387824932181016,
          "rmse": 11.848687642959737,
          "spearman": 0.6615250770166715
        }
      },
      "versus_chemprop": {
        "delta": -0.40229197796856264,
        "interval": [
          -1.2410090195121481,
          0.4003885735608635
        ]
      }
    },
    "archive": {
      "n": 559,
      "parents": 339,
      "groups": 222,
      "metrics": {
        "adme7": {
          "mae": 7.181474381161358,
          "rmse": 11.5142263108859,
          "spearman": 0.645709063147849
        },
        "chemprop": {
          "mae": 7.947983936447126,
          "rmse": 12.818001783337474,
          "spearman": 0.5934275949502471
        },
        "trio": {
          "mae": 7.313143762729,
          "rmse": 11.91078693159563,
          "spearman": 0.6635249351969812
        }
      },
      "versus_chemprop": {
        "delta": -0.7665095552857664,
        "interval": [
          -1.4023087635385107,
          -0.20769237033207869
        ]
      }
    }
  },
  "vdss_lombardo": {
    "train": 475,
    "validation": {
      "n": 109,
      "parents": 109,
      "groups": 91,
      "metrics": {
        "adme7": {
          "mae": 0.41397457718278396,
          "rmse": 0.5817173087728571,
          "spearman": 0.6616435804671981
        },
        "chemprop": {
          "mae": 0.3807706994559967,
          "rmse": 0.5436013466276961,
          "spearman": 0.6845208739977969
        }
      },
      "versus_chemprop": {
        "delta": 0.033203877726787255,
        "interval": [
          -0.018498713148902845,
          0.09152603597528128
        ]
      }
    },
    "archive": {
      "n": 226,
      "parents": 221,
      "groups": 190,
      "metrics": {
        "adme7": {
          "mae": 0.31502124952876276,
          "rmse": 0.4268048176415278,
          "spearman": 0.7023983510837236
        },
        "chemprop": {
          "mae": 0.34494460873683863,
          "rmse": 0.4593337591530835,
          "spearman": 0.663080530769851
        }
      },
      "versus_chemprop": {
        "delta": -0.029923359208075866,
        "interval": [
          -0.06766002007566913,
          0.006706629518801478
        ]
      }
    }
  },
  "half_life_obach": {
    "train": 231,
    "validation": {
      "n": 49,
      "parents": 48,
      "groups": 40,
      "metrics": {
        "adme7": {
          "mae": 0.3868560505221896,
          "rmse": 0.49286104531891073,
          "spearman": 0.5568541651297996
        },
        "chemprop": {
          "mae": 0.38532875957465995,
          "rmse": 0.4878009496346618,
          "spearman": 0.569562137553713
        }
      },
      "versus_chemprop": {
        "delta": 0.0015272909475297664,
        "interval": [
          -0.06539259525755553,
          0.06346789552479064
        ]
      }
    },
    "archive": {
      "n": 135,
      "parents": 132,
      "groups": 104,
      "metrics": {
        "adme7": {
          "mae": 0.3776827076412565,
          "rmse": 0.5031809046745941,
          "spearman": 0.5130971620170427
        },
        "chemprop": {
          "mae": 0.4239936649818871,
          "rmse": 0.5480641287922011,
          "spearman": 0.38495366627008976
        }
      },
      "versus_chemprop": {
        "delta": -0.04631095734063051,
        "interval": [
          -0.1004385365755273,
          0.003040914164322158
        ]
      }
    }
  },
  "clearance_hepatocyte_az": {
    "train": 309,
    "validation": {
      "n": 71,
      "parents": 69,
      "groups": 52,
      "metrics": {
        "adme7": {
          "mae": 0.3912818460874042,
          "rmse": 0.48420008927447644,
          "spearman": 0.5316958351234824
        },
        "chemprop": {
          "mae": 0.4347847149328138,
          "rmse": 0.5427047494345366,
          "spearman": 0.4082925428162219
        }
      },
      "versus_chemprop": {
        "delta": -0.043502868845409666,
        "interval": [
          -0.12324725958007841,
          0.03717516827102817
        ]
      }
    },
    "archive": {
      "n": 243,
      "parents": 201,
      "groups": 147,
      "metrics": {
        "adme7": {
          "mae": 0.4401840521589693,
          "rmse": 0.5461567157943412,
          "spearman": 0.41681030625586263
        },
        "chemprop": {
          "mae": 0.49984580753032165,
          "rmse": 0.6155243292741348,
          "spearman": 0.1925038855636937
        }
      },
      "versus_chemprop": {
        "delta": -0.05966175537135238,
        "interval": [
          -0.12464016617401706,
          0.0012535940343863464
        ]
      }
    }
  },
  "clearance_microsome_az": {
    "train": 431,
    "validation": {
      "n": 81,
      "parents": 79,
      "groups": 57,
      "metrics": {
        "adme7": {
          "mae": 0.3830220656600572,
          "rmse": 0.4815315325125316,
          "spearman": 0.6597341627170994
        },
        "chemprop": {
          "mae": 0.3973724247385442,
          "rmse": 0.5170584419911255,
          "spearman": 0.6115339920507841
        }
      },
      "versus_chemprop": {
        "delta": -0.014350359078487052,
        "interval": [
          -0.11539653188170144,
          0.059960970897338366
        ]
      }
    },
    "archive": {
      "n": 221,
      "parents": 217,
      "groups": 124,
      "metrics": {
        "adme7": {
          "mae": 0.3423145827958538,
          "rmse": 0.4425243695130778,
          "spearman": 0.6444790144450261
        },
        "chemprop": {
          "mae": 0.43088903961853053,
          "rmse": 0.5371633397195056,
          "spearman": 0.45970733225239857
        }
      },
      "versus_chemprop": {
        "delta": -0.08857445682267678,
        "interval": [
          -0.1618673083748708,
          -0.02723507574873791
        ]
      }
    }
  },
  "biogen": {
    "external": {
      "n": 177,
      "parents": 177,
      "groups": 162,
      "metrics": {
        "adme7": {
          "mae": 12.147933828505384,
          "rmse": 20.16229063999454,
          "spearman": 0.7653505328783426
        },
        "chemprop": {
          "mae": 14.013411580936353,
          "rmse": 23.3627628070858,
          "spearman": 0.6995251778071491
        },
        "trio": {
          "mae": 12.084157408710798,
          "rmse": 20.28418055904308,
          "spearman": 0.7758516403821019
        }
      },
      "versus_chemprop": {
        "delta": -1.8654777524309663,
        "interval": [
          -3.03626420912273,
          -0.7425984795306108
        ]
      }
    }
  }
};
function adme7Benchmark(panel,report){
  const names={
    lipophilicity_astrazeneca:t("Липофильность · logD","Lipophilicity · logD"),
    caco2_wang:t("Проницаемость Caco-2 · логарифм","Caco-2 permeability · log"),
    ppbr_az:t("Связывание с белками · п. п.","Protein binding · percentage points"),
    vdss_lombardo:t("Объём распределения · log₁₀","Volume of distribution · log₁₀"),
    half_life_obach:t("Период полувыведения · log₁₀","Half-life · log₁₀"),
    clearance_hepatocyte_az:t("Клиренс в гепатоцитах · log₁₀","Hepatocyte clearance · log₁₀"),
    clearance_microsome_az:t("Клиренс в микросомах · log₁₀","Microsomal clearance · log₁₀"),
    biogen:t("Biogen · связывание с белками · п. п.","Biogen · protein binding · percentage points")
  };
  panel.innerHTML=`<h2>Minimol ADME-7</h2><a class="nanoLink" href="${modelLink('adme7')}">${t("Что означают семь прогнозов","What the seven predictions mean")}</a>
    <p class="lead">${t("Одна сеть с 260 103 параметрами оценивает семь свойств молекулы. Сравниваем средние прогнозы трёх запусков каждой модели. Для каждого свойства обучили отдельный Chemprop-8.","One network with 260,103 parameters estimates seven molecular properties. Each score uses predictions averaged over three runs. We trained a separate Chemprop-8 for each property.")}</p>
    <aside class="sevenGuide">
      <strong>${t("Как читать прогнозы","How to interpret predictions")}</strong>
      <p>${t("Для уксусной кислоты (CC(=O)O) модель предсказала logD −9,51. В обучающих данных значения лежали от −1,48 до 4,50. Такому прогнозу доверять нельзя. Программа предупреждает о выходе за диапазон. Внутри него ошибки тоже возможны.","For acetic acid (CC(=O)O), the model predicted a logD of −9.51. Training values ranged from −1.48 to 4.50. This estimate is unreliable. The CLI flags predictions outside the training range. Predictions inside it can also be wrong.")}</p>
      <details><summary>${t("Запуск на CPU и значения полей","CPU inference and output fields")}</summary>
        <p>${t("Веса поставляются отдельно от сайта. Распакуйте локальный архив minimol-adme7-caco.zip и выполните команды в папке с predict.py на Python 3.12.","Weights are separate from the website. Extract the local minimol-adme7-caco.zip archive and run these commands with Python 3.12 in the folder containing predict.py.")}</p>
        <pre><code>sha256sum -c SHA256SUMS
python -m pip install -r requirements.txt
python predict.py --caco "CC(=O)O"</code></pre>
        <p>${t("В поле caco2_wang хранится средний прогноз трёх сетей. В caco2_hybrid он усреднён с прогнозом ExtraTrees. Оба значения выражены в log₁₀ от проницаемости в см/с. Остальные шесть прогнозов не меняются. Предупреждения выводятся отдельно от JSON.","The caco2_wang value averages three networks. The caco2_hybrid value averages that result with ExtraTrees. Both use log₁₀ of permeability in cm/s. The other six predictions stay unchanged. Warnings appear separately from JSON.")}</p>
      </details>
    </aside>
    <div class="solvControls"><label class="benchPick">${t("Набор данных","Split")}<select id="sevenSplit"><option value="archive">${t("Архив и внешняя проверка","Archive and external test")}</option><option value="validation">${t("Валидация","Validation")}</option></select></label>
    <label class="benchPick">${t("Метрика","Metric")}<select id="sevenMetric"><option value="mae">MAE</option><option value="rmse">RMSE</option><option value="spearman">${t("Спирмен","Spearman")}</option></select></label></div>
    <p>${t("На архивном тесте у ADME-7 ошибка MAE ниже, чем у Chemprop-8, для шести из семи свойств. На валидации — для трёх. Наиболее убедительные результаты получили для связывания с белками и клиренса в микросомах. Для Caco-2 точнее Chemprop-8.",
      "ADME-7 has lower MAE than Chemprop-8 for six of seven properties on the archive and three on validation. The strongest evidence is for protein binding and microsomal clearance. Chemprop-8 leads on Caco-2.")}</p>
    <div id="sevenTable" aria-live="polite"></div>
    <p>${t("У Trio только три свойства. Для сравнения мы обучили её заново. Из обучения всех моделей исключили совпадения с отложенными молекулами и их каркасами по всем семи задачам. Поэтому результаты отличаются от вкладки Trio.","Trio covers three properties. We retrained it for this study. Every model excludes training matches to held-out molecules and scaffolds across all seven tasks. This changes the scores relative to the Trio tab.")}</p>
    ${report("ADME7")}
    <h3>${t("Проверка на новых структурах","Testing on unseen structures")}</h3>
    <div class="solvControls"><label class="benchPick">${t("Проверка","Evaluation")}<select id="sevenCheck">
    <option value="caco2_wang">ExpansionRx · Caco-2 · log₁₀</option><option value="raw">ExpansionRx · Caco-2 · 10⁻⁶ ${t("см/с","cm/s")}</option>
    <option value="lipophilicity_astrazeneca">ExpansionRx · logD</option><option value="cv">${t("Кросс-валидация · 5 частей","Five-fold cross-validation")}</option></select></label></div>
    <div id="sevenDetails" aria-live="polite"></div>
    ${report("ADME7_CV")}`;
  $("#sevenCheck").onchange=()=>renderSevenChecks(names);
  renderSevenChecks(names);
  function draw(){
    const split=$("#sevenSplit").value,metric=$("#sevenMetric").value;
    const rank=metric==="spearman",interval=metric==="mae"&&split==="archive";
    const note=rank?t("Спирмен · чем больше, тем лучше. Показывает, насколько верно модель упорядочивает молекулы.","Spearman · higher is better. Measures how well the model ranks molecules."):
      metric==="mae"?t("MAE · средняя абсолютная ошибка. Чем меньше, тем лучше.","MAE · mean absolute error. Lower is better."):
      t("RMSE · среднеквадратичная ошибка. Чем меньше, тем лучше. Крупные промахи сильнее влияют на результат.","RMSE · root mean squared error. Lower is better. Large errors count more.");
    const rows=Object.entries(adme7Study).map(([key,data])=>{
      const d=data[split]||(split==="archive"&&data.external);
      if(!d)return "";
      const best=(rank?Math.max:Math.min)(...Object.values(d.metrics).map(m=>m[metric]));
      const cells=["adme7","trio","chemprop"].map(model=>{
        const v=d.metrics[model]?.[metric];
        return v==null?"<td>—</td>":`<td class="${v===best?"picked":""}">${fmt(v,4)}</td>`;
      }).join("");
      return `<tr><th scope="row">${names[key]}</th><td>${d.n}</td>${cells}${interval?`<td>[${d.versus_chemprop.interval.map(v=>fmt(v,4)).join("; ")}]</td>`:""}</tr>`;
    }).join("");
    $("#sevenTable").innerHTML=`<strong>${note}</strong><p>${t("Сравнивайте числа в одной строке. У свойств разные шкалы. Лучшее значение выделено.","Compare within each row. Scales differ across properties. The best value is highlighted.")}</p>
      <div class="benchScroll" tabindex="0"><table><thead><tr><th>${t("Свойство","Property")}</th><th>${t("Измерения","Rows")}</th><th>Minimol ADME-7</th><th>Minimol Trio</th><th>Chemprop-8</th>${interval?`<th>${t("Разница MAE · 99,375%","MAE difference · 99.375%")}</th>`:""}</tr></thead><tbody>${rows}</tbody></table></div>
      ${interval?`<p class="hint">${t("Последний столбец показывает интервал для ошибки ADME-7 минус ошибка Chemprop-8. Обе границы ниже нуля говорят в пользу ADME-7. Если интервал включает ноль, уверенного преимущества нет. Biogen проверяет связывание на данных другой лаборатории.","The last column shows the interval for ADME-7 error minus Chemprop-8 error. Two negative bounds favor ADME-7. An interval containing zero is inconclusive. Biogen tests protein binding in a different laboratory.")}</p>`:""}`;
  }
  $("#sevenSplit").onchange=$("#sevenMetric").onchange=draw;
  draw();
}

const sevenChecks={
  "raw": {
    "rows": 2134,
    "groups": 1031,
    "metrics": {
      "adme7": {
        "mae": 8.2255992864571,
        "rmse": 10.589643853398897,
        "spearman": 0.3596904127363899,
        "bias": -0.9923987965293672
      },
      "chem": {
        "mae": 8.402478758181429,
        "rmse": 10.784077828004921,
        "spearman": 0.27649645684841,
        "bias": -1.2475981861655008
      },
      "joint": {
        "mae": 8.258893075841266,
        "rmse": 10.528271301397522,
        "spearman": 0.2999314911846561,
        "bias": -1.7311634476739357
      },
      "trees": {
        "mae": 7.953884295579309,
        "rmse": 10.147081380504375,
        "spearman": 0.366137940424303,
        "bias": -0.4620365041653037
      },
      "blend": {
        "mae": 7.894031520535989,
        "rmse": 10.075325441160672,
        "spearman": 0.3937744914631671,
        "bias": -0.940471842888793
      }
    }
  },
  "caco2_wang": {
    "rows": 2133,
    "groups": 1031,
    "metrics": {
      "adme7": {
        "mae": 0.4197910354366115,
        "rmse": 0.5603781727089473,
        "spearman": 0.36009969173877354,
        "bias": 0.1632398751366702
      },
      "chem": {
        "mae": 0.4268375079585475,
        "rmse": 0.5698211280068685,
        "spearman": 0.2769297680241657,
        "bias": 0.15839422478682383
      },
      "joint": {
        "mae": 0.42766659706382565,
        "rmse": 0.5648785874302723,
        "spearman": 0.2994870361098165,
        "bias": 0.14265822372104797
      },
      "trees": {
        "mae": 0.4113188580111218,
        "rmse": 0.5654546674628977,
        "spearman": 0.3666211073150964,
        "bias": 0.19545341946938302
      },
      "blend": {
        "mae": 0.4099573220865017,
        "rmse": 0.5562454588581166,
        "spearman": 0.39423791205143394,
        "bias": 0.17934664730302666
      }
    },
    "contrasts": {
      "adme7-chem": {
        "delta": -0.007046472521936027,
        "interval": [
          -0.02600124459598742,
          0.00983781650690531
        ]
      },
      "blend-adme7": {
        "delta": -0.009833713350109798,
        "interval": [
          -0.01827793290973087,
          -0.0010808136390895017
        ]
      },
      "blend-chem": {
        "delta": -0.016880185872045823,
        "interval": [
          -0.029800140160284316,
          -0.005247450643222772
        ]
      }
    }
  },
  "lipophilicity_astrazeneca": {
    "rows": 4986,
    "groups": 2238,
    "metrics": {
      "adme7": {
        "mae": 0.5939747495421777,
        "rmse": 0.7806258941346848,
        "spearman": 0.7502002298176363,
        "bias": 0.19533723538451822
      },
      "chem": {
        "mae": 0.6022303404954304,
        "rmse": 0.7948979101438034,
        "spearman": 0.7517618643838708,
        "bias": 0.2412065712746044
      },
      "joint": {
        "mae": 0.5892391168268286,
        "rmse": 0.7746344222302378,
        "spearman": 0.7543543856146203,
        "bias": 0.1634658294484185
      }
    },
    "contrasts": {
      "adme7-chem": {
        "delta": -0.008255590953252798,
        "interval": [
          -0.021961460137419706,
          0.005990949562496783
        ]
      }
    }
  },
  "cv": {
    "lipophilicity_astrazeneca": [
      2153,
      0.5130092005004022,
      0.5266177046548087,
      2
    ],
    "caco2_wang": [
      462,
      0.4334790794314502,
      0.4257421623245356,
      3
    ],
    "ppbr_az": [
      489,
      9.38777160981968,
      9.554815378376306,
      2
    ],
    "vdss_lombardo": [
      475,
      0.382246541696251,
      0.3850488880538703,
      3
    ],
    "half_life_obach": [
      231,
      0.4324347064983112,
      0.4763765577887817,
      4
    ],
    "clearance_hepatocyte_az": [
      309,
      0.45638758065467827,
      0.4676235476350873,
      2
    ],
    "clearance_microsome_az": [
      431,
      0.4205411747902706,
      0.42506101331494184,
      4
    ]
  },
  "blend": 0.4121654174890148
};
function renderSevenChecks(names){
  const key=$("#sevenCheck").value, data=sevenChecks[key];
  const cv=key==="cv", modelNames={adme7:"Minimol ADME-7",chem:"Chemprop-8",trees:"ExtraTrees",blend:"Minimol ADME-7 + ExtraTrees",joint:"Minimol Trio"};
  const note=cv?t("Каждый прогноз получен на молекуле, исключённой из обучения вместе со связанными структурами по всем семи задачам. В каждой из пяти частей модели обучали с одним начальным состоянием. Сравнивайте MAE внутри строки.",
    "Each prediction holds out the molecule and related structures across all seven tasks. Models use one seed per fold. Compare MAE within a row."):
    t("Для внешней проверки использовали открытую обучающую часть ExpansionRx. На ней мы только проверяли модели. Исключили 59 совпадений по молекуле или каркасу.",
    "We used the public training portion of ExpansionRx only for external evaluation, excluding 59 parent or scaffold matches.");
  const heading=cv?[t("Свойство","Property"),t("Строки","Rows"),"Minimol ADME-7","Chemprop-8",t("Части с меньшей MAE у ADME-7","Folds favoring ADME-7")]:
    [t("Модель","Model"),"MAE ↓","RMSE ↓",t("Спирмен ↑","Spearman ↑")];
  const rows=cv?Object.entries(data).map(([k,[n,a,b,w]])=>[names[k],n,fmt(a,4),fmt(b,4),w+" / 5"]):
    Object.entries(data.metrics).sort((a,b)=>a[1].mae-b[1].mae).map(([k,v])=>[modelNames[k],fmt(v.mae,4),fmt(v.rmse,4),fmt(v.spearman,4)]);
  const details=cv?t("Для Caco-2 также проверили смесь ADME-7 и ExtraTrees. Она обошла Chemprop-8 в четырёх частях из пяти. Её MAE — ","For Caco-2 we also tested the ADME-7 and ExtraTrees blend. It beat Chemprop-8 on four folds. Its MAE was ")+fmt(sevenChecks.blend,4)+".":
    key==="raw"?t("Единицы — 10⁻⁶ см/с. Учтено одно нулевое измерение.","Units are 10⁻⁶ cm/s. Includes one zero measurement."):
    key==="caco2_wang"?t("Смесь поровну усредняет ADME-7 и ExtraTrees. MAE на 4% ниже, чем у Chemprop-8. Корреляция Спирмена 0,394 указывает на ограниченную точность ранжирования. Нулевое измерение исключено из логарифмической шкалы.",
    "The equal-weight ADME-7 and ExtraTrees blend has 4% lower MAE than Chemprop-8. Spearman correlation of 0.394 indicates limited ranking accuracy. The log scale excludes one zero measurement."):
    t("У Trio самая низкая MAE. Интервал разницы MAE между ADME-7 и Chemprop-8 включает ноль.","Trio has the lowest MAE. The MAE difference interval between ADME-7 and Chemprop-8 includes zero.");
  $("#sevenDetails").innerHTML=`<p>${note}</p><strong>${cv?t("MAE · меньше лучше","MAE · lower is better"):data.rows+t(" измерений · MAE и RMSE меньше лучше, Спирмен больше лучше"," measurements · lower MAE and RMSE are better, higher Spearman is better")}</strong>
    <div class="benchScroll" tabindex="0"><table><thead><tr>${heading.map(v=>`<th>${v}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([name,...rest])=>`<tr><th scope="row">${name}</th>${rest.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p>${details}</p>`;
}
