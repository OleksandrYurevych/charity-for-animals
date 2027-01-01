/* Charity for Animals: mixed, reward-only and practice-only photo decks.
   The reward allowlist remains the original server-backed question array. */
(()=>{'use strict';
const words={
en:["Question deck","All cards","Reward quiz","Animal practice"],
uk:["Набір питань","Усі картки","Гра з нагородою","Тренування: тварини"],
ru:["Набор вопросов","Все карточки","Игра с наградой","Тренировка: животные"],
pl:["Zestaw pytań","Wszystkie karty","Quiz z nagrodą","Ćwiczenia: zwierzęta"],
ar:["مجموعة الأسئلة","كل البطاقات","اختبار بمكافأة","تدريب: الحيوانات"],
ka:["კითხვების ნაკრები","ყველა ბარათი","ვიქტორინა ჯილდოთი","ვარჯიში: ცხოველები"],
hy:["Հարցերի հավաքածու","Բոլոր քարտերը","Մրցանակով վիկտորինա","Վարժանք՝ կենդանիներ"],
ro:["Set de întrebări","Toate cardurile","Test cu recompensă","Exercițiu: animale"],
de:["Fragenauswahl","Alle Karten","Quiz mit Belohnung","Tiertraining"],
fr:["Série de questions","Toutes les cartes","Quiz avec récompense","Entraînement : animaux"],
es:["Grupo de preguntas","Todas las tarjetas","Concurso con recompensa","Práctica: animales"],
it:["Serie di domande","Tutte le schede","Quiz con ricompensa","Allenamento: animali"],
pt:["Conjunto de perguntas","Todos os cartões","Quiz com recompensa","Prática: animais"],
nl:["Vragenset","Alle kaarten","Quiz met beloning","Oefenen: dieren"],
tr:["Soru grubu","Tüm kartlar","Ödüllü test","Alıştırma: hayvanlar"],
el:["Σύνολο ερωτήσεων","Όλες οι κάρτες","Κουίζ με ανταμοιβή","Εξάσκηση: ζώα"],
cs:["Sada otázek","Všechny karty","Kvíz s odměnou","Procvičování: zvířata"],
sk:["Súbor otázok","Všetky karty","Kvíz s odmenou","Precvičovanie: zvieratá"],
hu:["Kérdéssor","Minden kártya","Jutalomkvíz","Gyakorlás: állatok"],
bg:["Набор от въпроси","Всички карти","Викторина с награда","Упражнение: животни"],
sr:["Скуп питања","Све картице","Квиз с наградом","Вежба: животиње"],
hr:["Skup pitanja","Sve kartice","Kviz s nagradom","Vježba: životinje"],
sv:["Frågekort","Alla kort","Quiz med belöning","Övning: djur"],
no:["Spørsmålskort","Alle kort","Quiz med belønning","Øvelse: dyr"],
da:["Spørgsmålskort","Alle kort","Quiz med belønning","Øvelse: dyr"],
fi:["Kysymyspakka","Kaikki kortit","Palkintovisa","Harjoittelu: eläimet"],
lt:["Klausimų rinkinys","Visos kortelės","Viktorina su atlygiu","Pratybos: gyvūnai"],
lv:["Jautājumu kopa","Visas kartītes","Viktorīna ar balvu","Treniņš: dzīvnieki"],
et:["Küsimuste komplekt","Kõik kaardid","Auhinnaviktoriin","Harjutus: loomad"],
zh:["题目卡组","所有卡片","奖励问答","动物练习"],
ja:["問題セット","すべてのカード","報酬付きクイズ","動物練習"],
ko:["문제 카드 모음","모든 카드","보상 퀴즈","동물 연습"],
hi:["प्रश्न समूह","सभी कार्ड","पुरस्कार वाला प्रश्नोत्तरी","अभ्यास: जानवर"],
bn:["প্রশ্নের সেট","সব কার্ড","পুরস্কারসহ কুইজ","অনুশীলন: প্রাণী"],
ur:["سوالات کا مجموعہ","تمام کارڈز","انعامی کوئز","مشق: جانور"],
id:["Set pertanyaan","Semua kartu","Kuis berhadiah","Latihan: hewan"],
vi:["Bộ câu hỏi","Tất cả thẻ","Đố vui có thưởng","Luyện tập: động vật"],
th:["ชุดคำถาม","การ์ดทั้งหมด","แบบทดสอบมีรางวัล","ฝึกหัด: สัตว์"],
tl:["Hanay ng tanong","Lahat ng card","Pagsusulit na may gantimpala","Pagsasanay: mga hayop"],
sw:["Seti ya maswali","Kadi zote","Maswali yenye zawadi","Mazoezi: wanyama"]
};
const key=d=>String(d?.[1]||'').trim().toLocaleLowerCase('en-US');
function unique(rows){const seen=new Set();return rows.filter(d=>{const k=key(d);if(!k||seen.has(k))return false;seen.add(k);return true;})}
function shuffle(rows){const a=rows.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function pool(mode,original,expanded,canUse=()=>true){const base=unique(original).filter(d=>canUse(d[2]));const keys=new Set(base.map(key));const extra=unique(expanded).filter(d=>!keys.has(key(d))&&canUse(d[2]));return mode==='reward'?base:mode==='practice'?extra:[...base,...extra];}
function queue(mode,rows){if(mode!=='mixed')return shuffle(rows);const rewarded=shuffle(rows.filter(d=>!d.cfaExpanded));const practice=shuffle(rows.filter(d=>d.cfaExpanded));const result=[];while(rewarded.length||practice.length){if(practice.length)result.push(practice.pop());if(rewarded.length)result.push(rewarded.pop())}return result}
function answers(current,rows){if(!current)return [];const other=unique(rows.filter(d=>key(d)!==key(current)));const same=shuffle(other.filter(d=>d[2]===current[2]));const different=shuffle(other.filter(d=>d[2]!==current[2]));return shuffle([current,...same,...different].slice(0,3));}
window.CFAQuizDecks={words:lang=>words[lang]||words.en,pool,queue,answers};
})();
