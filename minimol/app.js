const $=s=>document.querySelector(s);
const repo="https://github.com/researchim-ai/minimol";
const siteRoot=document.documentElement.dataset.root;
let en=siteRoot!==undefined && document.documentElement.lang==="en", entry=null;
const t=(ru,eng)=>en?eng:ru;
const fmt=(n,d=4)=>Number(n).toLocaleString(en?"en-US":"ru-RU",{minimumFractionDigits:d,maximumFractionDigits:d});
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const gh='<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.4.7-4.1-1.4-4.1-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.4-5.5-6A4.7 4.7 0 0 1 5.5 8.5a4.4 4.4 0 0 1 .1-3.3s1-.3 3.3 1.2a11.7 11.7 0 0 1 6.1 0c2.3-1.5 3.3-1.2 3.3-1.2a4.4 4.4 0 0 1 .1 3.3 4.7 4.7 0 0 1 1.3 3.3c0 4.6-2.8 5.6-5.5 6 .5.4.9 1.1.9 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5"/></svg>';
function page(){
  document.documentElement.lang=en?"en":"ru";
  $("#app").innerHTML=`
    <header id="top"><div class="wrap head">
      <a class="brand" href="#top"><img src="${siteRoot||""}mark.svg" alt="" width="21" height="21">Minimol</a>
      <nav><a id="modelsLink" href="${modelLink()}">${t("Модели","Models")}</a><a href="#bench-overview">${t("Бенчмарки","Benchmarks")}</a><a href="#catalog">${t("Каталог","Catalog")}</a><a id="blogLink" href="${blogLink()}">${t("Блог","Blog")}</a><a href="#start">${t("Как начать","Get started")}</a></nav>
      <div class="tools"><button id="lang" title="Русский / English">${en?"RU":"EN"}</button><a class="git" href="${repo}">${gh} GitHub</a></div>
    </div></header>
    <main id="home">
    <div class="wrap hero">
      <div class="intro">
        <div class="eyebrow"><i></i> Research preview &nbsp; / &nbsp; v1</div>
        <h1>${t('Малые модели <br>для молекул <br><em>и биологии</em>','Small models <br>for molecules <br><em>and biology</em>')}</h1>
        <p>${t('Локальная лаборатория для исследователей и ИИ-агентов. От данных и обучения до сравнения моделей на одних и тех же примерах.','A local lab for researchers and AI agents. Explore datasets, train compact models and compare them on the same examples.')}</p>
        <div class="buttons"><a class="primary" href="${modelLink()}">${t("Основные модели","Featured models")}</a><a class="secondary" href="#start">${t("Быстрый старт","Quickstart")}</a></div>
      </div>
      <section class="finder" aria-labelledby="finderTitle">
        <h2 id="finderTitle">${t("Сравнить модели","Compare models")}</h2>
        <div class="studies" id="subjects" role="group" aria-labelledby="finderTitle"></div>
        <div id="benchPreview" aria-live="polite"></div>
        <a class="nanoLink" data-bench-link href="#bench-mix">${t("Открыть подробное сравнение","View full comparison")}</a>
      </section>
    </div>
    <div class="stats wrap">${[[featuredModels.length,t("основных моделей","featured models")],[25,t("профилей CPU в RC5","RC5 CPU profiles")],[58,t("источников данных","data sources")],[32,t("конфигураций MolShift","MolShift methods")]].map(([v,n])=>`<div><b>${v}</b><span>${n}</span></div>`).join("")}</div>
    <section class="wrap block" id="benchmark">
      <div class="eyebrow">01 &nbsp; / &nbsp; ${t("Бенчмарки","Benchmarks")}</div>
      ${benchTabs()}<div id="otherBench" hidden></div><div id="molshiftPanel">
      <h2>${t("Растворимость новых молекул","Solubility of new molecules")} <sup>MolShift v1</sup></h2>
      <p class="lead">${t("Насколько точно модели предсказывают растворимость вещества в воде? Сравните 32 метода на одних и тех же молекулах из AqSolDB.","How accurately can models predict how much of a substance dissolves in water? Compare 32 methods on the same molecules from AqSolDB.")}</p>
      <a class="nanoLink" href="#nano">${t("Solv Nano · скорость и надёжность","Solv Nano · speed and reliability")}</a>
      <div class="studies" role="group" aria-label="${t('Сравнение','Comparison')}">
        <button id="extended" aria-pressed="true">${t("32 метода","32 methods")}</button>
        <button id="original" aria-pressed="false">${t("Архив · 28 методов","Original 28 methods")}</button>
        <button id="blends" aria-pressed="false">${t("Сети и смеси с ET-wide","Networks and ET-wide blends")}</button>
        <button id="repeat" aria-pressed="false">${t("5 архитектур · по 3 запуска","5 architectures · 3 runs each")}</button>
      </div>
      <div class="filters">
        <label>${t("Что проверяем","Evaluation set")}<select id="track"><option value="scaffold">${t("Новые молекулярные каркасы","Unseen scaffolds · 5 folds")}</option><option value="high_mass">${t("Группы с большой массой","High-mass groups")}</option></select></label>
        <label>${t("Какие молекулы показать","Molecules to include")}<select id="slice"><option value="all">${t("Все молекулы","All molecules")}</option><option value="distant">${t("Мало похожие на обучающие","Low similarity to training data")}</option></select></label>
        <label hidden>${t("Какие прогнозы берём","Predictions")}<select id="runChoice"><option value="all">${t("3 сети + ET-wide","3 networks + ET-wide")}</option><option value="graph">${t("3 сети без леса","3 networks without forest")}</option>${LAB.blendSeeds.map((seed,i)=>`<option value="${i}">${t("Сеть + ET-wide","Network + ET-wide")} · seed ${seed}</option>`).join("")}</select></label>
        <label>${t("Как сравниваем","Rank by")}<select id="metric">${Object.entries(boardMetrics()).map(([key,name])=>`<option value="${key}">${name}</option>`).join("")}</select></label>
      </div>
      <div class="board"><div class="metricGuide" aria-live="polite"><strong id="direction"></strong><p id="hint"></p></div><div id="meta"></div><div class="boardTools"><label><input id="ownMethods" type="checkbox"> ${t("Только MiniMol и смеси с MiniMol","Only MiniMol and its blends")}</label><span id="rankInfo"></span></div><div id="rows" aria-live="polite"></div><button id="expand"></button><p id="finding" aria-live="polite"></p>
        <div class="studyLinks"><a href="${modelLink("solv")}">${t("Как работает Solv","How Solv works")}</a><a href="${blogLink("molshift")}">${t("Разбор эксперимента","Study details")}</a></div>
      </div>
      <div class="buttons"><label class="secondary file">${t("Сравнить свой результат","Compare your result")}<input id="upload" type="file" accept=".json,application/json"></label><button class="secondary" id="csv">${t("Скачать таблицу","Download scores")}</button><button id="remove" hidden>${t("Убрать результат","Remove result")}</button></div>
      <p id="status" role="status"></p>
      <details class="faq"><summary>${t("Как читать результаты","How to read this board")}</summary><p>${t("Для предварительной оценки взяли 4 897 записей из обучающей части AqSolDB. В первом режиме молекулы разделили на пять частей по строению. Каждую часть проверили на моделях, обученных на остальных четырёх. Во втором режиме для проверки отложили группы с наибольшей медианной молекулярной массой. Отдельные молекулы могут весить меньше 500 Да. Наборы пересекаются. Фильтр «Мало похожие» оставляет молекулы, у которых сходство по Танимото с любым обучающим примером ниже 0,40.","Development benchmark on 4,897 TRAIN rows. The first protocol splits scaffold groups across five folds. The second holds out groups with the highest median molecular weight. Individual queries can weigh below 500 Da. Protocols share rows. Distant queries have maximum training Tanimoto similarity below 0.40.")}</p><p>${t("Hybrid объединяет Solv-graph и ET-wide поровну. Суффикс +ET обозначает такую же смесь с лесом. Варианты SVR и Ridge используют замороженные представления. В режиме «5 архитектур» для каждой архитектуры усреднили ошибки трёх запусков. ChemBERTa, MoLFormer и Uni-Mol дообучали целиком. Восемь дополнительных признаков получили только Solv и Chemprop-8.","Hybrid averages Solv-graph and ET-wide. +ET uses the same forest blend. Encoder SVR and Ridge probes use frozen representations. The five-architecture comparison averages errors over three runs per architecture. ChemBERTa, MoLFormer and Uni-Mol were fully fine-tuned. Only Solv and Chemprop-8 received eight extra features.")}</p></details>
    </div></section>
    ${nanoPanel()}
    <section class="wrap block" id="catalog">
      <div class="eyebrow">02 &nbsp; / &nbsp; Research Lab</div>
      <h2>${t("Каталог лаборатории","Lab catalog")}</h2>
      <p class="lead">${t("Молекулярные свойства, белки, РНК и научные изображения. Откройте запись, чтобы увидеть параметры модели или путь к данным и условия источника.","Molecular properties, proteins, RNA and scientific images. Open a record for model details or data paths and source terms.")}</p>
      <a class="allPosts" href="${modelLink()}">Model Hub</a>
      <div class="workflows">
        <div><h3>${t('Изучить данные','Explore data')}</h3>${t('Найдите источник по названию, типу данных или лицензии. В каталоге указаны локальные пути. Сами наборы хранятся отдельно.','Find a source by name, domain or license. The catalog lists local paths. Datasets are stored separately.')}<code>minimol-lab data --root . show tdc.solubility_aqsoldb</code></div>
        <div><h3>${t('Обучить модель','Train a model')}</h3>${t('Демо обучает три модели на синтетических метках и проверяет повторный запуск. Для своих измерений используйте workflow с CSV.','The demo fits three models on synthetic labels and verifies replay. Use the CSV workflow for your own measurements.')}<code>minimol-lab demo --out first-experiment</code></div>
        <div><h3>${t('Запустить прогноз','Run predictions')}</h3>${t('В установленном CPU-пакете выберите профиль. Передайте JSON с входными данными и сохраните ответы для анализа агентом.','Choose an installed CPU profile. Supply inputs as JSON and save predictions for an agent to analyze.')}<code>minimol-lab run solv-ensemble --install minimol-preview --input input.json --out result.json</code></div>
      </div>
      <p class="hint">${t('Команды для установленного локального Research Lab. Обучающие данные хранятся отдельно.','Commands require a local Research Lab installation. Training data is stored separately.')}</p>
      <div class="catalogTools"><div><button id="profiles">${t("Профили","Profiles")} · 25</button><button id="sources">${t("Источники","Sources")} · 58</button></div><input id="search" type="search" placeholder="${t('Поиск по каталогу','Search catalog')}" aria-label="${t('Поиск','Search')}"></div>
      <div id="matches"></div><button id="more"></button>
    </section>
    <section class="wrap block" id="notes"><div class="eyebrow">03 &nbsp; / &nbsp; Minimol Blog</div>
      <h2>${t("Блог лаборатории","Lab blog")}</h2>
      ${postList(posts.slice(0,2))}
      <a class="allPosts" href="${blogLink()}">${t("Все публикации","All posts")}</a>
    </section>
    <section class="wrap block" id="start"><div class="eyebrow">04 &nbsp; / &nbsp; Quickstart</div>
      <h2>${t('Попробуйте модели на CPU','Try the models on CPU')}</h2>
      <p class="lead">${t('Если у вас есть локальный архив minimol-featured.zip, распакуйте его и установите пакет по инструкции в README. Из папки с README запустите Studio и откройте в браузере адрес 127.0.0.1:8765.','If you have the local minimol-featured.zip archive, unpack it and follow its README to install the package. Run Studio from the README folder and open 127.0.0.1:8765 in a browser.')}</p>
      <pre><code>python -m minimol.featured --models models serve</code></pre>
      <p>${t('В Studio доступны Solv Mix, ADME-7, MegaScale и MRL. На этом сайте показаны результаты экспериментов. Файлы моделей хранятся отдельно.','Studio includes Solv Mix, ADME-7, MegaScale and MRL. This site displays experiment results. Model files are stored separately.')}</p>
      <h2>${t("Свой эксперимент","Run an experiment")}</h2>
      <p class="lead">${t('В окружении проекта из корня репозитория подготовьте разбиения. Положите <a href="https://dataverse.harvard.edu/api/access/datafile/4426004">архив TDC</a> в data/raw/tdc_admet/admet_group.zip. Используйте новые каталоги для каждого запуска.','Use the project environment from the repository root. Save the <a href="https://dataverse.harvard.edu/api/access/datafile/4426004">TDC archive</a> as data/raw/tdc_admet/admet_group.zip. Use fresh output directories.')}</p>
      <pre><code>python -m pip install -e ".[chem]"
export PYTHONPATH=src
ZIP=data/raw/tdc_admet/admet_group.zip
python scripts/molshift_v1.py --prepare --archive "$ZIP" --out artifacts/folds</code></pre>
      <p>${t('Обучите метод заново внутри каждого фолда, используя только его train.csv. Для query.csv сохраните по одному конечному числу на ID. Объедините прогнозы каждого протокола в artifacts/entry/scaffold.csv и artifacts/entry/high_mass.csv с колонками id,prediction. Изолируйте фолды, чтобы ответы из соседних разбиений не попали в обучение.','Fit separately inside each fold using only its train.csv. Predict one finite value per query.csv ID. Combine each protocol into artifacts/entry/scaffold.csv and artifacts/entry/high_mass.csv with columns id,prediction. Isolate folds to avoid leaking answers across partitions.')}</p>
      <pre><code>python scripts/molshift_v1.py --archive "$ZIP" --out artifacts/reference
python scripts/molshift_risk_v1.py --reference artifacts/reference --entry artifacts/entry --out artifacts/result.json</code></pre>
      <p>${t('Откройте result.json кнопкой «Сравнить свой результат» в <a href="#benchmark">MolShift</a>. Файл обрабатывается в браузере. Проверяется структура отчёта и разбиение. Изоляцию обучения участник обеспечивает сам.','Open result.json with “Compare your result” in <a href="#benchmark">MolShift</a>. Processing stays in your browser. The report format and split fingerprint are checked. Participants are responsible for training isolation.')}</p>
    </section></main>
    <main class="wrap" id="journal" hidden></main>
    <footer><div class="wrap"><a href="#top">Minimol</a><span>Research preview · Apache-2.0 code</span><a href="${repo}">GitHub</a></div></footer>`;
  $("#lang").onclick=()=>{
    if(siteRoot!==undefined) location.href=siteRoot+(en?"":"en/")+"index.html"+location.hash;
    else if (blogRoute()) location.hash=(blogRoute().models?modelLink:blogLink)(blogRoute().slug,!en);
    else {
      const current=$("#benchExperiment").value;
      en=!en;
      page();
      if(current&&(!location.hash||location.hash==="#top"))selectBenchmark(benchHref(current));
    }
  };
  setupBenchPreview();
  board();catalog();setupNano();selectBenchmark();
}
function checkEntry(data){
  if(data?.schema!=="molshift_entry_v1")throw Error();
  for(const [name,parts] of Object.entries(LAB.board)){
    for(const [part,ref] of Object.entries(parts)){
      const row=data.tasks[name][part],s=row.scores;
      if(row.fingerprint!==ref.fingerprint||s.within10>1||s.rmse+1e-10<s.mae)throw Error();
      for(const key of Object.keys(ref.scores.Hybrid))if(!Number.isFinite(s[key])||s[key]<0)throw Error();
    }
  }
  return data.tasks;
}
function boardMetrics(){
  return {
    mae:t("Средняя ошибка (MAE)","Mean absolute error (MAE)"),
    rmse:t("Ошибка RMSE","Root mean square error (RMSE)"),
    group_mae:t("MAE по группам","Group MAE"),
    p90:t("90-й процентиль ошибки (P90)","90th percentile error (P90)"),
    within10:t("В пределах 10 раз, %","Within a factor of ten, %")
  };
}
function miniMolMethods(){
  return new Map([
    ["MultiScale V2",t("MiniMol · одна сеть","MiniMol · single network")],
    ["SizeRobust",t("MiniMol · одна сеть","MiniMol · single network")],
    ["MultiScale V2+ET","MiniMol · 50% MultiScale V2 + 50% ET-wide"],
    ["SizeRobust+ET","MiniMol · 50% SizeRobust + 50% ET-wide"],
    ["Solv-graph",t("MiniMol · графовая сеть","MiniMol · graph network")],
    ["Hybrid",t("Смесь с MiniMol · 50% Solv + 50% ET-wide","MiniMol blend · 50% Solv + 50% ET-wide")],
    ["Minimol-Kernel",t("MiniMol · ядерный метод","MiniMol · kernel method")],
    ["Tiny",t("MiniMol · компактная сеть","MiniMol · compact network")],
    ["Tiny-3",t("MiniMol · ансамбль из 3 сетей","MiniMol · 3-network ensemble")]
  ]);
}
function board(){
  let expanded=false,repeated=false,blends=false,extended=true;
  function show(){
    const a=$("#track").value,b=repeated?"all":$("#slice").value,k=repeated||blends?"mae":$("#metric").value;
    const run=$("#runChoice").value,raw=blends&&run==="graph",single=blends&&!raw&&run!=="all";
    const blendLabel=raw?t("3 сети","3 networks"):single?"seed "+LAB.blendSeeds[run]:t("3 сети + ET-wide","3 networks + ET-wide");
    const methods=miniMolMethods();
    if(blends)for(const graph of ["Solv-graph","MultiScale V2","SizeRobust"])methods.set(graph+"+ET","MiniMol · "+blendLabel);
    const extension=LAB.blends[a][b].seed11;
    const r=LAB.board[a][b],scores=repeated
      ?Object.entries(LAB.stability[a]).map(([m,mae])=>[m,{mae}])
      :Object.entries(blends?LAB.blends[a][b].scores:extended?{...r.scores,...extension.scores}:r.scores);
    if(raw)for(const row of scores){
      const v=row[1];
      row[1]={mae:v.graph_mae,...v.graph_comparison};
    }
    if(single)for(const row of scores){
      const v=row[1];
      row[1]={mae:v.seed_mae[run],...v.seed_comparisons?.[run]};
    }
    const mine=t("Мой результат","Local entry"),onlyOwn=$("#ownMethods").checked;
    if(entry&&!repeated&&!blends)scores.push([mine,entry[a][b].scores]);
    const higher=higherIsBetter(k);
    scores.sort((x,y)=>(x[1][k]-y[1][k])*(higher?-1:1));
    const max=higher?1:Math.max(...scores.map(s=>s[1][k]));
    $("#meta").textContent=t("Записей","Rows")+" "+fmt(r.rows,0)+"  /  "+t("Групп","Groups")+" "+fmt(r.groups,0)+"  /  AqSolDB · "+t("предварительная оценка","development data");
    $("#rankInfo").textContent=onlyOwn?t("Места в общем рейтинге","Overall ranks"):t("По порядку от лучшего результата","Best results first");
    $("#rows").innerHTML=scores.map(([m,v],i)=>{
      if(onlyOwn?!methods.has(m):(!expanded && i>=7 && m!==mine))return "";
      const note=methods.get(m)||(blends?blendLabel:"")||(m.endsWith("+ET")?t("Смесь с ET-wide","Blend with ET-wide"):"");
      return `<div class="row ${methods.has(m)?'ours':m===mine?'mine':''}"><small>${String(i+1).padStart(2,'0')}</small><span>${esc(raw?m.slice(0,-3):m)}${note?`<em>${note}</em>`:""}</span><div aria-hidden="true"><i style="width:${max?v[k]/max*100:0}%"></i></div><b>${higher?fmt(v[k]*100,1)+'%':fmt(v[k])}</b></div>`;
    }).join("");
    $("#expand").hidden=onlyOwn||scores.length<=7;
    $("#expand").textContent=expanded?t("Свернуть −","Show less −"):t("Показать все","Show all")+" ("+scores.length+") +";
    $("#remove").hidden=!entry||repeated||blends;
    $("#direction").textContent=boardMetrics()[k]+" · "+direction(k);
    const finding=$("#finding");
    finding.textContent="";
    if(blends){
      finding.textContent=t("Разница MAE относительно Chemprop-8+ET с 95%-м интервалом по группам. Отрицательная разница в пользу MiniMol. Если интервал включает ноль, преимущество не доказано. ","MAE difference vs Chemprop-8+ET with a 95% group bootstrap interval. Negative values favor MiniMol. Intervals spanning zero are inconclusive. ")+scores.filter(([m])=>methods.has(m)).map(([m,v])=>m+" "+fmt(v.delta_mae,5)+" ["+v.ci95.map(x=>fmt(x,5)).join(" … ")+"]").join(" · ");
    }else if(repeated){
      finding.textContent=a==="scaffold"
        ?t("На новых каркасах Solv опередила Chemprop-8 во всех трёх запусках.","On unseen scaffolds Solv beat Chemprop-8 in all three runs.")
        :t("На группах с большой массой Chemprop-8 опередила Solv во всех трёх запусках.","On high-mass groups Chemprop-8 beat Solv in all three runs.");
    }else if(extended&&k==="mae"){
      const leader=scores.find(([m])=>methods.has(m))[0];
      const delta=extension.vs_chemprop_et[leader];
      if(delta){
        const [lo,hi]=delta.ci95;
        finding.textContent=leader+t(" по сравнению с Chemprop-8+ET. Разница MAE "," vs Chemprop-8+ET. MAE difference ")+fmt(delta.delta_mae,5)+t(". 95%-й интервал от ",". 95% interval from ")+fmt(lo,5)+t(" до "," to ")+fmt(hi,5)+(lo<=0&&hi>=0?t(". Интервал включает ноль. Уверенно назвать победителя нельзя.",". The interval includes zero. The lead is inconclusive."):t(". Оценка предварительная, без поправки на выбор модели.",". Exploratory comparison without adjustment for model selection."));
      }
    }else if(k==="mae"&&b==="all"){
      const gap=r.scores.Hybrid.mae-r.scores["Chemprop-8+ET"].mae;
      const interval=a==="scaffold"?[-.00866,.00940]:[-.01146,.03894];
      finding.textContent=t("У Hybrid ошибка выше, чем у Chemprop-8+ET, на ","Hybrid has higher error than Chemprop-8+ET by ")+fmt(gap,5)+t(". 95%-й интервал разницы от ",". The 95% interval runs from ")+fmt(interval[0],5)+t(" до "," to ")+fmt(interval[1],5)+t(". Он включает ноль, поэтому уверенно назвать победителя нельзя.",". It includes zero, so the comparison is inconclusive.");
    }
    if(raw)finding.textContent=finding.textContent.replaceAll("+ET","");
    finding.hidden=!finding.textContent;
    $("#hint").textContent=metricDescription(k==="mae"?"MAE":k)+(higher?"":t(" Ошибка в 1 единицу logS означает расхождение в 10 раз."," An error of 1 logS unit means a tenfold difference."))+(repeated?t(" Для каждой модели показана средняя ошибка трёх отдельных запусков."," Each score averages the errors of three separate runs."):"");
    if(extended)$("#hint").textContent+=t(" К исходным 28 методам добавили MultiScale V2 и SizeRobust с лесом и без него. Для этих сетей и Chemprop-8 взят один запуск с seed 11. В смесях +ET общий лес даёт половину прогноза."," The original 28 methods now include four additional entries, MultiScale V2 and SizeRobust with and without the forest. These networks and Chemprop-8 use one run with seed 11. The same ET-wide forest contributes half of each +ET prediction.");
    if(raw)$("#hint").textContent+=t(" Для каждой архитектуры усреднили прогнозы трёх запусков без ET-wide. SizeRobust ограничивает вклад крайних значений признаков, связанных с размером молекулы."," Three runs per architecture, averaged without ET-wide. SizeRobust limits the contribution of extreme size-related features.");
    else if(single)$("#hint").textContent+=t(" У каждой сети один запуск с одинаковым seed. Половину прогноза даёт сеть, вторую половину — общий лес ET-wide. Для исходной таблицы использовали seed 11."," One run per network using the same seed. Each prediction mixes equal parts network and the same ET-wide forest. The original table used seed 11.");
    else if(blends)$("#hint").textContent+=t(" Сначала усреднили прогнозы трёх сетей одной архитектуры. Затем смешали их поровну с прогнозом одного и того же леса ET-wide. Это отдельное сравнение на обучающей части AqSolDB."," We averaged three runs of each network, then mixed the result 50/50 with the same ET-wide forest. This is a separate comparison on the training portion of AqSolDB.");
    $("#csv").onclick=()=>{
      const keys=blends||repeated?["mae"]:Object.keys(r.scores.Hybrid);
      const csv=[["method","split","subset","rows",...(raw?["ensemble_mae_3_networks"]:single?["mae_seed_"+LAB.blendSeeds[run]+"_50pct_ET"]:blends?["ensemble_mae_3_runs_50pct_ET"]:repeated?["mean_mae_3_runs"]:keys)],...scores.filter(([m])=>!onlyOwn||methods.has(m)).map(([m,v])=>[raw?m.slice(0,-3):m,a,b,r.rows,...keys.map(key=>v[key])])].map(row=>row.join(",")).join("\n");
      const link=document.createElement("a");link.download="molshift-"+(raw?"networks-":single?"blend-"+LAB.blendSeeds[run]+"-":blends?"ensembles-":repeated?"3runs-":extended?"32-":"28-")+a+"-"+b+".csv";
      link.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    };
  }
  function selectStudy(mode){
    extended=mode==="extended";
    repeated=mode==="repeat";
    blends=mode==="blends";
    expanded=false;
    for(const id of modes)$("#"+id).setAttribute("aria-pressed",id===mode);
    for(const id of ["#metric","#upload"])$(id).closest("label").hidden=repeated||blends;
    $("#runChoice").closest("label").hidden=!blends;
    $("#slice").closest("label").hidden=repeated;
    $("#status").hidden=repeated||blends;
    show();
  }
  const modes=["extended","original","repeat","blends"];
  for(const id of modes)$("#"+id).onclick=()=>selectStudy(id);
  for(const s of document.querySelectorAll(".filters select,#ownMethods"))s.onchange=show;
  $("#expand").onclick=()=>{expanded=!expanded;show()};
  $("#remove").onclick=()=>{entry=null;$("#status").textContent="";show()};
  $("#upload").onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{
      if(f.size>100000)throw Error();
      entry=checkEntry(JSON.parse(await f.text()));
      $("#status").textContent=t("Локальная запись участника. Независимая проверка не проводилась.","Local submission. Not independently verified.");
    }catch{
      entry=null;
      $("#status").textContent=t("Нужен result.json из быстрого старта для этих разбиений.","Expected result.json for these splits from the quickstart.");
    }
    e.target.value="";show();
  };
  show();
}
function catalog(){
  let sources=false,limit=6;
  function draw(){
    const q=$("#search").value.trim().toLowerCase();
    const rows=(sources?LAB.sources:LAB.profiles).filter(r=>JSON.stringify(r).toLowerCase().includes(q));
    $("#profiles").setAttribute("aria-pressed",!sources);$("#sources").setAttribute("aria-pressed",sources);
    $("#matches").innerHTML=rows.slice(0,limit).map(r=>`<details class="record"><summary><strong>${esc(sources?r.title:r.id)}</strong><small>${esc(sources?r.domain:r.family)}</small></summary>${sources?
      `<a href="${esc(r.source_url)}">${esc(r.id)}</a><p>${esc(r.terms.license)} · ${esc(r.terms.recorded_status)}</p><p>${esc(r.citation)}</p>${r.assets.map(a=>'<code>'+esc(a.path)+'</code>').join('')}`:
      `<p>${esc(r.task_id)} · ${fmt(r.active_parameters,0)} ${t("параметров","parameters")} · ${esc(typeof r.units==="string"?r.units:Object.values(r.units).join(" / "))}</p><p>${esc(r.limitations)}</p><code>${esc(r.source_id||'MegaScale')}</code><a href="${modelLink(tasks.find(x=>x.id===r.task_id).slug)}">Model Hub</a>`}</details>`).join("")||t("Совпадений нет","No matches");
    $("#more").hidden=rows.length<=6;
    $("#more").textContent=limit===6?t("Показать все","Show all")+" ("+rows.length+") +":t("Свернуть −","Show less −");
  }
  function change(tab){sources=tab;limit=6;$("#search").value="";draw()}
  $("#sources").onclick=()=>change(true);$("#profiles").onclick=()=>change(false);
  $("#search").oninput=()=>{limit=6;draw()};$("#more").onclick=()=>{limit=limit===6?Infinity:6;draw()};draw();
}
window.addEventListener("hashchange", navigate);
navigate();
