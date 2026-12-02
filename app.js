const chapters = [
  { number: 1, title: 'Introduction to Java', description: 'Get to know Java, the JVM, and what happens when your first program runs.', group: 'foundations', topics: ['Java', 'JVM', 'JRE', 'JDK', 'Hello World'], lesson: '01-Introduction-to-Java/README.md', practice: '01-Introduction-to-Java/Hello.java' },
  { number: 2, title: 'Java Installation & Setup', description: 'Set up the JDK, choose your tools, and run Java from the terminal.', group: 'foundations', topics: ['JDK', 'installation', 'setup', 'environment', 'terminal'], lesson: '02-Java-Installation-and-Setup/README.md', practice: '02-Java-Installation-and-Setup/HelloWorld.java' },
  { number: 3, title: 'Java Basics', description: 'Learn syntax, variables, data types, operators, and how to read input.', group: 'foundations', topics: ['syntax', 'variables', 'data types', 'operators', 'Scanner'], lesson: '03-Java-Basics/README.md', practice: '03-Java-Basics/Practice-Programs/README.md' },
  { number: 4, title: 'Control Flow', description: 'Make decisions, repeat work with loops, and guide the flow of a program.', group: 'foundations', topics: ['if', 'switch', 'loops', 'break', 'continue'], lesson: '04-Java-Control-Flow/README.md', practice: '04-Java-Control-Flow/Practice-Programs/README.md' },
  { number: 5, title: 'Methods & Constructors', description: 'Organize code into reusable methods and initialize objects with constructors.', group: 'foundations', topics: ['methods', 'parameters', 'return', 'constructors', 'recursion'], lesson: '05-Java-Methods-and-Constructors/README.md', practice: '05-Java-Methods-and-Constructors/Practice-Programs/README.md' },
  { number: 6, title: 'Object-Oriented Programming', description: 'Model real ideas with classes, objects, inheritance, and polymorphism.', group: 'foundations', topics: ['OOP', 'classes', 'objects', 'inheritance', 'polymorphism'], lesson: '06-Java-OOP/README.md', practice: '06-Java-OOP/Practice-Programs/README.md' },
  { number: 7, title: 'Java Arrays', description: 'Store, search, sort, and transform groups of values and matrices.', group: 'practice', topics: ['arrays', 'search', 'sort', 'matrix', 'elements'], lesson: '07-Java-Arrays/README.md', practice: '07-Java-Arrays/Practice-Programs/README.md' },
  { number: 8, title: 'Java Strings', description: 'Explore text, String methods, immutability, and useful text-processing patterns.', group: 'practice', topics: ['strings', 'StringBuilder', 'text', 'characters', 'immutability'], lesson: '08-Java-Strings/README.md', practice: '08-Java-Strings/Practice-Programs/README.md' },
  { number: 9, title: 'Exception Handling', description: 'Handle errors gracefully with try/catch, custom exceptions, and resources.', group: 'practice', topics: ['exceptions', 'errors', 'try', 'catch', 'finally'], lesson: '09-Java-Exception-Handling/README.md', practice: '09-Java-Exception-Handling/Practice-Programs/README.md' },
  { number: 10, title: 'Collections Framework', description: 'Choose the right List, Set, Queue, or Map to work with groups of data.', group: 'practice', topics: ['collections', 'ArrayList', 'Set', 'Queue', 'Map'], lesson: '10-Java-Collections-Framework/README.md', practice: '10-Java-Collections-Framework/Practice-Programs/README.md' },
  { number: 11, title: 'Java 8 Features', description: 'Write expressive code with lambdas, functional interfaces, streams, and Optional.', group: 'modern', topics: ['Java 8', 'lambda', 'streams', 'Optional', 'functional'], lesson: '11-Java-8-Features/README.md', practice: '11-Java-8-Features/Practice-Programs/README.md' },
  { number: 12, title: 'Multithreading', description: 'Run work concurrently and learn about synchronization and thread safety.', group: 'modern', topics: ['threads', 'concurrency', 'synchronization', 'Executor', 'parallel'], lesson: '12-Java-Multithreading/README.md', practice: '12-Java-Multithreading/Practice-Programs/README.md' },
  { number: 13, title: 'Java JDBC', description: 'Connect Java to a database and explore queries, transactions, and JDBC patterns.', group: 'modern', topics: ['JDBC', 'database', 'SQL', 'PreparedStatement', 'transactions'], lesson: '13-Java-JDBC/README.md', practice: '13-Java-JDBC/Practice-Programs/README.md' }
];

const quiz = [
  {
    topic: 'JAVA BASICS',
    question: 'Which method is the usual starting point of a Java application?',
    options: ['start()', 'main()', 'run()', 'init()'],
    answer: 1,
    explanation: 'The Java launcher looks for the main method to begin running your program.'
  },
  {
    topic: 'OBJECT-ORIENTED JAVA',
    question: 'Which keyword creates a new object from a class?',
    options: ['this', 'class', 'new', 'static'],
    answer: 2,
    explanation: 'Use new to create an object, for example: new Student().'
  },
  {
    topic: 'JAVA 8',
    question: 'Which Java 8 feature lets you pass behavior as a short expression?',
    options: ['Lambda expression', 'Package', 'Constructor', 'Primitive type'],
    answer: 0,
    explanation: 'A lambda expression represents behavior and is commonly used with functional interfaces.'
  }
];

const progressKey = 'java-trail-completed-v1';
const chapterGrid = document.querySelector('#chapter-grid');
const searchInput = document.querySelector('#chapter-search');
const filterButtons = [...document.querySelectorAll('.filter-button')];
const resultsLabel = document.querySelector('#results-label');
const emptyState = document.querySelector('#empty-state');
let activeFilter = 'all';
let completed = loadProgress();

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) || '[]');
    return new Set(Array.isArray(saved) ? saved.filter(number => Number.isInteger(number) && number >= 1 && number <= chapters.length) : []);
  } catch (error) {
    console.warn('Could not read saved lesson progress.', error);
    return new Set();
  }
}

function saveProgress() {
  try {
    localStorage.setItem(progressKey, JSON.stringify([...completed]));
  } catch (error) {
    console.warn('Could not save lesson progress in this browser.', error);
  }
}

function createChapterCard(chapter) {
  const isComplete = completed.has(chapter.number);
  const card = document.createElement('article');
  card.className = 'chapter-card';
  card.dataset.group = chapter.group;
  card.dataset.number = chapter.number;
  card.innerHTML = `
    <div class="card-top">
      <span class="chapter-number">CHAPTER ${String(chapter.number).padStart(2, '0')}</span>
      <button class="done-toggle" type="button" aria-pressed="${isComplete}" aria-label="${isComplete ? 'Mark' : 'Mark'} chapter ${chapter.number} ${isComplete ? 'not completed' : 'completed'}">
        <span class="done-check" aria-hidden="true">${isComplete ? '✓' : ''}</span>${isComplete ? 'Done' : 'Mark done'}
      </button>
    </div>
    <h3>${chapter.title}</h3>
    <p>${chapter.description}</p>
    <div class="card-links">
      <a href="lesson.html?path=${encodeURIComponent(chapter.lesson)}">Read lesson <span aria-hidden="true">→</span></a>
      <a href="${chapter.practice}">${chapter.number <= 2 ? 'Open example' : 'Practice programs'} <span aria-hidden="true">↗</span></a>
    </div>`;
  card.querySelector('.done-toggle').addEventListener('click', () => {
    if (completed.has(chapter.number)) completed.delete(chapter.number);
    else completed.add(chapter.number);
    saveProgress();
    updateProgress();
    renderChapters();
  });
  return card;
}

function renderChapters() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = chapters.filter(chapter => {
    const matchesSearch = `${chapter.title} ${chapter.description} ${chapter.topics.join(' ')}`.toLowerCase().includes(query);
    const matchesFilter = activeFilter === 'all'
      || chapter.group === activeFilter
      || (activeFilter === 'completed' && completed.has(chapter.number));
    return matchesSearch && matchesFilter;
  });

  chapterGrid.replaceChildren(...visible.map(createChapterCard));
  emptyState.hidden = visible.length > 0;
  chapterGrid.hidden = visible.length === 0;
  resultsLabel.textContent = visible.length === chapters.length && activeFilter === 'all' && !query
    ? `Showing all ${chapters.length} chapters`
    : `Showing ${visible.length} of ${chapters.length} chapters`;
}

function updateProgress() {
  const count = completed.size;
  const percent = Math.round(count / chapters.length * 100);
  document.querySelector('#progress-count').textContent = `${count} of ${chapters.length}`;
  document.querySelector('#progress-percent').textContent = `${percent}%`;
  document.querySelector('#progress-ring').style.background = `conic-gradient(var(--green) ${percent}%, #e8eee6 0)`;
  document.querySelector('#progress-ring').setAttribute('aria-label', `${percent} percent complete`);
  document.querySelector('#completed-filter-count').textContent = count;
}

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(filter => {
      const selected = filter === button;
      filter.classList.toggle('is-active', selected);
      filter.setAttribute('aria-pressed', String(selected));
    });
    renderChapters();
  });
});

document.querySelectorAll('[data-roadmap-filter]').forEach(link => {
  link.addEventListener('click', () => {
    const filter = link.dataset.roadmapFilter;
    activeFilter = filter;
    filterButtons.forEach(button => {
      const selected = button.dataset.filter === filter;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    renderChapters();
  });
});

searchInput.addEventListener('input', renderChapters);
document.querySelector('#clear-filters').addEventListener('click', () => {
  searchInput.value = '';
  activeFilter = 'all';
  filterButtons.forEach(button => {
    const selected = button.dataset.filter === 'all';
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  renderChapters();
  searchInput.focus();
});

document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

let currentQuestion = 0;
let answered = false;
function renderQuestion() {
  const question = quiz[currentQuestion];
  document.querySelector('#quiz-topic').textContent = question.topic;
  document.querySelector('#quiz-question').textContent = question.question;
  document.querySelector('#quiz-step-label').textContent = `Question ${currentQuestion + 1} of ${quiz.length}`;
  document.querySelector('#quiz-progress-bar').style.width = `${(currentQuestion + 1) / quiz.length * 100}%`;
  document.querySelector('#quiz-feedback').textContent = '';
  document.querySelector('#quiz-next').hidden = true;
  document.querySelector('#quiz-restart').hidden = true;
  const options = document.querySelector('#quiz-options');
  options.replaceChildren(...question.options.map((text, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiz-option';
    button.innerHTML = `<span class="option-letter">${String.fromCharCode(65 + index)}</span>${text}`;
    button.addEventListener('click', () => chooseAnswer(index));
    return button;
  }));
  answered = false;
}

function chooseAnswer(index) {
  if (answered) return;
  answered = true;
  const question = quiz[currentQuestion];
  const options = [...document.querySelectorAll('.quiz-option')];
  options.forEach((option, optionIndex) => {
    option.disabled = true;
    if (optionIndex === question.answer) option.classList.add('is-correct');
    else if (optionIndex === index) option.classList.add('is-incorrect');
  });
  const correct = index === question.answer;
  document.querySelector('#quiz-feedback').textContent = `${correct ? 'That’s right!' : 'Not quite.'} ${question.explanation}`;
  if (currentQuestion < quiz.length - 1) document.querySelector('#quiz-next').hidden = false;
  else document.querySelector('#quiz-restart').hidden = false;
}

document.querySelector('#quiz-next').addEventListener('click', () => {
  currentQuestion += 1;
  renderQuestion();
});
document.querySelector('#quiz-restart').addEventListener('click', () => {
  currentQuestion = 0;
  renderQuestion();
});

renderChapters();
updateProgress();
renderQuestion();
