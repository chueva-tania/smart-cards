'use strict';
const exercise=document.getElementById('exercise');
const cards=[
 {type:'word',q:'Как звали собаку Герасима?',a:'МУМУ',clues:['Вспомни, кого Герасим спас из воды. Как он звал свою собаку?','Герасим не мог говорить. Подумай, какое короткое имя он мог произнести.']},
 {id:'demo-i1',type:'image',q:'Почему Герасим так привязался к Муму?',a:'Герасим чувствовал себя одиноким. Он спас и выходил Муму, заботился о ней, а она отвечала ему любовью и преданностью. Она стала ему близким существом.',hints:[['mumu-alone.png','Вспомни его жизнь до встречи с Муму. Чего ему не хватало?','Герасим сидит один во дворе'],['mumu-care.png','Как Герасим заботился о спасённой Муму?','Герасим кормит собаку'],['mumu-friend.png','Как Муму относилась к Герасиму? Почему это было ему дорого?','Муму прижимается к Герасиму']]},
 {id:'demo-i2',type:'image',q:'Какие поступки Герасима говорят о его заботе о Муму?',a:'Герасим спас Муму, выходил её, кормил и оберегал. Его забота проявлялась в конкретных поступках.',hints:[['mumu-care.png','Что он делает, чтобы собака не осталась голодной?','Герасим даёт Муму еду'],['mumu-friend.png','Как он обращается с ней?','Герасим гладит Муму']]}];
let index=0,hints=0;
const norm=s=>s.toLowerCase().replaceAll('ё','е').trim();
function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
function button(text,action,cls='secondary'){const b=el('button',text,cls);b.type='button';b.addEventListener('click',action);return b;}
function render(){
 exercise.onkeydown=null;exercise.replaceChildren();
 if(index===cards.length){exercise.append(el('span','Пример завершён','eyebrow'),el('h3','Вы попробовали два способа вспоминать'),el('p','Выбор букв помогает вспомнить имя, а сцены и вопросы — объяснить поступок. В приложении можно выбрать тему и вернуться к трудным карточкам.'),button('Пройти ещё раз',()=>{index=0;hints=0;render()},'primary'));return;}
 const c=cards[index];const top=el('div',null,'demo-top');top.append(el('span',`Карточка ${index+1} из ${cards.length}`),el('span',c.type==='word'?'Карточка-слово':'Карточка-образ'));exercise.append(top,el('h3',c.q));
 if(c.type==='word'){renderWord(c);return;}
 const hintArea=el('div');exercise.append(hintArea);let basis='',previous='',misses=0;
 function showHints(){hintArea.replaceChildren();if(c.type==='word'){const row=el('div',null,'slots');[...c.a].forEach((l,i)=>row.append(el('span',c.order.slice(0,hints).includes(i)?l:'_',c.order.slice(0,hints).includes(i)?'slot reveal':'slot')));row.setAttribute('aria-label','Подсказка: '+[...c.a].map((l,i)=>c.order.slice(0,hints).includes(i)?l:'пропуск').join(', '));hintArea.append(row);}else{c.hints.slice(0,hints).forEach(([file,clue,alt])=>{const f=el('figure',null,'hint'),img=document.createElement('img');img.src=SmartCardsMedia.resolve('assets/'+file);img.alt=alt;img.width=1536;img.height=1024;f.append(img,el('figcaption',clue));hintArea.append(f);});}}
 showHints();const form=document.createElement('form'),label=el('label',c.type==='word'?'Твой ответ':'Твой ответ своими словами');label.htmlFor='demo-answer';const input=document.createElement(c.type==='word'?'input':'textarea');input.id='demo-answer';input.autocomplete='off';input.maxLength=600;input.setAttribute('aria-describedby','demo-feedback');form.append(label,input);const actions=el('div',null,'actions'),check=el('button','Проверить','primary');check.type='submit';actions.append(check);const hintButton=button('Подсказка словами',()=>reveal());actions.append(hintButton);form.append(actions);exercise.append(form);const feedback=el('p',null,'feedback');feedback.id='demo-feedback';feedback.setAttribute('aria-live','polite');exercise.append(feedback);
 function complete(known,note){form.remove();const a=el('div',null,'answer');a.append(el('strong',known?'Сравни с объяснением':'Вспомним вместе'),el('p',c.a));exercise.append(a,button(index===cards.length-1?'Завершить пример':'Следующая карточка',()=>{index++;hints=0;render();exercise.querySelector('h3').setAttribute('tabindex','-1');exercise.querySelector('h3').focus()},'primary'));feedback.textContent=note||(known?'Верно!':'Показ ответа не считается самостоятельным ответом.');feedback.className=known?'feedback success':'feedback';}
 function reveal(){if(hints<c.hints.length){hints++;showHints();feedback.className='feedback';feedback.textContent='Вот подсказка. Попробуй вспомнить.';if(hints===c.hints.length)hintButton.textContent='Показать объяснение';}else complete(false);}
 form.addEventListener('submit',event=>{event.preventDefault();const text=input.value.trim();if(!norm(text)){feedback.textContent='Напиши ответ или открой подсказку.';input.focus();return;}
  if(!window.SmartCardsAnswers){feedback.textContent='Проверка ответа не загрузилась. Обнови страницу или открой подсказку.';return;}
  const verdict=SmartCardsAnswers.review(text,c,basis||undefined);
  if(verdict.accepted){complete(true,previous?'Верно! Теперь мысль понятна. Сравни с объяснением.':'Верно!');return;}
  misses++;previous=text;if(!verdict.vetoed)basis=basis?basis+' '+text:text;
  if(misses>Math.max(1,c.hints.length)){complete(false,'Пока не удалось понять твою мысль. Сравни свой ответ с объяснением.');return;}
  if(hints<c.hints.length){hints++;showHints();if(hints===c.hints.length)hintButton.textContent='Показать объяснение';}
  const followUp=misses===1?verdict.question:'Пока не вижу этой мысли. Посмотри на новую подсказку и дополни ответ.';
  feedback.className='feedback ask';feedback.textContent=(verdict.vetoed?'Подумай ещё раз. ':'')+followUp;
  feedback.append(el('span','Ты уже ответил(а): «'+text+'»','said'));
  input.value='';input.placeholder=followUp?'Ответь на уточнение…':'';input.focus();});
}
function renderWord(c){
 const selected=new Set(), row=el('div',null,'slots'),clues=el('div'),keys=el('div',null,'letter-keys'),actions=el('div',null,'actions'),feedback=el('p',null,'feedback');
 let shown=0,done=false,help=false;
 const form=el('form'), label=el('label','Твой ответ'), input=el('input'), check=el('button','Проверить','primary');
 label.htmlFor='demo-word-answer';input.id='demo-word-answer';input.autocomplete='off';check.type='submit';input.type='hidden';form.append(row,input,check);
 form.addEventListener('submit',e=>{e.preventDefault();if(!norm(input.value))return;if(norm(input.value)===norm(c.a)){finish(true);}else{feedback.textContent='Неверно. Попробуй ещё раз или открой подсказку.';row.querySelector('input')?.focus();}});
 keys.hidden=true;
 const toggle=button('Не помню — выбрать буквы',()=>{help=!help;keys.hidden=!help;check.hidden=help;slots();toggle.textContent=help?'Напечатать ответ самостоятельно':'Не помню — выбрать буквы';if(!help)row.querySelector('input')?.focus();});
 feedback.setAttribute('aria-live','polite');row.setAttribute('aria-label','Ответ');
 const keyOf=s=>s.toUpperCase().replaceAll('Ё','Е');
 const letters=[...c.a], answer=new Set(letters.filter(x=>!/[\s–—-]/u.test(x)).map(keyOf));
 function slots(full=false){
  row.replaceChildren();
  if(!help&&!full){
   const values=[...input.value];
   const fields=[];
   function save(){input.value=fields.map(f=>f.value).join('');}
   letters.forEach((letter,i)=>{
    const cell=el('input',null,'slot slot-input');cell.type='text';cell.value=values[i]||'';cell.autocomplete='off';cell.spellcheck=false;cell.setAttribute('aria-label',`Буква ${i+1} из ${letters.length}`);
    cell.addEventListener('focus',()=>cell.select());
    cell.addEventListener('input',()=>{const chars=[...cell.value.toUpperCase().replace(/\s/g,'')];cell.value=chars[0]||'';chars.slice(1).forEach((ch,j)=>{if(fields[i+j+1])fields[i+j+1].value=ch;});save();if(chars.length)fields[Math.min(i+chars.length,fields.length-1)].focus();});
    cell.addEventListener('keydown',e=>{if(e.key==='Backspace'&&!cell.value&&i>0){e.preventDefault();fields[i-1].value='';save();fields[i-1].focus();}if(e.key==='ArrowLeft'&&i>0){e.preventDefault();fields[i-1].focus();}if(e.key==='ArrowRight'&&i<letters.length-1){e.preventDefault();fields[i+1].focus();}});
    fields.push(cell);row.append(cell);
   });
  }else letters.forEach(l=>{const gap=/[\s–—-]/u.test(l),visible=full||selected.has(keyOf(l));row.append(el('span',gap?l:visible?l:'_',gap?'slot gap':visible?'slot reveal':'slot'));});
 }

 function finish(known){done=true;slots(true);check.remove();input.remove();keys.remove();actions.replaceChildren();feedback.textContent=known?'Верно!':'Ответ открыт. Попробуй вспомнить его самостоятельно в следующий раз.';feedback.className=known?'feedback success':'feedback';exercise.append(el('p',c.a,'answer'));actions.append(button('Следующая карточка',()=>{index++;hints=0;render();const heading=exercise.querySelector('h3');heading.tabIndex=-1;heading.focus()},'primary'));}
 const buttons=new Map();
 function pick(ch){ch=keyOf(ch);if(done||selected.has(ch)||!buttons.has(ch))return;selected.add(ch);const hit=answer.has(ch),b=buttons.get(ch);b.disabled=true;b.classList.add(hit?'hit':'miss');b.setAttribute('aria-label',ch+(hit?', есть в ответе':', нет в ответе'));slots();feedback.textContent=hit?'«'+ch+'» есть в ответе.':'«'+ch+'» нет в ответе. Попробуй другую.';if([...answer].every(l=>selected.has(l)))finish(true);}
 for(const ch of 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ0123456789'){const b=button(ch,()=>pick(ch),'letter-key');buttons.set(ch,b);keys.append(b);}
 const hint=button('Подсказка словами',()=>{clues.append(el('p',c.clues[shown++],'word-clue'));if(shown===c.clues.length)hint.disabled=true;});
 actions.append(toggle,hint,button('Показать ответ',()=>finish(false)));
 exercise.append(form,el('p','Нажми на клеточки и напечатай ответ. Если трудно — открой подсказку.'),clues,keys,feedback,actions);
 exercise.onkeydown=e=>{if(!help||done||e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1)return;if(buttons.has(keyOf(e.key))){e.preventDefault();pick(e.key);}};
 slots();
}
render();
