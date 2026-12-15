const $ = id => document.getElementById(id);
const EXAM_INFO = {
  exam200: {label: 'ЭКЗАМЕН № 1', title: 'Экзамен на 200 вопросов', sourceCount: 199},
  exam250: {label: 'ЭКЗАМЕН № 2', title: 'Экзамен на 250 вопросов', sourceCount: 251}
};
let currentExam = 'exam200';
let selectedCount = 20;
let quiz = [], index = 0, correct = 0, locked = false;

const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function showOnly(id) {
  ['examSelect', 'start', 'quiz', 'result'].forEach(name => $(name).classList.toggle('hidden', name !== id));
}

document.querySelectorAll('.exam-card').forEach(btn => btn.addEventListener('click', () => {
  currentExam = btn.dataset.exam;
  const info = EXAM_INFO[currentExam];
  $('chosenExamLabel').textContent = info.label;
  $('chosenExamTitle').textContent = info.title;
  $('allCountLabel').textContent = `Все ${EXAMS[currentExam].length} вопросов`;
  document.querySelectorAll('.mode').forEach(x => x.classList.remove('selected'));
  document.querySelector('.mode[data-count="20"]').classList.add('selected');
  selectedCount = 20;
  showOnly('start');
}));

document.querySelectorAll('.mode').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.mode').forEach(x => x.classList.remove('selected'));
  btn.classList.add('selected');
  selectedCount = btn.dataset.count === 'all' ? 'all' : Number(btn.dataset.count);
}));

function start() {
  const source = EXAMS[currentExam];
  const selected = shuffle(source).slice(0, selectedCount === 'all' ? source.length : Math.min(selectedCount, source.length));
  quiz = selected.map(q => {
    const opts = shuffle(q.opts.map((text, i) => ({text, correct: i === 0})));
    return {number: q.number, question: q.q, opts};
  });
  index = 0; correct = 0; locked = false;
  $('quizExamLabel').textContent = EXAM_INFO[currentExam].label;
  showOnly('quiz');
  renderQuestion();
}

function renderQuestion() {
  locked = false;
  const q = quiz[index];
  $('progressText').textContent = `Вопрос ${index + 1} из ${quiz.length}`;
  $('scoreLive').textContent = `Верно: ${correct}`;
  $('progressBar').style.width = `${index / quiz.length * 100}%`;
  $('questionNumber').textContent = `ВОПРОС ИЗ ДОКУМЕНТА № ${q.number}`;
  $('questionText').textContent = q.question;
  $('answers').innerHTML = '';
  $('feedback').className = 'feedback hidden';
  $('feedback').textContent = '';
  $('nextBtn').disabled = true;
  $('nextBtn').textContent = index === quiz.length - 1 ? 'Посмотреть результат' : 'Следующий вопрос';

  q.opts.forEach((opt, i) => {
    const button = document.createElement('button');
    button.className = 'answer'; button.type = 'button';
    const letter = document.createElement('span');
    letter.className = 'letter'; letter.textContent = String.fromCharCode(65 + i);
    const label = document.createElement('span'); label.className = 'answer-text'; label.textContent = opt.text;
    button.append(letter, label);
    button.addEventListener('click', () => choose(i));
    $('answers').appendChild(button);
  });
}

function choose(choice) {
  if (locked) return;
  locked = true;
  const q = quiz[index];
  const buttons = [...$('answers').children];
  const picked = q.opts[choice];
  const rightIndex = q.opts.findIndex(x => x.correct);
  buttons.forEach((button, i) => {
    button.disabled = true;
    if (q.opts[i].correct) button.classList.add('correct');
    else if (i === choice) button.classList.add('wrong');
    else button.classList.add('muted');
  });
  const feedback = $('feedback');
  if (picked.correct) {
    correct++;
    feedback.textContent = 'Верно! Ответ засчитан.';
    feedback.className = 'feedback good';
  } else {
    feedback.textContent = `Неправильно. Правильный ответ: ${q.opts[rightIndex].text}`;
    feedback.className = 'feedback bad';
  }
  $('scoreLive').textContent = `Верно: ${correct}`;
  $('nextBtn').disabled = false;
}

function next() {
  if (!locked) return;
  if (index < quiz.length - 1) { index++; renderQuestion(); }
  else showResult();
}

function showResult() {
  showOnly('result');
  const wrong = quiz.length - correct;
  $('resultExamTitle').textContent = `${EXAM_INFO[currentExam].label} · результат`;
  $('correctCount').textContent = correct;
  $('totalCount').textContent = quiz.length;
  $('wrongCount').textContent = wrong;
  $('percent').textContent = `${Math.round(correct / quiz.length * 100)}%`;
}

$('startBtn').addEventListener('click', start);
$('nextBtn').addEventListener('click', next);
$('restartBtn').addEventListener('click', start);
$('homeBtn').addEventListener('click', () => showOnly('examSelect'));
$('backToExams').addEventListener('click', () => showOnly('examSelect'));
$('quitBtn').addEventListener('click', () => {
  if (confirm('Завершить тест и перейти к выбору экзамена? Текущий результат не будет сохранён.')) showOnly('examSelect');
});
