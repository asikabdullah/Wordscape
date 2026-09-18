(()=>{'use strict';
const {topics,places,words}=window.vocabulary;
const $=id=>document.getElementById(id);
let topic=0,index=0,recall=false,revealed=false;
const el=(tag,content,className)=>{const n=document.createElement(tag);n.textContent=content;if(className)n.className=className;return n;};
topics.forEach(([icon,name],i)=>{const b=el('button','');b.type='button';b.append(el('span',icon,'topic-emoji'),el('span',name));b.addEventListener('click',()=>{topic=i;index=i*10;revealed=false;render();});$('topics').append(b);});
function render(){resetRecall();const w=words[index];$('topic-label').textContent=`JOURNEY ${String(topic+1).padStart(2,'0')} / ${topics[topic][1].toUpperCase()}`;$('journey-title').textContent=places[topic];$('position').textContent=`Word ${index%10+1} of 10`;$('card-number').textContent=`${String(index+1).padStart(2,'0')} / 100`;$('progress-fill').style.width=`${(index%10+1)*10}%`;
$('scene').replaceChildren(...w.scene.split(' ').map(s=>el('span',s,/\p{Extended_Pictographic}/u.test(s)?'object':'')));$('memory').textContent=w.memory;$('word').textContent=w.word;$('part').textContent=w.pos;$('meaning').textContent=w.meaning;$('synonyms').replaceChildren(...w.synonyms.map(s=>el('span',s)));$('phrase').textContent=w.phrase;$('example').textContent=w.example;
$('answer').hidden=recall&&!revealed;$('question').hidden=!recall||revealed;$('learn-mode').setAttribute('aria-pressed',String(!recall));$('recall-mode').setAttribute('aria-pressed',String(recall));$('mode-hint').textContent=recall?'Type the word and press Enter to check.':'Picture the scene, then connect it to the word.';
$('previous').disabled=index===0;$('next').disabled=index===99;
[...$('topics').children].forEach((b,i)=>{b.classList.toggle('active',i===topic);b.setAttribute('aria-current',i===topic?'true':'false');});
$('word-list').replaceChildren(...words.slice(topic*10,topic*10+10).map(w=>{const b=el('button',recall?`Stop ${w.id%10+1}`:w.word);b.type='button';b.classList.toggle('active',w.id===index);b.setAttribute('aria-pressed',String(w.id===index));b.addEventListener('click',()=>{index=w.id;revealed=false;render();});return b;}));}
$('learn-mode').addEventListener('click',()=>{recall=false;revealed=false;render();});$('recall-mode').addEventListener('click',()=>{recall=true;revealed=false;render();});$('reveal').addEventListener('click',()=>{revealed=true;render();});
function move(delta){index=Math.min(99,Math.max(0,index+delta));topic=Math.floor(index/10);revealed=false;render();}
const normalize=value=>value.normalize('NFKC').trim().toLocaleLowerCase('en').replace(/\s+/g,' ');
function resetRecall(){
  $('recall-input').value='';
  $('recall-input').removeAttribute('aria-invalid');
  $('recall-feedback').textContent='';
  $('recall-feedback').className='';
}
$('recall-form').addEventListener('submit',event=>{
  event.preventDefault();
  const input=$('recall-input'),feedback=$('recall-feedback');
  const guess=normalize(input.value),w=words[index];
  const correct=guess===normalize(w.word);
  feedback.className=correct?'correct':'try-again';
  input.setAttribute('aria-invalid',String(!correct));
  feedback.textContent=!guess?'Type a word before checking.':correct?'Correct! Review the meaning and synonyms below.':w.synonyms.some(s=>normalize(s)===guess)?'That is a close synonym. Try the vocabulary word for this scene.':'Not quite. Try again, or reveal the answer.';
  $('answer').hidden=!correct;
  if(correct){$('next').focus();}else{input.focus();input.select();}
});
$('recall-input').addEventListener('input',()=>{
  $('recall-input').removeAttribute('aria-invalid');
  $('recall-feedback').textContent='';
  $('answer').hidden=true;
});
$('next').addEventListener('click',()=>move(1));$('previous').addEventListener('click',()=>move(-1));render();
})();
