import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({window:{}});
for(const f of ['animal-encyclopedia-batch1.js','animal-encyclopedia-batch2.js','animal-quiz-decks.js','catalog-media.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context);
const {CFAAnimalExpansion:E,CFAQuizDecks:Q,CFACatalog:C}=context.window;
const html=fs.readFileSync('index.html','utf8');
const match=html.match(/const data=(\[[\s\S]*?\]);const titles=/);
assert.ok(match,'Base reward data was not found');
const base=vm.runInContext('('+match[1]+')',context);
assert.equal(base.length,20,'Preserve the original reward-backed deck');
const expanded=E.records;
assert.ok(expanded.length>=140,'New and previous animal cards present');
const cardKeys=[...base,...expanded,...C.fish].map(d=>d[1]);
assert.equal(new Set(cardKeys).size,cardKeys.length,'Every encyclopedia species must be distinct');
const languages='uk pl ar en ka hy ro ru de fr es it pt nl tr el cs sk hu bg sr hr sv no da fi lt lv et zh ja ko hi bn ur id vi th tl sw'.split(' ');
for(const lang of languages){
 assert.equal(Q.words(lang).length,4);
 assert.ok(Q.words(lang).every(Boolean));
 assert.ok(expanded.some(d=>E.name(d,lang)),lang+' has localized names');
}
for(const d of expanded){
 assert.ok(d.cfaExpanded);assert.ok(d.gbifKey);
 assert.ok(E.photo(d)?.url.startsWith('https://'));
 assert.ok(E.photo(d)?.source.startsWith('https://'));
 assert.ok(E.photo(d)?.license);
 assert.ok(E.source(d)?.startsWith('https://www.gbif.org/species/'));
 for(const lang of ['en','uk','ru'])assert.ok(E.locale(d,lang)?.every(Boolean));
}
const reward=Q.pool('reward',base,expanded),practice=Q.pool('practice',base,expanded),mixed=Q.pool('mixed',base,expanded);
assert.equal(reward.length,20);
assert.equal(practice.length,expanded.length);
assert.equal(mixed.length,20+expanded.length);
assert.equal(Q.pool('mixed',[...base,...base],expanded).length,mixed.length);
assert.ok(Q.pool('practice',base,expanded,c=>c==='Birds').every(d=>d[2]==='Birds'));
assert.equal(new Set(Q.queue('mixed',mixed).map(d=>d[1])).size,mixed.length);
for(let run=0;run<10;run++){
 const queue=Q.queue('mixed',mixed);
 assert.ok(queue[0].cfaExpanded&&!queue[1].cfaExpanded,'Expose expanded photos immediately without preventing rewarded questions');
 for(const card of mixed){const choices=Q.answers(card,mixed);assert.equal(choices.length,3);assert.equal(new Set(choices.map(d=>d[1])).size,3);assert.ok(choices.includes(card));}
}
assert.ok(html.includes('const rewardedCard=data.includes(current);const result=rewardedCard?await window.cfaServerWallet.answer'), 'Practice cards must never route to the server reward endpoint');
assert.ok(html.includes('selected==="Animals"?animalCategories.has(d[2])'), 'Animal-only rubric');
console.log('PASS: '+expanded.length+' expanded animal cards; '+mixed.length+' unique quiz questions; 20 reward questions; 40 language labels, licensed photo metadata and answer integrity.');
