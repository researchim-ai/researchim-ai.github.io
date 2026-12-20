# Minimol web

Откройте `index.html` в браузере или выполните из корня проекта
`python -m http.server 8080 --bind 127.0.0.1 --directory web` и перейдите на
[локальный сайт](http://127.0.0.1:8080). Сайт работает без внешних API.
Переключатель EN открывает английскую версию. Метаданные источников показаны на языке оригинала.
Примеры прогнозов взяты из RC5. На первом экране переключайте шесть задач. Для каждой показаны вопрос, источник, метрика, направление и два результата. «Открыть подробное сравнение» ведёт к выбранной задаче. В разделе «Бенчмарки» список «Что проверяем» переключает эксперименты внутри одной задачи.

Для MolShift выберите «Растворимость», затем «Новые структуры и большая масса». По умолчанию MolShift показывает 32 метода. Исходные результаты сохранены во вкладке «Архив · 28 методов». Откройте «Сети и смеси с ET-wide», чтобы сравнить [отдельные запуски и ансамбли](../docs/MolShift_MultiScale_v1.md).

В разделе «Растворимость» в режиме «Проверка на четырёх источниках» представлены [результаты по четырём источникам](../docs/MolShift_V2_Transfer.md) с ET-wide и без него.

Раздел «Бенчмарки» открывается на сводке `#bench-overview`. Вверху показаны конкретные пары моделей и ограничения выводов. Для ADME-7 сравниваем с Chemprop-8 по объединённым прогнозам пяти частей. Внизу можно открыть строки по направлению и результату. В расширенной таблице выбирается лучший метод каждой стороны в пределах строки. Числа отражают строки с пересекающимися выборками, метриками и вариантами моделей. Сравнение версий MiniMol на BloodMNIST выделено отдельно. Задачи для агентов пока без соперников.

## Rebuild

The checked-in static site works offline. Serve only this directory. No dependencies are required to view it. To update the snapshot from a local RC5 lab, run from the project root in the project environment.

```bash
PYTHONPATH=src python scripts/build_minimol_web.py artifacts/lab_molshift_rc5/hub/minimol-lab/index.html
python scripts/package_minimol_web.py --out artifacts/minimol-web.html
```

The catalog lists relative paths, terms and source URLs. The site contains no model weights, training labels or private prediction files. The generated examples are eight saved Solv predictions with SMILES. Incoming participant JSON stays in browser memory and is cleared on reload.

See [methodology](../docs/MolShift_v1.md), [external comparisons](../docs/MolShift_External_v1.md), [training coverage](../docs/MolShift_Coverage_v1.md), [refit](../docs/MolShift_Refit_v1.md) and [post](../docs/MolShift_Post.md).

## Блог

Откройте `index.html#blog` или `index.html#blog?lang=en`. Для ссылки на материал используйте `index.html#blog/molshift` или `index.html#blog/molshift?lang=en`. Маршруты работают и в одном автономном HTML. Старая ссылка `#story` ведёт к статье о MolShift.

Для новой статьи добавьте запись в начало массива `posts` в `web/blog.js`. Используйте уникальный постоянный slug из строчных латинских букв, цифр и дефисов. Дата задаётся в формате ГГГГ-ММ-ДД. В каждой паре текстов первым идёт русский, вторым английский.

```js
{
  slug: "example",
  date: "2026-12-15",
  topic: "guides",
  title: ["Заголовок", "Title"],
  intro: ["Краткое описание.", "Summary."],
  paragraphs: [
    ["Первый абзац.", "First paragraph."],
    {code: "minimol-lab --help"}
  ],
  link: ["#catalog", "Открыть каталог", "Open catalog"]
}
```

Рубрики определены в `topics`. Поле `link` необязательно. На главной показаны первые две записи. После изменения пересоберите автономный файл командой выше, указав новое имя файла. Вся лента входит в статическую сборку, поэтому не добавляйте в неё черновики для внутреннего использования.

## Сайт с отдельными страницами статей

Сборщик создаёт из того же каталога статические страницы на русском и английском языках, отдельные обложки 1200 × 630, метаданные Open Graph и Twitter, JSON-LD для статей, RSS и sitemap.xml. Статьи и ссылки между ними работают без JavaScript. Для поиска, фильтров и интерактивного бенчмарка нужен JavaScript.

Установите Python Playwright и Chromium в окружении сборки, если их ещё нет. Команды запускаются из корня проекта. Укажите новый каталог вывода.

```bash
python -m pip install playwright
python -m playwright install chromium
python scripts/build_minimol_site.py --out artifacts/site-preview --base http://localhost:8080/
python -m http.server 8080 --bind 127.0.0.1 --directory artifacts/site-preview
```

- [Русский блог](http://localhost:8080/blog/) и [английский блог](http://localhost:8080/en/blog/)
- [RSS RU](http://localhost:8080/blog/feed.xml) и [RSS EN](http://localhost:8080/en/blog/feed.xml)
- [Карта сайта](http://localhost:8080/sitemap.xml)

Для будущей публикации заново соберите каталог с фактическим HTTPS-адресом в `--base`, включая префикс пути, если он есть. Иначе абсолютные ссылки в RSS, карте сайта и метаданных останутся локальными. Сборщик не загружает файлы на хостинг. Для просмотра одним файлом используйте `package_minimol_web.py`. Разделы с адресами через # сохраняются в этой версии.

## Model Hub

Откройте `index.html#models` в автономной версии или `models/index.html` в статической сборке. Прямые ссылки на Solv — `#models/solv` и `models/solv/index.html`. В английской версии добавьте `?lang=en` к хешу или `en/` перед статическим путём.

Сначала показаны шесть основных моделей. Solv Mix и ADME-7 доступны в отдельных локальных пакетах, MegaScale и MRL входят в RC5. Reg OwnPair и Cell представлены как исследования. Выбор учитывает задачу, результаты и доступность модели. Это не рейтинг разных задач по одной метрике.

Разверните «Полный каталог» для поиска по версиям и экспериментам. В каталоге 40 страниц на каждом языке. В `web/models.js` собраны карточки 13 базовых задач. В `web/studies.js` описаны ещё 27 исследований. Это число страниц, а не количество весов. Ссылки на подробные отчёты ведут в репозиторий. Размеры берутся из 25 установочных профилей в `web/data.js`. Метрики привязаны к конкретным режимам оценки. Нельзя переносить оценку ансамбля на одиночную модель. В RC5 остаются прежние веса Solv. Ссылки на эксперимент с расширенным обучением ведут в блог.

По умолчанию ни сайт, ни автономный HTML не включают веса. Для дополнительного локального комплекта с файлами RC5 выполните из корня проекта в окружении с Playwright и Chromium

```bash
python scripts/build_minimol_site.py --out artifacts/modelhub-local --packages artifacts/lab_molshift_rc5/downloads
(cd artifacts/modelhub-local/packages && sha256sum -c SHA256SUMS)
```

Сборщик сверяет три конкретных архива с закреплёнными SHA-256. Установщик для Linux x86_64 и Python 3.12 включает оба пакета и среду выполнения. При установке по умолчанию скачиваются зависимости. Отдельные архивы требуют совместимой среды. Уведомления и лицензии сохранены внутри пакетов. Новые архивы нужно проверять отдельно до обновления контрольных сумм. Выходной каталог предназначен для локального просмотра.

### Источники результатов

- [Solv](../docs/Solv_Compact_Candidates_v1.md), [BBB](../docs/B3DB_Compact_Candidates_v1.md) и [CYP](../docs/CYP_Canonical_Models_v1.md)
- [MRL](../docs/Full_Context_RNA_v1.md) и [стабильность РНК](../docs/RNA_Stability_v1.md)
- [GB1](../docs/GB1_Rank_Recipe_v1.md) и [MegaScale](../docs/MegaScale_Holdout_v1.md)
- [Матрица профилей и проверка воспроизводимости](../docs/Research_Lab_v1.md)

## Научный справочник

На странице Model Hub под каталогом откройте «Научный справочник». Все 40 вопросов доступны на одной странице. В каждой карточке тот же текст показан сразу после краткого описания. Для базовых задач обе версии берут данные из `web/science.js`. Для новой задачи заполните двуязычные поля question, purpose, measurement, method, example, evidence и список refs. Числа оценки RC5 нужно сверять с отчётами Minimol, а определение экспериментальной метки с первичной публикацией.

Доля положительных меток в таблицах CYP восстановлена по числу строк и AP константного прогноза. Значения seed 11 и интервалы взяты из локального отчёта `artifacts/cyp_canonical_v1/test_assess_agent_run/assessment/report.json`. Интервалы относятся к разности между ансамблем и ExtraTrees с поправкой на шесть задач. Исходные метки не входят в веб-сборку.

## Готовая папка для сайта Researchim

Скопируйте папку `minimol/` из `artifacts/site-export/` в корень сайта `researchim-ai.github.io`. Папка открывается через `index.html` и по адресу `/minimol/`. На самом сайте ничего устанавливать или настраивать не нужно. Все ссылки между страницами и пути к ресурсам относительные. Адрес в RSS, карте сайта и метаданных рассчитан на `https://researchim-ai.github.io/minimol/`.

Для повторной сборки из исходников в новый каталог выполните

```bash
python scripts/build_minimol_site.py --out artifacts/site-export/minimol --base https://researchim-ai.github.io/minimol/ --nano artifacts/ms_nano/browser.json
```

Сборка включает браузерное демо Nano. Архивы установки RC5 остаются отдельно. Корневые файлы сайта организации не меняются.

## Сравнения MolShift

Вкладка «28 методов» показывает исходные результаты на четырёх срезах AqSolDB. Фильтр MiniMol оставляет исходные места в общем рейтинге и ограничивает список методов в CSV. Hybrid содержит 50% Solv-graph и 50% ET-wide. Для сравнения Hybrid и Chemprop-8+ET по MAE на полных выборках приведены [парные интервалы](../docs/MolShift_External_v1.md).

Во вкладке «5 архитектур» отдельно показана [средняя MAE трёх запусков](../docs/MolShift_Stability_v1.md) по всем молекулам каждого протокола. В CSV она обозначена как `mean_mae_3_runs`. Загрузка собственного результата доступна в исходном сравнении.

## Solv Nano

[Протокол, результаты и локальное применение](../docs/MolShift_Nano.md). Вкладка [Nano](http://127.0.0.1:8813/minimol/#nano) показывает результаты отдельного эксперимента. Для локального инференса на восьми фиксированных графах добавьте к сборке параметр `--nano artifacts/ms_nano/browser.json`. Он доступен в `build_minimol_site.py` и `package_minimol_web.py`. При этом веса экспериментальной модели входят в сборку. Без параметра доступны сравнение и охват. Перед публикацией учитывайте, что файлы сайта с весами доступны для скачивания.
