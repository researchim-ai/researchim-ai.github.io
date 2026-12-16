// Display the recorded studies separately. Each column has its own direction and units.
function benchTabs(){
  const tabs=[
    ["benchmark","MolShift"],["bench-speed",t("Скорость","Efficiency")],
    ["bench-vision","Vision"],["bench-risk",t("Надёжность","Reliability")],
    ["bench-lipo",t("Липофильность","Lipophilicity")],["bench-agents",t("Агенты","Agents")]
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
  const studies={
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
      lead:t("Как вещество распределяется между водой и октанолом? Ridge точнее предсказывает значения logD по MAE. Ансамбль Minimol чуть лучше ранжирует молекулы по Спирмену.","How does a substance partition between water and octanol? Ridge gives lower MAE for logD. The Minimol ensemble ranks molecules slightly better by Spearman correlation."),
      note:t("AstraZeneca, 840 записей архивного теста. Собственное разбиение обучения. Разница MAE ансамбля и Ridge составляет 0,0072. Интервал 95% от −0,0171 до +0,0324 включает ноль. Убедительного победителя по MAE нет.","AstraZeneca, 840 archived test rows. Custom training split. The ensemble minus Ridge MAE difference is 0.0072. Its 95% interval from −0.0171 to +0.0324 includes zero. There is no clear winner by MAE."),
      cols:[["MAE",4],["RMSE",4],[t("Корреляция Спирмена","Spearman correlation"),4,true]],
      rows:[["Ridge",.586879,.772596,.747855],["Minimol "+t("ансамбль","ensemble"),.594071,.792113,.752871],["ExtraTrees",.601433,.784702,.730999]],
      doc:"Lipophilicity_Compact_Pilot_v1"
    }
  };
  const study=studies[key];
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
