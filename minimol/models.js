// RC5 evidence. Each comparison is tied to one named profile and cohort.
const families={
  dna:["ДНК","DNA"],images:["Изображения","Images"],
  molecules:["Молекулы","Molecules"], rna:["РНК","RNA"], proteins:["Белки","Proteins"]
};
const tasks=[
  {
    slug:"solv",id:"aqsoldb-aqueous-logs",name:"Solv",domain:"molecules",
    label:["Растворимость в воде","Aqueous solubility"],
    architecture:"Stereo D-MPNN · 8 RDKit descriptors",
    output:["Растворимость в log₁₀(моль/л). Вход — SMILES.","Solubility in log₁₀(mol/L) from SMILES."],
    rows:[["MAE","Ensemble",.735909,"ExtraTrees",.871198],["MAE","Single",.764329,"ExtraTrees",.871198]],
    note:["Архив AqSolDB, 1 997 примеров. В пакете версия RC5. Отдельный эксперимент с расширенным обучением не заменял эти веса. Условия pH и температуры неоднородны.",
      "AqSolDB archive, 1,997 rows. RC5 weights are included. The expanded training experiment is separate. pH and temperature vary."],
    post:"solv-refit"
  },
  {
    slug:"mrl",id:"rna-mrl-sugimoto",name:"MRL",domain:"rna",
    label:["Загрузка мРНК рибосомами","Mean ribosome load"],
    architecture:"Regional encoder · 16-bin 3-mer maps",
    output:["Оценка MRL транскрипта в шкале Sugimoto.","Transcript MRL on the Sugimoto scale."],
    rows:[["MAE","Ensemble",.672343,"ExtraTrees",.758260]],
    note:["Внутри исследования Sugimoto, 1 340 отложенных примеров. Перенос на PERSIST не подтвердился.",
      "Within the Sugimoto study, 1,340 held-out rows. The model failed to transfer to PERSIST."]
  },
  {
    slug:"megascale",id:"megascale-stability",name:"MegaScale",domain:"proteins",
    label:["Стабильность коротких белков","Short protein stability"],
    architecture:"Ridge + 3 residual networks",
    output:["Оценка ddG в шкале исследования MegaScale.","Dataset-specific MegaScale ddG score."],
    rows:[["MAE","Candidate",.646296,"Ridge",.653952],["Spearman","Candidate",.616950,"Ridge",.622689]],
    note:["22 281 вариант, 14 референсов. Среднее по восьми компонентам. У Ridge выше ранговая корреляция. Интервал разницы MAE включает ноль.",
      "22,281 variants, 14 references. Macro average over eight components. Ridge has higher rank correlation. The MAE difference interval includes zero."]
  },
  {
    slug:"bbb",id:"b3db-joint-bbb-logbb",name:"BBB",domain:"molecules",
    label:["Гематоэнцефалический барьер","Blood–brain barrier"],
    architecture:"Stereo D-MPNN · 2 heads",
    output:["Две оценки B3DB по SMILES — вероятность метки BBB+ и logBB.","B3DB label probability and logBB from SMILES."],
    rows:[["AUROC","Single",.82993,"ExtraTrees",.81382],["Brier","Single",.19145,"ExtraTrees",.18243]],
    note:["Исследовательская модель. На 471 классификационной метке преимущество по AUROC не подтверждено. По Brier лучше ExtraTrees. Клиническая применимость не оценивалась.",
      "Exploratory screen with 471 classification labels. AUROC improvement is unconfirmed. ExtraTrees has lower Brier error. Clinical use was not assessed."]
  },
  {
    slug:"gb1",id:"gb1-wu2016-four-site",name:"GB1",domain:"proteins",
    label:["Ранжирование вариантов GB1","GB1 variant ranking"],
    architecture:"One-hot MLP · rank loss",
    output:["Численный показатель ProteinGym DMS для сравнения вариантов GB1.","A ProteinGym DMS score for comparing GB1 variants."],
    rows:[["Spearman","Single",.674832,"HGB",.59603],["Spearman","Ensemble",.67727,"HGB",.59603]],
    note:["Архив Wu 2016, только четыре позиции GB1. Перенос на другие белки не проверен.",
      "Archived Wu 2016 four-site GB1 assay only. Transfer to other proteins is untested."]
  },
  ...["human","mouse"].map((species,i)=>({
    slug:"stability-"+species,id:"rna-stability-"+species,name:"RNA · "+(i?"Mouse":"Human"),domain:"rna",
    label:i?["Стабильность РНК мыши","Mouse RNA stability"]:["Стабильность РНК человека","Human RNA stability"],
    architecture:"Shared encoder · FiLM · 2 heads",
    output:["Видоспецифичная компонента PC1. Требуется аннотация сплайсинга. Значение не переводится в часы.",
      "Species-specific PC1 score. Requires splice annotations. Values cannot be interpreted as hours."],
    rows:[["MAE","Ensemble",i ? .608382 : .582199,"Separate",i ? .614071 : .591661]],
    note:i?["Saluki, 2 016 отложенных строк. Общая модель двух видов и отдельный ансамбль мыши. Для мыши различие неубедительно.",
      "Saluki, 2,016 held-out rows. Shared model versus mouse-only ensemble. The mouse result remains inconclusive."]:
      ["Saluki, 1 889 отложенных строк. Сравнение с отдельным ансамблем человека. Модели для двух видов используют общие веса.",
       "Saluki, 1,889 held-out rows. Compared with a human-only ensemble. The two species share weights."]
  })),
  ...[
    ["2c9",false,.42287,.35232],["2c9",true,.73803,.73841],
    ["2d6",false,.69205,.65820],["2d6",true,.62235,.65629],
    ["3a4",false,.66546,.62523],["3a4",true,.85722,.83660]
  ].map(([enzyme,inhibition,v,baseline])=>({
    slug:"cyp"+enzyme+(inhibition?"-inhibition":"-substrate"),
    id:"cyp"+enzyme+(inhibition?"_veith":"_substrate_carbonmangels"),
    name:"CYP"+enzyme.toUpperCase()+" · "+(inhibition?"Inhibition":"Substrate"),domain:"molecules",
    label:inhibition?["Ингибирование фермента","Enzyme inhibition"]:["Классификация субстратов","Substrate classification"],
    architecture:"Morgan 2048 + RDKit · gated MLP",
    output:["Вероятность бинарной метки в конкретном исследовании TDC по SMILES. Клинический риск не оценивался.",
      "Source-specific binary label probability from SMILES in the TDC archive. Clinical risk was not assessed."],
    rows:[[enzyme==="3a4"&&!inhibition?"AUROC":"AP","Ensemble",v,"ExtraTrees",baseline]],
    note:enzyme==="2d6"&&inhibition?
      ["На архивном тесте модель уступает ExtraTrees даже после поправки на шесть задач. Скорректированный интервал разницы от −0,07341 до −0,00070.",
       "The model trails ExtraTrees even after six-task adjustment on the archived test. Adjusted difference interval [−0.07341, −0.00070]."]:
      ["Архивный тест TDC. После поправки на шесть задач ни одно улучшение CYP не подтверждено. AP учитывает точность при разных уровнях полноты.",
       "Archived TDC test. No CYP gain survives adjustment across six tasks. AP denotes average precision."]
  }))
];
function taskProfiles(task){return LAB.profiles.filter(p=>p.task_id===task.id)}
function modelLink(slug="",english=en){
  if(siteRoot!==undefined)return siteRoot+(english?"en/":"")+"models/"+(slug?slug+"/":"")+"index.html";
  return "#models"+(slug?"/"+slug:"")+(english?"?lang=en":"");
}
// One entry point per use case. Package status is independent of benchmark rank.
const featuredModels=[
  {slug:"mix",name:"Solv Mix",status:"local",
   title:["Растворимость в воде","Aqueous solubility"],
   question:["Сколько вещества растворится в воде?","How much of a compound dissolves in water?"],
   reason:["Лучшая средняя абсолютная ошибка среди 13 конфигураций на архиве AqSolDB. Отрыв от Chemprop-8 пока неубедителен.","Lowest mean absolute error of 13 configurations on the AqSolDB archive. The lead over Chemprop-8 is inconclusive."]},
  {slug:"adme7",name:"ADME-7",status:"local",
   title:["Семь свойств молекулы","Seven molecular properties"],
   question:["Как вещество всасывается, распределяется и выводится?","How is a compound absorbed, distributed and cleared?"],
   reason:["Один запуск даёт семь оценок по SMILES. На архиве ошибка ниже, чем у Chemprop-8, для шести свойств из семи.","One SMILES input gives seven estimates. Archive MAE was lower than Chemprop-8 on six of seven properties."]},
  {slug:"megascale",name:"MegaScale",status:"rc5",
   title:["Стабильность белка","Protein stability"],
   question:["Как замена аминокислоты меняет стабильность короткого белка?","How does an amino acid substitution affect a short protein’s stability?"],
   reason:["Проверили 22 281 вариант. Средняя ошибка немного ниже, чем у Ridge, но Ridge точнее ранжирует варианты.","Evaluated on 22,281 variants. Mean absolute error was slightly lower than Ridge, but Ridge ranked variants better."]},
  {slug:"mrl",name:"MRL",status:"rc5",
   title:["Рибосомы на мРНК","Ribosome load on mRNA"],
   question:["Сколько рибосом в среднем связано с молекулой мРНК?","How many ribosomes are bound to an mRNA molecule on average?"],
   reason:["Ансамбль точнее ExtraTrees на 1 340 примерах Sugimoto. На данных PERSIST преимущество не подтвердилось.","The ensemble beat ExtraTrees on 1,340 Sugimoto examples. The gain did not transfer to PERSIST."]},
  {slug:"reg",name:"Reg · OwnPair",status:"study",
   title:["Активность фрагментов ДНК","DNA fragment activity"],
   question:["Как различается активность фрагмента ДНК в трёх клеточных линиях?","How does DNA fragment activity vary across three cell lines?"],
   reason:["На данных Gosai средняя абсолютная ошибка на 1,71% ниже, чем у Malinois. По RMSE впереди Malinois.","Mean absolute error was 1.71% lower than Malinois on Gosai. Malinois led on RMSE."]},
  {slug:"cell",name:"Cell · Image + Text",status:"study",
   title:["Тип клетки крови","Blood cell type"],
   question:["К какому классу BloodMNIST относится клетка на снимке?","Which BloodMNIST class does the cell in this image belong to?"],
   reason:["На BloodMNIST модель с подписями верно определила класс в 94,2% случаев. Проверка ограничена классами этого набора.","The image and text model classified 94.2% of BloodMNIST images correctly. Evaluation is limited to this dataset’s classes."]}
];
function featuredCatalog(){
  const pages=[...tasks,...researchStudies];
  return featuredModels.map(m=>({...m,domain:pages.find(p=>p.slug===m.slug).domain}));
}
function packageStatus(key){
  return {local:t("Отдельный пакет для CPU","Separate CPU package"),rc5:t("В составе RC5","Included in RC5"),study:t("Исследовательская версия","Research study")}[key];
}
function featuredCards(){
  return featuredCatalog().map(m=>`<a class="taskCard featuredCard" href="${modelLink(m.slug)}">
    <small>${t(...families[m.domain])}</small><h3>${esc(m.name)}</h3>
    <strong>${t(...m.title)}</strong><span>${t(...m.reason)}</span>
    <div><code>${packageStatus(m.status)}</code></div></a>`).join("");
}

function taskCards(){
  const core=tasks.map(task=>{
    const profiles=taskProfiles(task);
    const search=[task.name,...task.label,...science(task).question,task.id,task.architecture,...profiles.map(p=>p.id),...task.rows.flat()].join(" ").toLowerCase();
    return `<a class="taskCard" data-topic="${task.domain}" data-search="${esc(search)}" href="${modelLink(task.slug)}">
      <small>${t(...families[task.domain])}</small>
      <h3>${esc(task.name)}</h3><span>${t(...task.label)}</span>
      <div>${profiles.map(p=>`<code>${p.id.split("-").pop()} · ${fmt(p.active_parameters,0)}</code>`).join("")}</div></a>`;
  }).join("");
  return studyCards()+core;
}
function showModels(root,slug){
  const current=researchStudies.find(s=>s.slug===slug);
  if(current)return researchPage(root,current);
  if(!slug){
    document.title="Model Hub · Minimol";
    root.innerHTML=`<div class="eyebrow">Minimol / Model Hub</div>
      <h1>${t("Основные модели","Featured models")}</h1>
      <p class="lead">${t("По одной модели для каждой из шести задач. В карточках указано, где проверяли модель и как её можно использовать.","One model for each of six tasks. Each card explains where the model was evaluated and how to use it.")}</p>
      <div class="taskGrid featuredGrid">${featuredCards()}</div>
      <details class="guidePanel" id="fullCatalog">
        <summary><strong>${t("Полный каталог","Full catalog")} · ${tasks.length+researchStudies.length}</strong><span>${t("Поиск по всем моделям, версиям и экспериментам","Search all models, versions and experiments")}</span></summary>
        <div class="catalogBody">
      <div class="blogTools"><select id="topic" aria-label="${t("Область","Domain")}"><option value="">${t("Все области","All domains")}</option>
      ${Object.entries(families).map(([k,v])=>`<option value="${k}">${t(...v)}</option>`).join("")}</select>
      <input id="postSearch" type="search" placeholder="${t("Задача, модель или конкурент","Task, model or competitor")}" aria-label="${t("Поиск модели","Find a model")}"></div>
      <p id="modelCount" aria-live="polite"></p><div id="postList" class="taskGrid">${taskCards()}</div>
        </div>
      </details>
      <div class="packages"></div>
      ${comparisonGuide()}
      <details class="guidePanel">
        <summary><strong>${t("Научный справочник","Scientific guide")}</strong><span>${t("Задачи базового набора и дополнительные исследования","Core tasks and additional studies")}</span></summary>
        ${studyGuide()}
        <section class="studyGuide"><h2>${t("Дополнительные исследования","Additional studies")}</h2>
          ${researchStudies.map(s=>`<details class="studyEntry"><summary><span>${s.name}</span>${esc(t(...s.question))}</summary><div class="science"><p>${esc(t(...s.example))}</p><p>${esc(t(...s.limits))}</p></div><a class="allPosts" href="${modelLink(s.slug)}">${t("Открыть исследование","Read study")} · ${s.name}</a></details>`).join("")}
        </section>
      </details>
      `;
    function filter(){
      const q=$("#postSearch").value.trim().toLowerCase(),topic=$("#topic").value;
      let count=0;
      for(const row of root.querySelectorAll("#postList .taskCard")){
        row.hidden=!!(topic&&row.dataset.topic!==topic)||!row.dataset.search.includes(q);
        if(!row.hidden)count++;
      }
      root.querySelector(".empty").hidden=count>0;
      $("#modelCount").textContent=t("Показано карточек","Cards shown")+" · "+count+" / "+(researchStudies.length+tasks.length);
    }
    $("#postList").insertAdjacentHTML("beforeend",`<p class="empty" role="status" hidden>${t("Нет моделей","No models found")}</p>`);
    $("#topic").onchange=filter;$("#postSearch").oninput=filter;filter();
    return;
  }
  const task=tasks.find(x=>x.slug===slug);
  root.innerHTML=`<a class="back" href="${modelLink()}">Model Hub</a>`;
  if(!task){root.insertAdjacentHTML("beforeend",`<h1>${t("Модель не найдена","Model not found")}</h1>`);return}
  document.title=task.name+" · Minimol";
  const profiles=taskProfiles(task),source=LAB.sources.find(s=>s.id===profiles[0].source_id);
  const title=t(...task.label);
  root.insertAdjacentHTML("beforeend",`<article class="modelSheet">
    <div class="eyebrow">${t(...families[task.domain])} / CPU · RC5</div>
    <h1>${esc(task.name)}</h1><p class="lead">${title}. ${t(...task.output)}</p>
    <div class="architecture">${esc(task.architecture)}</div>
    <h3 class="researchQuestion">${esc(t(...science(task).question))}</h3>
    ${studyBody(task)}
    <h3>${t("Профили","Profiles")}</h3>
    ${profiles.map(p=>`<div class="profileLine"><code>${esc(p.id)}</code><strong>${fmt(p.active_parameters,0)} ${t("параметров","parameters")}</strong></div>`).join("")}
    <h3>${t("Сравнение","Evaluation")}</h3>
    ${task.rows.map(modelComparison).join("")}
    <p>${t(...task.note)}</p>
    ${comparisonGuide()}
    ${task.post?`<a href="${blogLink(task.post)}">${t("Исследование Solv","Solv study")}</a>`:""}
    <p class="hint">${t("Источник","Source")} · ${source?`<a href="${esc(source.source_url)}">${esc(source.title)}</a> · ${esc(source.terms.license)}`:"MegaScale · SOURCE_NOTICE.md"}</p>
    ${task.slug==="solv"?solvExamples():""}
    <h3>${t("Проверить локально","Check locally")}</h3>
    <p>${t("Команды используют тестовые входы из установленного пакета Research Preview. Запускайте из каталога, содержащего minimol-preview.","Run with the examples from the installed Research Preview bundle, from the directory containing minimol-preview.")}</p>
    ${profiles.map(p=>{
      const core=["mrna","stability","cyp"].includes(p.family);
      const path=p.family==="megascale"?"megascale-input.json":"series/minimol-own-extended-v2/"+(core?"core/":"")+"examples/"+p.id+".input.json";
      return `<details class="faq"><summary>${esc(p.id)}</summary><pre><code>R=minimol-preview
"$R/env/bin/minimol-lab" run ${p.id} --install "$R" --input "$R/${path}" --out ${p.id}.json</code></pre></details>`;
    }).join("")}
    <div class="packages"><p class="hint">${t("Веса поставляются отдельно в локальном комплекте RC5.","Weights are supplied separately in the local RC5 kit.")}</p></div>
  </article>`);
}

function solvExamples(){
  return `<h3>${t("Восемь примеров Solv","Eight Solv examples")}</h3>
    <p>${t("Сохранённые прогнозы RC5 для одних и тех же входов. Значения в log₁₀(моль/л). Это демонстрация работы, без экспериментальных меток.","Saved RC5 predictions on identical inputs in log₁₀(mol/L). These examples have no experimental labels.")}</p>
    <table><thead><tr><th>${t("Молекула","Molecule")}</th><th>Single</th><th>Ensemble</th></tr></thead>
    <tbody>${LAB.examples.map(e=>`<tr><th>${esc(e.name)}</th><td>${fmt(e.single)}</td><td>${fmt(e.ensemble)}</td></tr>`).join("")}</tbody></table>`;
}

function higherIsBetter(key){
  return ["within10","AUROC","AP","Spearman","F1","Top-1","Exact","Accuracy"].includes(key);
}
function direction(key){
  return higherIsBetter(key)?t("Чем больше, тем лучше","Higher is better"):t("Чем меньше, тем лучше","Lower is better");
}
function metricDescription(key){
  return t(...{
    F1:["Баланс точности и полноты. Теряем баллы и за пропуски, и за ложные срабатывания.","Balances precision and recall. Misses and false positives both lower the score."],
    "Top-1":["Доля случаев, когда первый вариант совпал с ответом в архиве.","Fraction of first choices matching the archive."],
    Exact:["Доля рисунков с точным совпадением структуры. Пропущенные ответы считаются ошибками.","Fraction of drawings matched exactly. Missing answers count as errors."],
    Accuracy:["Доля изображений, для которых модель правильно назвала класс.","Fraction of images assigned the correct class."],
    Regret:["Сколько полезности в среднем потеряно по сравнению с лучшим вариантом по измерениям.","Mean utility lost relative to the best measured option."],
    MAE:["Средняя величина ошибки. Завышенные и заниженные прогнозы учитываются одинаково.","Average size of the error. Overestimates and underestimates count equally."],
    rmse:["Среднеквадратичная ошибка. Крупные ошибки сильнее влияют на результат, чем при расчёте MAE.","Large errors count more heavily than they do in MAE."],
    group_mae:["Сначала считаем среднюю ошибку для каждого каркаса. Затем усредняем по каркасам, чтобы большие группы не перевешивали маленькие.","We average errors within each scaffold, then give every scaffold equal weight regardless of group size."],
    p90:["У 90% прогнозов ошибка не превышает этого значения. Так можно оценить размер крупных ошибок.","90% of predictions have an error at or below this value. This helps assess large errors."],
    within10:["Доля прогнозов, которые отличаются от измеренной растворимости максимум в 10 раз. Например, 80% означает, что в этот диапазон попали 8 прогнозов из 10.","Share of predictions within a factor of ten of measured solubility. For example, 80% means 8 in 10 predictions fall in this range."],
    AUROC:["Как часто модель ставит случайный положительный пример выше случайного отрицательного. При случайном порядке ожидается 0,5.","How often a random positive example ranks above a random negative one. Random ranking averages 0.5."],
    Brier:["Средний квадрат разницы между прогнозом вероятности и фактическим исходом (0 или 1). Уверенные ошибки особенно заметны.","Average squared difference between the predicted probability and the observed outcome (0 or 1). Confident mistakes cost more."],
    Spearman:["Насколько порядок примеров по прогнозу совпадает с порядком по измерениям. При полном совпадении значение равно 1.","How closely the predicted ranking matches the measured ranking. A perfect match scores 1."],
    AP:["Средняя точность поиска положительных примеров при разной полноте. Высокое значение означает, что положительные примеры чаще оказываются в начале списка.","Average precision across levels of recall. A high score means positive examples tend to appear early in the ranking."]
  }[key]);
}
function modelComparison([metric,m,val,ref,v]){
  const label={Single:t("Одна модель","Single model"),Ensemble:t("Ансамбль","Ensemble"),Candidate:t("Кандидат","Candidate"),Separate:t("Раздельное обучение","Separate training")};
  const own=label[m]||m,other=label[ref]||ref;
  const first=(val>v)===higherIsBetter(metric);
  const number=n=>["Exact","Top-1","Accuracy"].includes(metric)?fmt(n*100,2)+"%":fmt(n,5);
  const leader=val===v?t("Равные значения","Equal scores"):t("По этой метрике впереди","Ahead on this metric")+" · "+(first?"Minimol "+own:other);
  return `<div class="metricBox"><div><b>${metric==="rmse"?"RMSE":metric}</b> · ${direction(metric)}<p>${metricDescription(metric)}</p></div>
    <span>Minimol · ${own}<strong>${number(val)}</strong></span>
    <span>${t("Сравнение","Reference")} · ${other}<strong>${number(v)}</strong></span>
    <small>${leader}</small></div>`;
}
