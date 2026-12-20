// Research experiments are separate from the 25 installed RC5 profiles.
// Each result row names its own cohort and reference. No pooled leaderboard.
const researchStudies=[];
function study(slug,name,domain,doc,question,example,limits,rows=[],bench=""){
  researchStudies.push({slug,name,domain,doc,question,example,limits,rows,bench});
}
const admeTasks=[
 ["logD", "Как молекула распределяется между водой и органической фазой? При одинаковом pH разница в одну единицу означает десятикратную разницу коэффициентов распределения.","How does a molecule partition between water and an organic phase? At fixed pH, one logD unit means a tenfold difference in distribution coefficient."],
 ["Caco-2","Как быстро вещество проходит через слой клеток в лабораторном тесте? Выход — логарифм проницаемости в см/с. Он не даёт долю дозы, которая усвоится у человека.","How fast does a compound cross a layer of cultured cells? The output is log permeability in cm/s. It does not give the fraction of a human dose absorbed."],
 ["PPBR","Какая доля вещества связана с белками плазмы? Если связано 95%, свободными остаются 5%. Ошибка в два процентных пункта тут особенно важна.","What fraction binds to plasma proteins? At 95% bound, 5% remains free. An error of two percentage points matters especially for this small free fraction."],
 ["VDss","Как общее количество вещества соотносится с его концентрацией в плазме? Это условный объём распределения. Выход 0 в шкале log₁₀ означает 1 л/кг.","How does the amount in the body relate to plasma concentration at steady state? This is an apparent volume. A log₁₀ output of 0 means 1 L/kg."],
 ["Half-life","За какое время концентрация уменьшается вдвое на этапе выведения? В модели используется логарифм времени из исследования Obach. Прогноз не определяет режим дозирования.","How long does concentration take to halve during elimination? The model uses log duration from the Obach study. It cannot determine a dosing schedule."],
 ["Hepatocytes","Как быстро вещество исчезает в тесте с клетками печени? Гепатоциты сохраняют клеточные процессы, поэтому сравнивайте оценки с опытами того же типа.","How quickly does a compound disappear in a liver cell assay? Hepatocytes retain cellular processes. Compare estimates with the same type of assay."],
 ["Microsomes","Как быстро вещество перерабатывают ферменты в препарате мембран? Это отдельная лабораторная шкала. Оба показателя клиренса выдаются в log₁₀ исходной величины.","How fast do enzymes in a membrane preparation process the compound? This assay has its own scale. Both clearance outputs are log₁₀ of the respective source values."]
];
study("adme7","Minimol ADME-7","molecules","ADME7_CV",
 ["Что можно узнать о поведении вещества по одной записи SMILES?","What can one SMILES string tell us about a compound?"],
 ["Сеть с 260 103 параметрами строит общее представление молекулы и оценивает семь свойств. В пакете усредняются три сети. Для Caco-2 можно поровну смешать их прогноз с прогнозом 384 деревьев ExtraTrees.","A 260,103-parameter network uses one molecular representation to predict seven properties. The package averages three networks. The optional Caco-2 hybrid gives this average and a 384-tree ExtraTrees model equal weight."],
 ["В пятиблочной проверке на 4 550 записях ADME-7 показала меньшую среднюю ошибку, чем Chemprop-8, в шести задачах. На Caco-2 гибрид выиграл в четырёх частях из пяти. На внешних данных корреляция Спирмена всего 0,394. Порядок веществ по прогнозу может заметно отличаться от эксперимента.","Across 4,550 records in five-fold validation, ADME-7 had lower pooled error than Chemprop-8 on six tasks. The Caco-2 hybrid won four folds out of five. Its external Spearman correlation was only 0.394, so its ordering can differ substantially from measurements."],
 [["Caco-2 · ExpansionRx · 2 133","MAE","ADME-7 + ExtraTrees",.40996,"Chemprop-8",.42684],["Caco-2 · ExpansionRx · 2 133","MAE","ADME-7",.41979,"ExtraTrees",.41132],["Caco-2 · ExpansionRx · 2 133","MAE","ADME-7 + ExtraTrees",.40996,"ADME-7",.41979],["logD · ExpansionRx · 4 986","MAE","ADME-7",.59397,"Chemprop-8",.60223]],"adme7");
study("trio","Minimol Trio / Trio Plus","molecules","MultiTask_V1",
 ["Может ли одна сеть заменить три отдельные модели свойств?","Can one network replace three separate property models?"],
 ["По SMILES сеть оценивает logD, проницаемость Caco-2 и связывание с белками. В одной сети 259 331 параметр вместо 776 835 у трёх отдельных V2. В Trio Plus линейная модель на тех же признаках добавляет объём распределения.","From SMILES the network estimates logD, Caco-2 permeability and protein binding. It uses 259,331 parameters versus 776,835 across three separate V2 networks. Trio Plus uses a linear model on the same features to estimate volume of distribution."],
 ["На 178 молекулах Biogen ошибка связывания снизилась на 17% относительно Chemprop-8. Интервал разницы исключает ноль. Для объёма распределения точнее Chemprop-8. У ADME-7 другой отбор обучающих примеров.","On 178 Biogen molecules the binding error fell 17% relative to Chemprop-8. The difference interval excludes zero. Chemprop-8 leads on volume of distribution. ADME-7 uses different training exclusions."],
 [["PPBR · Biogen · 178","MAE","Trio",11.44944,"Chemprop-8",13.80207],["VDss · Lombardo · 187","MAE","Trio Plus",.36071,"Chemprop-8",.32811]],"trio");
study("multiscale","Lipo MultiScale / ADME V2","molecules","MultiScale_V2",
 ["Какую точность дают отдельные модели для каждого свойства?","How accurate are separate models for each property?"],
 ["Для каждого теста обучаем свою графовую сеть. V2 рассматривает окружение атома на четырёх расстояниях по связям. Например, для logD можно сравнить прогнозы двух молекул при одинаковых условиях измерения.","Each assay gets its own graph network. V2 examines atom neighborhoods at four bond distances. For example, compare logD predictions for two structures measured under the same conditions."],
 ["По абсолютной ошибке на архиве V2 опередила Chemprop-8 для logD и PPBR, уступила для Caco-2. Все три интервала разницы включают ноль. Здесь сравниваем только графовые модели.","V2 led Chemprop-8 on archive logD and PPBR and trailed on Caco-2. All three difference intervals include zero. These comparisons cover the graph models alone."],
 [["logD · 840","MAE","V2",.41481,"Chemprop-8",.43238],["Caco-2 · 182","MAE","V2",.29479,"Chemprop-8",.28257],["PPBR · 559","MAE","V2",7.42761,"Chemprop-8",7.54354]],"lipo");
study("nano","Solv Nano","molecules","Solv_Nano_Report",
 ["Сколько точности теряем, уменьшая модель растворимости?","How much accuracy does a smaller solubility model give up?"],
 ["По структуре оцениваем, сколько вещества растворится в воде. Разница в одну единицу logS соответствует десятикратной разнице концентраций. У Nano 102 754 параметра, у Solv 381 634.","Estimate how much compound dissolves in water from structure. One logS unit means a tenfold concentration difference. Nano has 102,754 parameters versus 381,634 in Solv."],
 ["На внутренней проверке Chemprop-8 точнее. На одном CPU Nano обработала молекулу за 0,706 мс против 0,836 мс у Chemprop-8 с подготовкой графа. На новых типах структур ошибки могут расти.","Chemprop-8 led on development error. On one CPU Nano took 0.706 ms per molecule versus 0.836 ms for Chemprop-8 including graph preparation. Unfamiliar structures can have larger errors."],
 [["AqSolDB","MAE","Nano",.7711,"Chemprop-8",.7508],["AqSolDB","MAE","Nano",.7711,"Solv",.7681]],"nano");
study("surface","Solv Surface / Lean Rank","molecules","Solv_Surface_Ranking",
 ["Как найти более растворимые вещества при pH 6,8?","Which compounds are more soluble at pH 6.8?"],
 ["Модель выдаёт оценку растворимости по SMILES. Когда исследователь сравнивает серию, важны и величина ошибки, и порядок молекул. Lean Rank обучается учитывать оба критерия.","The model estimates solubility from SMILES. When comparing a series, both the error size and the ordering matter. Lean Rank learns from both objectives."],
 ["На Biogen лидирует Chemprop-8. На подборке ChEMBL у Lean Rank чуть ниже ошибка и лучше ранжирование. Единицы концентрации в выгрузке не подтверждены. При пересчёте мы предположили log₁₀ моль/л.","Chemprop-8 leads on Biogen. Lean Rank has slightly lower error and better ranking on the ChEMBL subset. Source units are unconfirmed. We assumed log₁₀ mol/L for conversion."],
 [["Biogen · 373","MAE","Lean Rank",.38871,"Chemprop-8",.36954],["ChEMBL · 867","MAE","Lean Rank",.75620,"Chemprop-8",.76063],["ChEMBL · 867","Spearman","Lean Rank",.42603,"Chemprop-8",.41045]],"solubility");
study("bond","Bond Skip / MultiScale","molecules","Solv_Bond_pH68",
 ["Помогают ли сведения о химических связях предсказывать растворимость?","Does bond information help predict solubility?"],
 ["Bond Skip объединяет признаки связей с оценкой липофильности. MultiScale сравнивает окружения атомов разного размера. Обе модели предсказывают растворимость при pH 6,8.","Bond Skip combines bond information with lipophilicity. MultiScale considers atom neighborhoods of different sizes. Both estimate solubility at pH 6.8."],
 ["На Biogen обе модели уступили Chemprop-8. На 976 структурах ChEMBL MultiScale показала меньшую ошибку, но интервал разницы включает ноль. В таблице усреднены ошибки отдельных запусков.","Both models trailed Chemprop-8 on Biogen. MultiScale had lower error on 976 ChEMBL structures, but the interval includes zero. Scores average errors from individual runs."],
 [["Biogen · 373","MAE","Bond Skip",.38032,"Chemprop-8",.36954],["Biogen · 373","MAE","MultiScale",.37350,"Chemprop-8",.36954],["ChEMBL · 976","MAE","MultiScale",.73035,"Chemprop-8",.74502]]);
study("dual","DualScale / Hybrid / V2","molecules","Solv_Dual_V2",
 ["Почему для разных значений pH нужны разные прогнозы?","Why estimate solubility separately at different pH values?"],
 ["Кислотность меняет заряд молекулы и её растворимость. Общая сеть выдаёт отдельные оценки для pH 6,8 и 7,4. При pH 7,4 гибрид сочетает графовую и линейную модели.","Acidity changes molecular charge and solubility. A shared network returns distinct estimates for pH 6.8 and 7.4. At pH 7.4 the hybrid combines graph and linear predictions."],
 ["При pH 6,8 ниже ошибка у Chemprop. При pH 7,4 у гибрида V2 меньше средняя ошибка по публикациям, но первая версия ещё точнее. Одинаковый вес каждой работы ограничивает влияние крупных серий.","Chemprop leads at pH 6.8. The V2 hybrid has lower document error at pH 7.4, though V1 is better still. Equal weighting per paper limits the influence of large series."],
 [["Biogen · pH 6.8","MAE","V2",.37973,"Chemprop",.364],["ChEMBL · pH 7.4","MAE","V2 Hybrid",.65122,"Chemprop",.65998],["ChEMBL · pH 7.4","MAE","V1 Hybrid",.64901,"V2 Hybrid",.65122]],"dual");
study("bigsol","BigSol · Ridge","molecules","BigSol_Context_Workflow_v1",
 ["Как меняется растворимость при смене растворителя и температуры?","How does solubility vary with solvent and temperature?"],
 ["Модель получает пару «вещество и растворитель» и температуру. Результат — логарифм мольной доли. Одно вещество в двух растворителях даёт два разных примера.","The model receives a solute, a solvent and a temperature. It predicts log mole fraction. The same solute in two solvents produces two distinct examples."],
 ["На валидации постоянный прогноз по медиане обучающих данных точнее Ridge. Эту модель оставили как отправную точку. Шкала отличается от водной растворимости Solv.","A constant training median beats Ridge on validation. This is a starting point for research. The scale differs from Solv aqueous solubility."],
 [["BigSol · validation","MAE","Ridge",1.59012,"Median",.93942]]);
study("tox21","Tox21 · Panel","molecules","Tox21_Measured_Panel_v1",
 ["Может ли модель различить активные и неактивные вещества в 12 лабораторных тестах?","Can a model distinguish active from inactive compounds in 12 assays?"],
 ["Для одной структуры сеть выдаёт 12 оценок. Вещество может дать сигнал в одном тесте и не дать его в другом. Пропущенные измерения не считаются отрицательными.","One structure produces 12 scores. A molecule can show activity in one assay and none in another. Missing measurements do not count as negative results."],
 ["На валидации сеть лучше упорядочивает примеры, но логистическая регрессия точнее оценивает вероятности по Brier. Усредняли по тестам. Это один запуск без официального финального набора. Общую безопасность вещества модель не определяет.","The network ranks examples better on validation, while logistic regression has lower probability error. Scores average across assays. This single run excludes the official final set and cannot establish overall safety."],
 [["Tox21 · validation","AUROC","Panel",.82391,"LogReg",.810155],["Tox21 · validation","Brier","Panel",.054535,"LogReg",.053626]]);
study("assayrank","AssayRank","molecules","AssayRank_and_LoRA_Pilot_v1",
 ["Как сравнить вещества, когда важны сразу несколько измерений?","How can we compare compounds when several measurements matter?"],
 ["Для каждого запроса заданы приоритеты трёх тестов Tox21. Модель ранжирует доступные варианты. Если первым поставлен лучший по измерениям вариант, потеря полезности равна нулю.","Each query weights three Tox21 assays. The model ranks the available options. Choosing the best measured option gives zero regret."],
 ["На внутренней проверке линейный метод чаще ставил лучший вариант первым. Результат зависит от заданных весов. Это сравнение внутри исходной обучающей части Tox21.","A linear method picked the best candidate more often. Outcomes depend on the assigned weights. The study used an internal split of Tox21 training data."],
 [["Tox21 · 920","Regret","AssayRank",.220109,"Linear",.197464],["Tox21 · 920","Regret","AssayRank",.220109,"Prior",.236413]]);
study("ames","Ames · LoRA","molecules","AssayRank_and_LoRA_Pilot_v1",
 ["Помогает ли дообучение языковой модели различать две метки теста Ames?","Does adapting a language model help distinguish two Ames assay labels?"],
 ["Оцениваем, какую из двух меток модель считает более вероятной для записи молекулы. На 256 примерах обучили небольшую добавку LoRA к сторонней Qwen2.5-0.5B.","We score which of two labels is more likely for a molecule. A small LoRA adapter was trained on 256 examples on top of the external Qwen2.5-0.5B model."],
 ["На 128 примерах разработки ранжирование улучшилось. По доле правильных ответов адаптер сравнялся с постоянным прогнозом. Генерация JSON и независимая проверка остаются открытыми задачами.","Ranking improved on 128 development examples. Accuracy tied the constant predictor. Reliable JSON generation and independent confirmation remain open."],
 [["Ames · 128","AUROC","LoRA",.639929,"Qwen base",.451999],["Ames · 128","Brier","LoRA",.236431,"Prior",.244629]]);
study("bind","Bind","proteins","Bind_and_Precision_Davis_v1",
 ["Насколько прочно молекула связывается с белком?","How tightly does a compound bind to a protein?"],
 ["На вход поступают структура молекулы и последовательность белка. Чем выше pKd, тем сильнее связывание. Изменение pKd на единицу соответствует десятикратному изменению константы диссоциации.","The model receives a molecular structure and a protein sequence. Higher pKd means tighter binding. A unit change in pKd corresponds to a tenfold change in dissociation constant."],
 ["На 159 точных измерениях из 583 тестовых строк Davis постоянный ответ оказался точнее ансамбля. Остальные строки задают границы измерений. Модель остаётся экспериментальной.","On the 159 exact measurements among 583 Davis test rows a constant predicted better than the ensemble. The other rows provide measurement bounds. The model remains experimental."],
 [["Davis · pKd","MAE","Bind",1.02429,"Constant",.93092],["Davis · pKd","MAE","Bind",1.02429,"Ligand only",.95192]]);
study("precision","Precision","proteins","Bind_and_Precision_Davis_v1",
 ["Как различается связывание одной молекулы с двумя вариантами белка?","How does binding of one compound differ between two protein variants?"],
 ["Сравниваем исходную и изменённую последовательности. Прогноз — разница pKd между вариантом и исходным белком. Ноль означает одинаковую оценку для пары.","Compare the reference and variant sequences. The prediction is variant pKd minus reference pKd. Zero indicates equal estimated binding for that pair."],
 ["На 89 точных парах ошибка ниже, чем у нулевого прогноза и среднего по замене. Проверка охватывает ограниченный набор белков и одиночных замен.","On 89 exact pairs the model beat both a zero difference and the training mean by substitution. The data cover a limited set of proteins and single substitutions."],
 [["Davis · ΔpKd","MAE","Precision",.50335,"Zero",.62875],["Davis · ΔpKd","MAE","Precision",.50335,"Mutation mean",.54155]]);
study("retrorank","RetroRank","molecules","RetroRank_Trained_Pilot_v1",
 ["Можно ли предсказать, какой вариант был выбран в записанном маршруте?","Can a model predict which option appeared in a recorded route?"],
 ["Модель сортирует готовый набор вариантов по сходству с решениями в архиве. Считаем, как часто первая позиция совпадает с записью в источнике.","The model ranks an existing candidate list against choices in archived routes. We measure how often its first option matches the recorded action."],
 ["На внутренней части RetroEnv частотное правило уступило модели, но правило доступности исходных материалов оказалось сильнее. Совпадение с архивом не доказывает осуществимость маршрута.","The model beat a frequency rule on an internal RetroEnv split but trailed a stock-availability rule. Agreement with the archive cannot establish route feasibility."],
 [["RetroEnv","Top-1","RetroRank",.2477,"Stock",.4037],["RetroEnv","Top-1","RetroRank",.2477,"Frequency",.1743]]);
study("vision","Vision · Choice / Labels","images","Vision_Labels",
 ["Как получить запись SMILES из рисунка молекулы?","How can we read a molecule drawing as SMILES?"],
 ["Детектор находит атомы и связи, затем программа собирает граф и сравнивает варианты. Режим Labels проверяет подписи CH₃ и CF₃, которые Choice иногда путает с хлором. Новых обучаемых весов для этой проверки нет.","A detector locates atoms and bonds. The software assembles a graph and ranks alternatives. Labels checks CH₃ and CF₃ abbreviations that Choice can mistake for chlorine. This check adds no learned weights."],
 ["На 6 247 рисунках разработки точных совпадений стало на 485 больше. На 512 новых рисунках прибавился только один ответ. Даже корректная строка SMILES может передавать другую молекулу. Сверяйте её с рисунком.","Exact matches rose by 485 on 6,247 development drawings and by only one on 512 new drawings. A valid SMILES string can describe the wrong molecule. Check it against the drawing."],
 [["Development · 6 247","Exact","Labels",3305/6247,"Choice",2820/6247]],"vision");
study("cell","Cell · Image + Text","images","Cell_VLM_and_Retro_Verifier_v1",
 ["Можно ли распознать тип клетки на микроскопическом изображении?","Can a model identify a cell type in a microscopy image?"],
 ["Модель сопоставляет изображение клетки крови с фиксированным списком подписей. Сравниваем её с классификатором, который использует только изображение.","The model matches a blood cell image to a fixed vocabulary of labels. We compare it with a classifier using the image alone."],
 ["На BloodMNIST точность немного выросла, а по AUROC результат почти одинаков. Модель ограничена классами набора и не предназначена для постановки диагноза.","Accuracy improved slightly on BloodMNIST while AUROC was almost unchanged. The model only covers the dataset classes and cannot diagnose disease."],
 [["BloodMNIST","Accuracy","Image + Text",.942122,"Image only",.936276],["BloodMNIST","AUROC","Image + Text",.996354,"Image only",.996403]]);
study("fluoro","Fluoro85k","proteins","Fluoro_External_Assessment_v1",
 ["Сохраняется ли порядок вариантов флуоресцентного белка в другом исследовании?","Does the ranking of fluorescent protein variants transfer to another study?"],
 ["Сравниваем ранжирование вариантов GFP по прогнозу с порядком по измеренной флуоресценции. Модель училась на двух белках Somermeyer, а проверялась на данных Sarkisyan.","Compare the predicted ordering of GFP variants with measured fluorescence. The model learned from two Somermeyer proteins and was tested on the Sarkisyan study."],
 ["На 51 713 внешних примерах нейросеть уступила деревьям и линейной модели. Высокая корреляция на внутренней проверке не сохранилась при смене исследования.","On 51,713 external examples the network trailed trees and a linear model. Its high internal correlation did not transfer to the second study."],
 [["Sarkisyan","Spearman","Fluoro85k",.404537,"ExtraTrees",.563294],["Sarkisyan","Spearman","Fluoro85k",.404537,"Ridge",.491788]]);
study("reg","Reg · OwnPair / EncoderMix20","dna","Reg_OwnPair_3_938M_Result",
 ["Как различается активность фрагмента ДНК в трёх клеточных линиях?","How does the measured activity of a DNA fragment vary across three cell lines?"],
 ["В опыте MPRA фрагменты сравнивают по сигналу репортера. Модель возвращает три числа в log₂ для K562, HepG2 и SK-N-SH. OwnPair объединяет собственные модели с 3 937 767 параметрами. Компактная EncoderMix20 содержит 2 053 540.","An MPRA experiment compares fragments through a reporter signal. The model estimates log₂ activity for K562, HepG2 and SK-N-SH. OwnPair combines our networks with 3,937,767 parameters. Compact EncoderMix20 has 2,053,540."],
 ["На 62 582 последовательностях Gosai ошибка MAE у OwnPair ниже на 1,71%, но по RMSE лидирует Malinois. Публичный тест использовали повторно. В отдельную смесь с MAE 0,32908 входит сам Malinois. Эту цифру нельзя приписывать собственным сетям.","On 62,582 Gosai sequences OwnPair has 1.71% lower MAE, while Malinois leads on RMSE. The public test has been inspected repeatedly. A separate mixture with MAE 0.32908 includes Malinois itself. That score cannot be attributed to our networks alone."],
 [["Gosai · MPRA","MAE","OwnPair",.33953052,"Malinois",.34543873],["Gosai · MPRA","rmse","OwnPair",.52058885,"Malinois",.51872837],["Gosai · MPRA","MAE","EncoderMix20",.343524,"Malinois",.345439]]);
study("reg-carbon","Reg · 699K","dna","Carbon_Benchmark",
 ["Как компактная модель оценивает вероятность события в эксперименте MPRA?","How well does a compact model estimate an event probability in an MPRA assay?"],
 ["Вопрос в том, превысил ли сигнал заданный порог. Сравниваем вероятности с фактическими ответами. Когда модель уверена в ошибочном ответе, её оценка Brier заметно ухудшается. В сравнении использованы фиксированные признаки Carbon-A с регрессией Ridge и откалиброванные ответы Carbon-X.","Did the signal exceed a given threshold? We compare probabilities with observed answers. Confident mistakes incur a large Brier penalty. The comparison used frozen Carbon-A features with ridge regression and calibrated Carbon-X outputs."],
 ["Здесь у Minimol меньше ошибка. Её обучали на большем числе примеров. Для Carbon-A регрессию обучили на 2 048 записях. Проверили 128 примеров разработки. Сравнение не охватывает исходные задачи Carbon, дообученные версии этих моделей или новый независимый тест.","Minimol has lower error here and used more training examples. The Carbon-A regression used 2,048 training examples. We evaluated 128 development cases. It does not evaluate native Carbon tasks, fully fine-tuned Carbon models or an independent test."],
 [["MPRA · 128","Brier","Reg 699K",.094428,"Carbon-A + Ridge",.220952],["MPRA · 128","Brier","Reg 699K",.094428,"Carbon-X",.189169]]);
study("cds","CDS · RefSeq","dna","Protein_and_CDS_Models_v1",
 ["Какие позиции ДНК входят в участки, кодирующие белок?","Which DNA positions belong to protein-coding regions?"],
 ["Модель выдаёт оценки для отдельных позиций на двух цепях. Результат сравнивается с разметкой RefSeq. Высокое совпадение по позициям ещё не означает, что точно восстановлены границы каждого гена.","The model scores individual positions on both strands. Predictions are compared with RefSeq annotations. Agreement by position does not guarantee exact gene boundaries."],
 ["При переносе на выборку второго вида ансамбль из трёх сетей превзошёл метод на основе фрагментов длины семь. F1 усреднили между цепями. Для других видов точность не установлена.","On a sample from a second species, the three-network ensemble beat a model based on seven-letter fragments. F1 is averaged across strands. Accuracy on other species is unknown."],
 [["RefSeq","F1","CDS",.944096,"7-mer",.472573]]);
study("edit","Minimol Edit","dna","Reg_Measured_Edit_Model",
 ["Как измеряют разницу активности между исходным и изменённым фрагментом?","How is activity change measured between a reference and an altered fragment?"],
 ["В наборе Kircher каждой замене соответствует оценка эффекта из общей экспериментальной библиотеки. Модель предсказывает этот коэффициент в log₂. Он отличается от полного сигнала, который оценивает Reg.","In the Kircher dataset each substitution has an estimated effect from a pooled experiment. The model predicts that coefficient in log₂. It differs from the overall signal estimated by Reg."],
 ["Из 28 932 эффектов 4 302 отложили для проверки на трёх семействах. В отчёте описан протокол. Подтверждённого преимущества по этому протоколу пока нет.","Of 28,932 effects, 4,302 were reserved across three families. This report describes the protocol. No confirmed advantage is available for this comparison."]);
study("rna63","RNA63k · MRL","rna","RNA_Pretrained_Win_v1",
 ["Можно ли оценивать загрузку мРНК рибосомами для фрагментов разной длины?","Can we predict ribosome load for sequences of different lengths?"],
 ["Модель читает начальный нетранслируемый участок мРНК и оценивает среднее число рибосом в опыте с репортёром eGFP. Это косвенный показатель трансляции. В модели 62 753 параметра, в сравнительной сети 714 681.","The model reads a messenger RNA leader and estimates the average ribosome count in an eGFP reporter assay. This is a proxy for translation. The model has 62,753 parameters versus 714,681 in the reference."],
 ["Средняя ошибка по трём запускам ниже в обеих выборках. Сравнение с нашей реализацией контрольной сети на тех же данных. Оба набора относятся к одной экспериментальной системе.","Mean error over three runs is lower on both subsets. The comparison uses our reimplementation of the reference on matched data. Both sets share the experimental system."],
 [["Random test","MAE","RNA63k",.31633539,"Reference 714k",.32733698],["Human transfer","MAE","RNA63k",.29195455,"Reference 714k",.30379895]]);
study("solv-full","Solv · Full","molecules","MolShift_Refit_v1",
 ["Помогают ли дополнительные измерения растворимости?","Do more solubility measurements help?"],
 ["Ансамбль обучен на 7 964 строках вместо 4 876 у RC5. Оцениваем logS по химической структуре. Для крупных молекул ошибки проверяем отдельно, чтобы среднее не скрыло проблему.","The ensemble used 7,964 rows versus 4,876 for RC5. It predicts logS from structure. We also evaluate large compounds separately to reveal errors hidden by an overall average."],
 ["На повторно использованном архиве новая версия улучшила среднюю ошибку RC5, но уступила Chemprop-8. У веществ массой от 500 Да ошибка выросла с 1,239 до 1,322.","On the reused archive the refit improved on RC5 overall but trailed Chemprop-8. For molecules of at least 500 Da the error rose from 1.239 to 1.322."],
 [["AqSolDB","MAE","Full Solv",.71367,"RC5 Solv",.73591],["AqSolDB","MAE","Full Solv",.71367,"Full Chemprop-8",.70681]]);
study("gene","Gene Context","dna","Gene_Expansion_v4",
 ["Насколько точно модель распознаёт кодирующие участки в геноме грибов?","How accurately can a model identify coding regions in fungal genomes?"],
 ["Сравниваем предсказанную разметку с известной аннотацией. Пропущенные участки и лишние отметки снижают F1. Это другая задача, чем оценка активности коротких фрагментов в MPRA.","We compare predicted labels with known annotations. Missed coding positions and extra calls reduce F1. This task differs from measuring the activity of short fragments in MPRA."],
 ["На внутренней выборке Coccidioides намного выше результат Carbon-A. У моделей разная история обучения, поэтому это ориентир. Результат пилота Reg на 128 фрагментах сюда не переносится.","Carbon-A scores much higher on Coccidioides development data. Training exposure differs, so the comparison is descriptive. The 128-fragment Reg pilot does not transfer here."],
 [["Coccidioides","F1","Gene v3",.723037,"Carbon-A",.990363],["Coccidioides","Brier","Gene v3",.085003,"Carbon-A",.003608]]);
study("reg-transfer","Reg · Multisource","dna","Reg_Multisource_Recovery_Result",
 ["Помогают ли измерения из других работ предсказывать активность ДНК?","Can measurements from other studies improve DNA activity prediction?"],
 ["Сравниваем обучение на данных Gosai с добавлением данных SHARPR и lentiMPRA. Чтобы отделить эффект дополнительных данных от дополнительного обучения, обе версии получили одинаковый объём работы на целевом наборе.","We compare Gosai training alone with training that also uses SHARPR and lentiMPRA. Matching the amount of target training helps separate the contribution of extra data from extra training."],
 ["На 58 811 последовательностях валидации Gosai средняя ошибка слегка снизилась. Среди слабоактивных фрагментов она выросла. Порог улучшения 0,5% относительно исходной сети не пройден.","Average error fell slightly on 58,811 Gosai validation sequences. It rose for weakly active fragments. The gain fell short of the 0.5% target relative to the original network."],
 [["Gosai · validation","MAE","Multisource",.39919832,"Gosai",.4020456],["Gosai · validation","MAE","Multisource",.39919832,"Original",.40056531]]);
study("rna40","RNA40k · CNN","rna","RNA_Long_Recipe_and_Holdout_v1",
 ["Помогает ли более долгое обучение предсказывать загрузку рибосомами?","Can longer training improve ribosome load prediction?"],
 ["Свёрточная сеть ищет повторяющиеся фрагменты последовательности. Для одной архитектуры сравниваем два режима обучения. Метрика показывает, насколько в среднем прогноз отличается от измерения.","A convolutional network detects recurring sequence patterns. We compare two training schedules for the same architecture. The error measures the average distance from an experimental value."],
 ["На отложенной выборке улучшились все три запуска. Сравнение относится к конкретному эксперименту и не показывает точность на произвольной полноразмерной мРНК.","All three runs improved on the held-out set. This comparison applies to the specific experiment. It does not establish accuracy on arbitrary full-length mRNA."],
 [["RNA · 24 456","MAE","RNA40k",.386039,"CNN",.411501],["RNA · 24 456","MAE","RNA40k",.386039,"Ridge",.722158]]);

const extraReports={
  mix:["MolShift_V2_Transfer"],
  adme7:["ADME7"],trio:["Trio_Extension"],multiscale:["MultiScale_ADME","Lipo_MultiScale"],
  dual:["Solv_Dual","Solv_Linear","Solv_Comparators74"],surface:["Solv_Nano_Surface","Solv_Surface_pH68"],
  bond:["Solv_Multi_pH68"],reg:["Reg_EncoderMix20_Benchmark_Result","Reg_Dual_Full_Result"],
  vision:["Vision_Choice","Vision_Transfer","Vision_Detail","Vision_Stereo"]
};
function studyCards(){
  return researchStudies.map(s=>{
    const search=[s.slug,s.name,...s.question,...s.example,...s.rows.flat(),...s.limits,...(s.slug==="adme7"?["caco2",...admeTasks.flat()]:[])].join(" ").toLowerCase();
    return `<a class="taskCard researchCard" data-topic="${s.domain}" data-search="${esc(search)}" href="${modelLink(s.slug)}">
      <small>${t(...families[s.domain])} · ${t("Исследование","Study")}</small>
      <h3>${esc(s.name)}</h3><span>${esc(t(...s.question))}</span>
      <div><code>${s.rows.length?t("Сравнение · ","Compared with · "):""}${s.rows.length?esc([...new Set(s.rows.map(r=>r[4]))].join(" · ")):t("Протокол","Protocol")}</code></div></a>`;
  }).join("");
}
function researchPage(root,s){
  document.title=s.name+" · Minimol";
  const reports=[s.doc,...(extraReports[s.slug]||[])];
  const adme=s.slug==="adme7";
  root.innerHTML=`<a class="back" href="${modelLink()}">Model Hub</a>
    <article class="modelSheet">
      <div class="eyebrow">${t(...families[s.domain])} / ${t("Исследование","Study")}</div>
      <h1>${esc(s.name)}</h1><p class="lead">${esc(t(...s.question))}</p>
      <h3>${t("Что делает модель","What the model does")}</h3>
      <p>${esc(t(...s.example))}</p>
      ${adme?`<div class="endpointGuide">${admeTasks.map(([label,ru,eng])=>`<section><strong>${en?label:({"Half-life":"Период полувыведения",Hepatocytes:"Клиренс в гепатоцитах",Microsomes:"Клиренс в микросомах"}[label]||label)}</strong><p>${t(ru,eng)}</p></section>`).join("")}</div>`:""}
      <h3>${t("Что показала проверка","What the evaluation showed")}</h3>
      <p>${esc(t(...s.limits))}</p>
      ${s.rows.map(([dataset,...row])=>`<section class="studyResult"><h4>${esc(dataset)}</h4>${modelComparison(row)}</section>`).join("")}
      ${s.bench?`<a class="nanoLink" href="#${s.bench==="nano"?"nano":"bench-"+s.bench}">${t("Подробнее в бенчмарках","Explore the benchmark")}</a>`:""}
      ${adme?`<h3>${t("Пример и ограничения","Example and limitations")}</h3><p>${t("В локальном пакете команда ниже возвращает семь прогнозов и дополнительную оценку Caco-2. Для уксусной кислоты прогноз logD равен −9,51 при диапазоне обучения от −1,48 до 4,50. Такую оценку использовать нельзя. Программа предупреждает об этом отдельно от JSON.","In the local package this command returns seven predictions and an extra Caco-2 estimate. For acetic acid, predicted logD is −9.51 outside the training range of −1.48 to 4.50. This estimate is unreliable. The warning appears separately from JSON.")}</p><pre><code>python predict.py --caco "CC(=O)O"</code></pre>`:""}
      ${comparisonGuide()}
      <h3>${t("Методика и полные результаты","Methods and full results")}</h3>
      <div class="reportLinks">${reports.map(k=>`<a href="${repo}/blob/main/docs/${k}.md">${esc(k.replaceAll("_"," "))}</a>`).join("")}</div>
      <p class="hint">${t("Исследовательская оценка. Веса не включены в сайт. Сравнивайте модели только на одинаковых данных и по одной метрике.","Research evaluation. The website excludes model weights. Compare models on the same data and metric.")}</p>
    </article>`;
}

function comparisonGuide(){
  const glossary=[
    ["SMILES","Строка, описывающая структуру молекулы. Одну структуру можно записать разными способами.","A string describing a molecular structure. Different strings can represent the same molecule."],
    [t("Ансамбль","Ensemble"),"Несколько моделей решают одну задачу. Их прогнозы усредняют. Число параметров одной сети относится только к одной участнице ансамбля.","Several models solve the same task and their predictions are averaged. A per-network parameter count covers only one member."],
    ["Chemprop-8","Модель сравнения читает молекулу как граф атомов и связей. В нашей версии она также получает восемь числовых характеристик. Сравнение относится к этому варианту обучения.","Our reference reads atoms and bonds as a graph and uses eight additional numerical descriptors. Results apply to this training setup."],
    ["ExtraTrees / Ridge","ExtraTrees усредняет ответы множества деревьев решений. Ridge подбирает линейную зависимость и ограничивает размер коэффициентов. Оба метода могут опередить нейросеть.","ExtraTrees averages many decision trees. Ridge fits a linear relationship while limiting coefficient size. Either can outperform a neural network."],
    [t("Валидация и тест","Validation and test"),"Во время разработки по валидации выбирают настройки. На тесте проверяют уже выбранную модель. Если тест изучали много раз, полезна проверка на новых данных другой лаборатории.","Validation guides choices during development. A test evaluates the selected model. After repeated inspection of a test set, new data from another laboratory provide a useful check."],
    [t("Проверка по каркасам","Scaffold validation"),"Похожие по основному каркасу молекулы оставляют в одной группе. Для проверки целую группу исключают из обучения. Это помогает понять, как модель справляется с новыми структурами.","Molecules with the same core structure stay together. Entire groups are held out during training to assess performance on unfamiliar structures."],
    [t("Разница и неопределённость","Differences and uncertainty"),"Если из ошибки нашей модели вычесть ошибку конкурента, отрицательное число означает преимущество нашей модели. Если интервал разницы включает ноль, данные допускают и отсутствие преимущества.","Subtract the reference error from our error. A negative result favors our model. If the difference interval contains zero, the data are also compatible with no advantage."]
  ];
  return `<details class="guidePanel"><summary><strong>${t("Как читать сравнения","Reading comparisons")}</strong><span>${t("Методы, разбиения и неопределённость простыми словами","Methods, data splits and uncertainty in plain language")}</span></summary>
    <div class="studyGuide">${glossary.map(([name,ru,eng])=>`<h4>${name}</h4><p>${t(ru,eng)}</p>`).join("")}</div></details>`;
}

study("mix","Solv Mix","molecules","Solv_Mix",
 ["Как оценить растворимость вещества в воде по одной строке SMILES?","How can we predict aqueous solubility from a SMILES string?"],
 ["Три сети MultiScale V2 и две Nano усредняют пять прогнозов logS. Значение −3 означает 0,001 моль/л. Разброс ответов показывает, насколько сети согласны друг с другом. Он не даёт вероятности ошибки.","Three MultiScale V2 and two Nano networks average five logS predictions. A value of −3 means 0.001 mol/L. Member spread measures disagreement and does not give the probability of error."],
 ["На архиве AqSolDB у Mix наименьшая MAE среди 13 конфигураций. Chemprop-8 немного чаще попадал в пределы двух раз. Интервал разницы MAE включает ноль. Для заданного pH и температуры нужны отдельные измерения.","Mix had the lowest MAE of 13 configurations on the AqSolDB archive. Chemprop-8 was slightly more often within a factor of two. The MAE difference interval spans zero. Specific pH and temperature conditions need separate measurements."],
 [["AqSolDB · 1 997","MAE","Solv Mix",.68281,"Chemprop-8",.69447],["SolCbio3 · 402","MAE","Solv Mix",.88783,"Chemprop-8",.90086]],"mix");
