const $ = id => document.getElementById(id);
let selectedCount = 20, quiz = [], index = 0, correct = 0, locked = false;
const shuffle = arr => { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };

document.querySelectorAll('.mode').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.mode').forEach(x=>x.classList.remove('selected'));
  btn.classList.add('selected'); selectedCount=Number(btn.dataset.count);
}));
function start(){
  quiz=shuffle(QUESTIONS).slice(0,Math.min(selectedCount,QUESTIONS.length)).map(q=>{
    const opts=shuffle(q.opts.map((text,i)=>({text,correct:i===0})));
    return {question:q.q,opts};
  });
  index=0;correct=0;locked=false;
  $('start').classList.add('hidden');$('result').classList.add('hidden');$('quiz').classList.remove('hidden');
  renderQuestion();
}
function renderQuestion(){
  locked=false;const q=quiz[index];
  $('progressText').textContent=`Вопрос ${index+1} из ${quiz.length}`;
  $('scoreLive').textContent=`Верно: ${correct}`;
  $('progressBar').style.width=`${index/quiz.length*100}%`;
  $('questionNumber').textContent=`ВОПРОС ${index+1}`;
  $('questionText').textContent=q.question;
  $('answers').innerHTML='';$('feedback').className='feedback hidden';$('feedback').textContent='';
  $('nextBtn').disabled=true;
  q.opts.forEach((opt,i)=>{
    const b=document.createElement('button');b.className='answer';b.type='button';
    const letter=document.createElement('span');letter.className='letter';letter.textContent=String.fromCharCode(65+i);
    const label=document.createElement('span');label.textContent=opt.text;
    b.append(letter,label);b.addEventListener('click',()=>choose(i));$('answers').appendChild(b);
  });
  $('nextBtn').textContent=index===quiz.length-1?'Посмотреть результат':'Следующий вопрос';
}
function choose(choice){
  if(locked)return;locked=true;
  const q=quiz[index],buttons=[...$('answers').children],picked=q.opts[choice];
  const rightIndex=q.opts.findIndex(x=>x.correct);
  buttons.forEach((b,i)=>{b.disabled=true;if(q.opts[i].correct)b.classList.add('correct');else if(i===choice)b.classList.add('wrong');else b.classList.add('muted');});
  const fb=$('feedback');
  if(picked.correct){correct++;fb.textContent='Верно! Ответ засчитан.';fb.className='feedback good';}
  else{fb.textContent=`Неправильно. Правильный ответ: ${q.opts[rightIndex].text}`;fb.className='feedback bad';}
  $('scoreLive').textContent=`Верно: ${correct}`;$('nextBtn').disabled=false;
}
function next(){if(!locked)return;if(index<quiz.length-1){index++;renderQuestion();}else showResult();}
function showResult(){
  $('quiz').classList.add('hidden');$('result').classList.remove('hidden');
  const wrong=quiz.length-correct;
  $('correctCount').textContent=correct;$('totalCount').textContent=quiz.length;$('wrongCount').textContent=wrong;
  $('percent').textContent=`${Math.round(correct/quiz.length*100)}%`;
}
$('startBtn').addEventListener('click',start);$('nextBtn').addEventListener('click',next);$('restartBtn').addEventListener('click',start);
$('homeBtn').addEventListener('click',()=>{$('result').classList.add('hidden');$('start').classList.remove('hidden');});
