// Single-graph inference for the optional, locally bundled Solv Nano checkpoint.
function predictNano(payload,index){
  const {weights:w,mean,scale}=payload;
  const {x,edges:[src,dst],attrs,rev,z}=payload.inputs[index];
  function linear(layer,input){
    return w[layer+".weight"].map((row,i)=>{
      let sum=w[layer+".bias"][i];
      for(let j=0;j<row.length;j++)sum+=row[j]*input[j];
      return sum;
    });
  }
  const relu=v=>Math.max(0,v);
  const seed=src.map((s,i)=>linear("encoder.input",x[s].concat(attrs[i])));
  function aggregate(messages){
    const sum=x.map(()=>new Float64Array(160));
    messages.forEach((row,i)=>row.forEach((v,j)=>sum[dst[i]][j]+=v));
    return sum;
  }
  let messages=seed.map(row=>row.map(relu));
  for(let step=0;step<3;step++){
    const sums=aggregate(messages);
    messages=src.map((s,i)=>{
      const input=sums[s].map((v,j)=>v-messages[rev[i]][j]);
      return linear("encoder.message",input).map((v,j)=>relu(v+seed[i][j]));
    });
  }
  const sums=aggregate(messages);
  const atoms=x.map((row,i)=>linear("encoder.readout",[...row,...sums[i]]).map(relu));
  const logits=atoms.map(a=>linear("encoder.gate",a)[0]);
  const max=Math.max(...logits),weights=logits.map(l=>Math.exp(l-max));
  const total=weights.reduce((a,b)=>a+b,0);
  const hidden=atoms[0].map((_,j)=>atoms.reduce((acc,row,i)=>acc+row[j]*(1/atoms.length+weights[i]/total),0));
  const first=linear("head.0",hidden.concat(z)).map(relu);
  const second=linear("head.3",first).map(relu);
  return mean+scale*linear("head.5",second)[0];
}

// Aggregate recheck snapshot. No labels or checkpoint in the source tree.
const nanoData={
  "models": {
    "nano": {
      "mae": 0.7710867020771145,
      "far_mae": 0.9351222400457563,
      "near_mae": 0.6863510943559332,
      "intervals": {
        "80": {
          "hits": 1364,
          "groups": 1670,
          "coverage": 0.8167664670658683,
          "radii": [
            1.2662120475846468,
            1.299619286841264,
            1.3812422091441405,
            1.4634594241000087,
            1.1842343411391942
          ]
        },
        "90": {
          "hits": 1523,
          "groups": 1670,
          "coverage": 0.9119760479041916,
          "radii": [
            1.9297252522675192,
            1.8244752244285216,
            2.178392961042622,
            2.1407585100787054,
            1.8180431036351623
          ]
        },
        "95": {
          "hits": 1601,
          "groups": 1670,
          "coverage": 0.9586826347305389,
          "radii": [
            2.9176136133485877,
            2.6755519027691417,
            2.7461943703770366,
            2.824314143243135,
            2.455974466069249
          ]
        }
      },
      "parameters": 102754,
      "fp32_bytes": 411016,
      "1": 0.706198703127825,
      "64": 0.4569484804761714,
      "peak_process_mib": 623.6015625
    },
    "solv": {
      "mae": 0.7681039747672012,
      "far_mae": 0.8744067354242817,
      "near_mae": 0.7131913068278979,
      "intervals": {
        "80": {
          "hits": 1302,
          "groups": 1670,
          "coverage": 0.7796407185628742,
          "radii": [
            1.292919971236656,
            1.384121565517261,
            1.3036900639723301,
            1.1967266816687965,
            1.2039657799558698
          ]
        },
        "90": {
          "hits": 1524,
          "groups": 1670,
          "coverage": 0.9125748502994012,
          "radii": [
            2.0574576457922333,
            2.2528911161859426,
            2.041620889461319,
            1.9281209154848689,
            1.8076049490821808
          ]
        },
        "95": {
          "hits": 1593,
          "groups": 1670,
          "coverage": 0.9538922155688623,
          "radii": [
            3.021846616000202,
            3.1642946486256798,
            3.080778392421842,
            2.634203369007757,
            2.2669108782621086
          ]
        }
      },
      "nano_minus_ci95": [
        -0.03748846657865956,
        0.06456909146947908
      ],
      "parameters": 381634,
      "fp32_bytes": 1526536,
      "1": 0.8826139179660686,
      "64": 0.6445214140597955,
      "peak_process_mib": 640.49609375
    },
    "chem": {
      "mae": 0.7508138322794274,
      "far_mae": 0.8728635722241188,
      "near_mae": 0.6877667693411355,
      "intervals": {
        "80": {
          "hits": 1356,
          "groups": 1670,
          "coverage": 0.8119760479041916,
          "radii": [
            1.322038603640666,
            1.2207312212816115,
            1.262386118115462,
            1.416507919388641,
            1.188668517161951
          ]
        },
        "90": {
          "hits": 1516,
          "groups": 1670,
          "coverage": 0.9077844311377246,
          "radii": [
            2.0961739536529413,
            1.9903881297770054,
            1.9595771604204308,
            2.053437211629201,
            1.6732237728441481
          ]
        },
        "95": {
          "hits": 1588,
          "groups": 1670,
          "coverage": 0.9508982035928144,
          "radii": [
            2.666075975384177,
            2.9674764005271426,
            2.989132415822907,
            2.6667448988050326,
            2.4373406706450638
          ]
        }
      },
      "nano_minus_ci95": [
        -0.022074384403080606,
        0.08277424295516836
      ],
      "parameters": 320701,
      "fp32_bytes": 1282804,
      "1": 0.8363983398425034,
      "64": 0.515445648431978,
      "peak_process_mib": 890.16015625
    }
  },
  "rows": 4897,
  "far": 1668,
  "parameters": 102754
};
const nanoNames={nano:"MiniMol Solv Nano",solv:"MiniMol Solv",chem:"Chemprop-8"};
function nanoPanel(){
  return `<section class="wrap block" id="nano">
    <div class="eyebrow">MolShift · ${t("Новый эксперимент","New experiment")}</div>
    <h2>Solv Nano</h2>
    <p class="lead">${t("В 3,7 раза меньше параметров, чем у Solv. Сравните скорость, ошибки и ширину интервалов на новой разбивке AqSolDB.","3.7 times fewer parameters than Solv. Compare speed, errors and interval widths on a new AqSolDB split.")}</p>
    <div class="nanoGrid">
      <div class="nanoCard">
        <h3>${t("Сравнение моделей","Model comparison")}</h3>
        <label>${t("Показатель","Measure")}<select id="nanoMetric">
          ${[["mae","Средняя ошибка (MAE)","Mean absolute error (MAE)"],["near_mae","MAE на похожих молекулах","MAE on similar molecules"],["far_mae","MAE на непохожих молекулах","MAE on dissimilar molecules"],["parameters","Число параметров","Parameter count"],["1","CPU · мс на одну молекулу","CPU · ms per molecule"],["64","CPU · мс на молекулу в пакете из 64","CPU · ms per molecule, batch of 64"],["peak_process_mib","Пиковая память процесса, МиБ","Peak process memory, MiB"]].map(([key,ru,eng])=>`<option value="${key}">${t(ru,eng)}</option>`).join("")}
        </select></label>
        <div id="nanoChart" aria-live="polite"></div><p class="hint" id="nanoHelp"></p>
      </div>
      <div class="nanoCard">
        <h3>${t("Насколько точен прогноз?","How reliable is a prediction?")}</h3>
        <label>${t("Целевой охват групп, %","Target group coverage, %")}<select id="nanoLevel"><option>80</option><option selected>90</option><option>95</option></select></label>
        <div id="nanoCoverage" aria-live="polite"></div>
        <p class="hint">${t("Группа засчитывается, только если все её измерения попали в интервал. Чем выше целевой охват, тем шире интервал. Для отдельной молекулы точность может отличаться.","A group counts only if all its measurements fall inside their intervals. Higher target coverage requires wider intervals. Accuracy for any individual molecule can vary.")}</p>
      </div>
    </div>
    <div id="nanoPlay" hidden class="nanoCard">
      <h3>${t("Запустить Nano в браузере","Run Nano in your browser")}</h3>
      <p>${t("Выберите один из восьми примеров. Браузер рассчитает прогноз по готовому графу молекулы. Примеры могут встречаться в обучении.","Choose one of eight examples. Your browser runs the model on a precomputed molecular graph. Examples may occur in training.")}</p>
      <label>${t("Вещество","Compound")}<select id="nanoInput"></select></label>
      <div id="nanoAnswer" aria-live="polite"></div>
    </div>
    <details class="faq"><summary>${t("Как проверяли Nano","How Nano was evaluated")}</summary><p>${t("4 897 записей из обучающей части AqSolDB разбили на пять частей по молекулярным каркасам. Все модели обучены с одним начальным состоянием на каждую часть. Ошибки измеряли на отложенных каркасах. Для интервалов половину отложенных групп в каждой части использовали для калибровки по максимальной ошибке в группе, остальные — для проверки. У демонстрационной модели веса первой из пяти версий. Веса релиза RC5 остались прежними.","We split 4,897 AqSolDB training rows into five folds by scaffold and trained each model once per fold. Errors use held-out scaffolds. Within each fold, half the held-out groups calibrated intervals using the maximum error per group. The rest were used to check coverage. The demo uses the first fold’s model. RC5 weights are unchanged.")}</p></details>
  </section>`;
}
function setupNano(){
  const data=nanoData.models;
  function chart(){
    const k=$("#nanoMetric").value;
    const rows=Object.entries(data).sort((a,b)=>a[1][k]-b[1][k]);
    $("#nanoChart").innerHTML=rows.map(([key,m])=>`<div class="nanoBar ${key}"><span>${nanoNames[key]}</span><b>${fmt(m[k],k==="parameters"?0:k==="peak_process_mib"?1:4)}</b><i style="width:${100*m[k]/rows[2][1][k]}%"></i></div>`).join("");
    const hint={
      mae:t("4 897 примеров. Разницу между Nano и Solv пока нельзя уверенно отличить от случайной.","4,897 examples. The difference between Nano and Solv is inconclusive."),
      far_mae:t("1 668 примеров. Сходство по Танимото с ближайшей обучающей молекулой ниже 0,40.","1,668 examples. Nearest training Tanimoto similarity below 0.40."),
      near_mae:t("3 229 примеров. Сходство с ближайшей обучающей молекулой от 0,40.","3,229 examples. Nearest training Tanimoto similarity of 0.40 or more."),
      parameters:t("Учитываются параметры одной сети.","Counts refer to a single network."),
      peak_process_mib:t("Включает Python, библиотеки и проверку прогнозов.","Includes Python, libraries and prediction checks.")
    };
    $("#nanoHelp").textContent=direction("MAE")+". "+(hint[k]||t("Два потока CPU, 256 молекул. Время включает подготовку графа. Медиана пяти проходов на Ryzen 9 9900X.","Two CPU threads, 256 molecules, including graph preparation. Median of five passes on a Ryzen 9 9900X."));
  }
  const demo=globalThis.nanoDemo;
  function coverage(){
    const level=$("#nanoLevel").value,stat=data.nano.intervals[level];
    $("#nanoCoverage").innerHTML=`<strong>${fmt(stat.coverage*100,1)}%</strong> ${t("фактический охват","observed coverage")}<p>${t("Групп внутри интервала","Groups covered")} · ${fmt(stat.hits,0)} / ${fmt(stat.groups,0)}</p><p>${t("Радиус по пяти разбиениям","Radius across five folds")} · ${fmt(Math.min(...stat.radii),2)}–${fmt(Math.max(...stat.radii),2)} logS</p>`;
    if(!demo || $("#nanoPlay").hidden)return;
    const index=Number($("#nanoInput").value),value=predictNano(demo,index),r=stat.radii[0];
    $("#nanoAnswer").innerHTML=`<strong>${fmt(value,4)} logS</strong><p>${t("Интервал при целевом охвате","Interval at target coverage")} ${level}% · [${fmt(value-r,2)}, ${fmt(value+r,2)}] logS</p>
    <p>${t("Сходство с ближайшим обучающим примером","Nearest training similarity")} · ${fmt(demo.similarity[index],2)} / 1</p><p class="hint">${t("Растворимость в воде выражена в log₁₀(моль/л). Границы интервала отличаются от прогноза примерно в ","Water solubility in log₁₀(mol/L). The interval extends above and below the prediction by a factor of ")}${fmt(10**r,0)}${t(" раз.",".")}</p>`;
  }
  if(demo && LAB.examples.every((e,i)=>e.smiles===demo.smiles[i])){
    $("#nanoPlay").hidden=false;
    const names=["Кофеин","Аспирин","Ванилин","Лимонная кислота","Этанол","Ацетон","Бензойная кислота","Нафталин"];
    $("#nanoInput").innerHTML=LAB.examples.map((e,i)=>`<option value="${i}">${esc(t(names[i],e.name))}</option>`).join("");
    $("#nanoInput").onchange=coverage;
  }
  $("#nanoMetric").onchange=chart;
  $("#nanoLevel").onchange=coverage;
  chart();coverage();
}
