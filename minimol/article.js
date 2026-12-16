function nanoArticle(){
  const {nano,solv}=nanoData.models;
  const coverage=nano.intervals[90];
  const rows=[
    [t("Параметры","Parameters"),"parameters",0],
    [t("Ошибка на всех примерах","Error overall"),"mae",4],
    [t("На похожих молекулах","Similar molecules"),"near_mae",4],
    [t("На непохожих молекулах","Dissimilar molecules"),"far_mae",4],
    [t("Миллисекунды на молекулу","Milliseconds per molecule"),"64",3]
  ];
  return `<h3>${t("Зачем уменьшать модель","Why shrink the model?")}</h3>
  <p>${t("Если нужно оценить растворимость тысяч веществ на обычном компьютере, время на одну молекулу складывается в минуты. Мы уменьшили число параметров Solv с 381 634 до 102 754 и проверили, сколько времени это экономит и как меняются ошибки.","When you estimate the solubility of thousands of compounds on a laptop, milliseconds add up. We cut Solv from 381,634 parameters to 102,754 and measured both the time saved and the change in error.")}</p>
  <table><caption>${t("Ошибка — средняя абсолютная разница в logS. Чем меньше, тем лучше.","Error is the mean absolute difference in logS. Lower is better.")}</caption><thead><tr><th>${t("Показатель","Measure")}</th><th>Solv</th><th>Nano</th></tr></thead><tbody>${rows.map(([label,key,n])=>`<tr><th>${label}</th><td>${fmt(solv[key],n)}</td><td>${fmt(nano[key],n)}</td></tr>`).join("")}</tbody></table>
  <p>${t("При обработке по 64 молекулы за раз Nano тратила примерно на 29% меньше времени на каждую. Мы измеряли полный путь от записи структуры до ответа на двух потоках процессора Ryzen 9 9900X. На другом компьютере скорость может отличаться.","In batches of 64, Nano took about 29% less time per molecule. We timed the full path from a structure string to a prediction on two threads of a Ryzen 9 9900X CPU. Other computers may give different timings.")}</p>
  <h3>${t("Где сжатие обошлось дороже","Where the smaller model struggled")}</h3>
  <p>${t("Для каждой молекулы мы нашли самый похожий пример из обучения. У 1 668 молекул даже у ближайшего соседа сходство по шкале Танимото было ниже 0,40 из 1. В этой группе ошибка Nano выросла примерно на 7% относительно Solv. На остальных 3 229 примерах Nano оказалась чуть точнее.","For each molecule we found its closest match in training. For 1,668 molecules even the closest match scored below 0.40 out of 1 in Tanimoto similarity. Nano’s error on this subset was about 7% higher than Solv’s. Nano did slightly better on the remaining 3,229 examples.")}</p>
  <p>${t("Мы разделили молекулы по строению на пять частей и по очереди проверили модель на каждой из них. Каждый раз она училась на остальных четырёх. Общие ошибки близки, но данных пока недостаточно, чтобы считать модели равноценными.","We divided molecules into five folds by structure and held out one fold at a time. Overall errors are close, but these results do not establish that the models are equivalent.")}</p>
  <h3>${t("Что означают 91,2% в демо","What does 91.2% in the demo mean?")}</h3>
  <p>${t("В каждом проверочном наборе мы взяли половину групп, чтобы подобрать ширину интервала вокруг прогноза. На оставшихся группах проверили, попали ли в него все измерения каждой группы. При цели 90% это получилось для ","In each held-out fold, we used half the groups to set the width of a prediction interval. We checked the remaining groups and counted a group only if every measurement fell inside its interval. With a target of 90%, this happened in ")}${fmt(coverage.hits,0)}${t(" из "," of ")}${fmt(coverage.groups,0)}${t(" групп."," groups.")}</p>
  <p>${t("Такой охват даётся ценой широкого диапазона. В демо при цели 90% верхняя граница примерно в 85 раз выше прогноза, нижняя — примерно в 85 раз ниже. Попробуйте выбрать 80% и посмотрите, как сблизятся границы для того же вещества.","That coverage comes with a wide range. At 90% in the demo, the upper limit is about 85 times the prediction and the lower limit is about one eighty-fifth of it. Try selecting 80% to see how the range narrows for the same compound.")}</p>
  <a href="#nano">${t("Сравнить интервалы в Solv Nano","Compare intervals in Solv Nano")}</a>`;
}

function guideArticle(){
  const scores=LAB.board.scaffold.all.scores;
  const names=["Hybrid","Chemprop-8+ET"];
  const metrics=[
    ["mae","Как велика обычная ошибка?","How large is the average error?","MAE усредняет величину промахов. Завышенные и заниженные прогнозы не компенсируют друг друга.","MAE averages the size of the misses. Overestimates and underestimates cannot cancel out."],
    ["rmse","Что меняют крупные промахи?","What if big misses matter more?","При расчёте RMSE ошибки возводят в квадрат. Один промах на 3 единицы вносит такой же вклад в сумму квадратов, как девять промахов на 1. Здесь Hybrid выходит вперёд.","RMSE squares errors before averaging. A miss of 3 contributes as much to the sum of squares as nine misses of 1. Hybrid moves ahead here."],
    ["group_mae","Что если в одной группе гораздо больше молекул?","What if one group is far larger?","MAE по группам даёт каждой группе равный вес. Сначала считаем среднюю ошибку внутри каждой группы, затем усредняем эти числа.","Group MAE gives each group equal weight. Average the errors within each group first, then average those values."],
    ["p90","Насколько велики худшие ошибки?","How large are the worst misses?","У 90% прогнозов ошибка не превышает P90. Для Hybrid порог около 1,66 logS. Это расхождение в концентрации примерно в 46 раз. У оставшейся десятой части ошибка ещё больше.","For 90% of predictions, the error is at or below P90. Hybrid’s threshold of about 1.66 logS means a roughly 46-fold difference in concentration. The remaining tenth have even larger errors."],
    ["within10","Как часто ошибка укладывается в заданный предел?","How often is a prediction within tolerance?","Если измерили 1 моль/л, зачтётся любой ответ от 0,1 до 10 моль/л. У Hybrid в такой диапазон попали 77,2% прогнозов. Если вас устроит ошибка максимум вдвое, понадобится более строгая проверка.","For a measurement of 1 mole per litre, anything from 0.1 to 10 counts. Hybrid meets this tolerance for 77.2% of predictions. If you need predictions within a factor of two, you need a tighter test."]
  ];
  return `<p>${t("Откройте «28 методов» и выберите новые молекулярные каркасы и все молекулы. Сравним два ансамбля — модели, которые усредняют несколько прогнозов. В обоих половину ответа даёт ExtraTrees. Вторую половину у Hybrid даёт наша Solv, а у Chemprop-8+ET — Chemprop-8.","In “28 methods”, select unseen scaffolds and all molecules. Compare two ensembles that average predictions. ExtraTrees supplies half of each answer. MiniMol Solv supplies the other half for Hybrid, and Chemprop-8 does so for Chemprop-8+ET.")}</p>
  <p>${t("Первые четыре показателя измеряют ошибку на логарифмической шкале. Одна единица logS означает, что прогноз и измерение различаются в десять раз.","The first four measures use a logarithmic scale. A difference of one logS unit means a tenfold difference between prediction and measurement.")}</p>
  ${metrics.map(([key,ru,eng,exRu,exEn])=>{
    const text=names.map(name=>name+" "+(key==="within10"?fmt(scores[name][key]*100,1)+"%":fmt(scores[name][key]))).join(" · ");
    return `<h3>${t(ru,eng)}</h3><p>${t(exRu,exEn)}</p><p><strong>${text}</strong><br>${direction(key)}.</p>`;
  }).join("")}
  <p>${t("На этих 4 897 примерах разница по MAE всего 0,00047. При повторном отборе групп молекул порядок лидеров может поменяться. Решите заранее, какой вид ошибок важен для вашей задачи.","On these 4,897 examples, the MAE gap is just 0.00047. Resampling groups of molecules can reverse the order. Decide which kind of error matters for your task before comparing scores.")}</p>`;
}

function article(){
  const stability=LAB.stability;
  return `<p>${t("Допустим, в воде растворяется 0,1 моль вещества на литр, а модель предсказала 0,005. Она занизила растворимость в 20 раз. В MolShift мы посчитали, как часто прогноз отличается от измерения больше чем в десять раз в любую сторону.","Suppose a substance dissolves at 0.1 moles per litre and the model predicts 0.005. That is a twentyfold underestimate. In MolShift we counted predictions that missed the measurement by more than a factor of ten in either direction.")}</p>
  <h3>${t("Какие молекулы мы оставили для проверки","Which molecules did we hold out?")}</h3>
  <p>${t("В первом опыте мы сгруппировали молекулы по каркасу — основной части их структуры. При проверке модель видела молекулы с каркасами, которых не было в её обучении. Во втором опыте мы специально оставили для проверки группы с наибольшей медианной молекулярной массой.","First we grouped molecules by scaffold, the core of their structure. Each prediction was made for a scaffold absent from training. In the second experiment we reserved groups with the highest median molecular weight for evaluation.")}</p>
  <p>${t("В обоих опытах Hybrid усредняет прогнозы нашей модели Solv и метода ExtraTrees. Мы обучали их заново на доступной части данных. Вот как часто Hybrid ошибался больше чем в десять раз.","In both experiments Hybrid averages predictions from MiniMol Solv and ExtraTrees. We retrained them on the available data each time. Here is how often Hybrid missed by more than a factor of ten.")}</p>
  <div class="compare">${["scaffold","high_mass"].map(k=>`<div><span>${k==="scaffold"?t("Новые каркасы","Unseen scaffolds"):t("Тяжёлые группы","High-mass groups")}</span><b>${fmt(100*(1-LAB.board[k].all.scores.Hybrid.within10),1)}%</b>${t("ошибок более чем в 10 раз. Чем меньше, тем лучше.","of predictions off by over 10×. Lower is better.")}</div>`).join("")}</div>
  <p>${t("Во втором опыте в обучении осталось всего 17 примеров с массой от 500 дальтон. Модели пришлось делать прогнозы для целой группы веществ по очень небольшому числу близких примеров. Вместе с массой менялось и строение молекул, поэтому выделить влияние одной только массы мы не можем.","Only 17 training examples in the second experiment weighed at least 500 daltons. The model had very few examples in that range to learn from. Molecular structure also changed, so we cannot isolate the effect of mass alone.")}</p>
  <h3>${t("Одна и та же модель выигрывает в обоих опытах?","Does the same model win both times?")}</h3>
  <p>${t("Отдельно мы обучили каждую из пяти моделей трижды с разными начальными параметрами. Здесь показана средняя ошибка этих запусков. Ошибка в 1 logS для отдельного примера означает расхождение в десять раз.","In a separate comparison we trained five models three times each with different starting weights. The table averages the errors of those runs. On a single example, an error of 1 logS means a tenfold discrepancy.")}</p>
  <table><caption>${t("Средняя абсолютная ошибка (MAE). Чем меньше, тем лучше.","Mean absolute error (MAE). Lower is better.")}</caption><thead><tr><th>${t("Модель","Model")}</th><th>${t("Каркасы","Scaffolds")}</th><th>${t("Тяжёлые","High mass")}</th></tr></thead><tbody>${Object.keys(stability.scaffold).map(m=>`<tr><th>${m}</th><td>${fmt(stability.scaffold[m])}</td><td>${fmt(stability.high_mass[m])}</td></tr>`).join("")}</tbody></table>
  <p>${t("На новых каркасах самая низкая ошибка у Solv. На тяжёлых группах лидирует Chemprop-8. Если вы работаете с тяжёлыми молекулами, вторая колонка результатов ближе к вашей задаче. Эти выводы относятся к нашим условиям обучения. Только Solv и Chemprop-8 получили восемь дополнительных свойств молекулы.","Solv has the lowest error on unseen scaffolds. Chemprop-8 leads on high-mass groups. If you study heavy molecules, the high-mass column better reflects your task. The result depends on the training setup. Only Solv and Chemprop-8 received eight extra molecular properties.")}</p>
  <a href="${blogLink("solv-refit")}">${t("Что изменилось, когда мы добавили данные","What happened when we added data")}</a>
  <p class="hint">Sorkun, Khetan & Er · <a href="https://doi.org/10.1038/s41597-019-0151-1">AqSolDB</a> via <a href="https://tdcommons.ai/benchmark/admet_group/overview/">TDC</a> · Krasnov et al. · <a href="https://zenodo.org/records/22648301">BigSolDB 2.2</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. ${t("Minimol выполнил фильтрацию, разбиения и оценку.","Filtering, splits and evaluation by Minimol.")}</p>`;
}
function refitArticle(){
  const {all,lighter,heavy}=LAB.archive;
  const rows=[
    [t("Весь архив","All rows"),all],
    ["< 500 Da",lighter],
    ["≥ 500 Da",heavy]
  ];
  return `<p>${t(
    "Solv предсказывает растворимость вещества в воде. Версия из демо, RC5, училась на 4 876 примерах. Для новой версии мы взяли ещё 3 088 записей, которые раньше использовали для проверки во время разработки. Обе версии оценили на одних и тех же 1 997 архивных примерах.",
    "Solv predicts how much of a substance will dissolve in water. The demo version, RC5, trained on 4,876 examples. We added 3,088 records previously used for validation and evaluated both versions on the same 1,997 archived examples."
  )}</p>
  <h3>${t("Где изменилась ошибка","Where the error changed")}</h3>
  <p>${t("Для каждого вещества мы усреднили прогнозы трёх моделей одной версии. Затем сравнили ответ с измерением. В таблице ошибка в 1 единицу для отдельного вещества означает расхождение в десять раз. Масса указана в дальтонах (Da).","For each substance we averaged predictions from three models of the same version, then compared the result with the measurement. An error of one unit on a single substance means a tenfold difference. Mass is given in daltons (Da).")}</p>
  <table><caption>${t("Средняя абсолютная ошибка (MAE). Чем меньше, тем лучше.","Mean absolute error (MAE). Lower is better.")}</caption><thead><tr><th>${t("Выборка","Subset")}</th><th>N</th><th>RC5</th><th>${t("Новая","Refit")}</th></tr></thead>
  <tbody>${rows.map(([name,r])=>`<tr><th>${esc(name)}</th><td>${fmt(r.rows,0)}</td><td>${fmt(r.metrics.rc5.ensemble,5)}</td><td>${fmt(r.metrics.full.ensemble,5)}</td></tr>`).join("")}</tbody></table>
  <p class="hint">${t("В общий результат входят ещё три строки, для которых использована медиана обучения. Две структуры некорректны, одна превышает лимит в 256 атомов.","The overall score includes three training-median fallbacks. Two structures were invalid and one exceeded 256 atoms.")}</p>
  <p>${t(
    "Из 1 997 примеров 1 851 приходится на более лёгкие молекулы. Именно на них новая версия стала точнее. Среди 143 тяжёлых молекул меньше ошибалась RC5. Эта группа мала, и при повторном отборе примеров порядок моделей может измениться.",
    "The 1,851 lighter molecules account for most of the overall change. RC5 scored better on the 143 heavy examples. However, the 95% interval for the difference on this subset spans −0.0177 to +0.1970 and includes zero. This evidence is too limited to route predictions by molecular weight."
  )}</p>
  <h3>${t("Что дали дополнительные данные?","How much did extra data help?")}</h3>
  <p>${t(
    "Мы изменили сразу две вещи. Увеличили выборку и выбрали другой момент остановки обучения. Чтобы отделить эти эффекты, мы заново обучили Solv на исходных данных за те же 30 проходов, что и новую версию. Ошибка составила 0,72887. Разница с новой версией стала меньше, а интервал оценки включает ноль. Мы не можем приписать всё улучшение дополнительным данным.",
    "We changed both the training set and the point at which we stopped training. To separate these effects, we trained Solv on the original data for the same 30 passes as the new version. Its error was 0.72887. The gap narrowed and the interval for the difference includes zero. We cannot attribute the entire gain to extra data."
  )}</p>
  <p>${t(
    "Мы сохранили обе версии и оставили RC5 в демо. Архив уже использовали для оценки. Для следующего сравнения нужна отдельная выборка с большим числом тяжёлых молекул и сопоставимыми условиями измерения.",
    "We kept both versions and retained RC5 in the demo. This archive has already been evaluated. The next comparison needs a separate cohort with more heavy molecules measured under comparable conditions."
  )}</p>
  <a href="${blogLink("molshift")}">${t("Как устроен MolShift","Inside MolShift")}</a>
  <p class="hint">Sorkun, Khetan & Er · <a href="https://doi.org/10.1038/s41597-019-0151-1">AqSolDB</a> via <a href="https://tdcommons.ai/benchmark/admet_group/overview/">TDC</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. ${t("Обработка и оценка выполнены Minimol.","Processing and evaluation by Minimol.")}</p>`;
}
