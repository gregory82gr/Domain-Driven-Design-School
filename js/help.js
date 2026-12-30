/* Help content. Each section has an id used as #/help/<id>; the header help button opens the section for the current page. */
window.DDD = window.DDD || {};

DDD.help = [
  { id: 'start', icon: '\u2726', title: 'Getting started', html: `
<p><b>DDD School</b> teaches Domain-Driven Design in C# with one example that grows: NEXUS-1, a demonstrator of a power plant console. A second project, a small bank, uses the same ideas in another domain. The app is free, works offline and keeps your progress only on this device.</p>
<p>You should be able to read C#: classes, interfaces, lists. You don\u2019t need to know DDD or power plants. Technical design also uses a database: there it helps if you have used EF Core once.</p>
<h3>A good first path (6 to 9 hours)</h3>
<ol class="path">
  <li><a href="#/why"><b>Overview</b></a>: how DDD differs from object-oriented design, what each one is for, and what is known about DDD in critical systems.</li>
  <li><a href="#/why/how-we-got-here"><b>How we got here</b></a>: a slow beginning, with five questions and one example.</li>
  <li><a href="#/why/not-a-luxury"><b>Why DDD is not a luxury</b></a>: what a project can\u2019t skip, and what it may leave out.</li>
  <li><a href="#/why/two-truths"><b>DDD in one example</b></a>: why two correct programs can contradict each other.</li>
  <li><a href="#/why/three-designs"><b>Strategic, tactical and technical design</b></a>: the difference, and which question belongs to which.</li>
  <li><a href="#/labs/nexus-1"><b>Sprint 1</b></a>: a safety net for the code you inherit.</li>
  <li><a href="#/tactical/value-objects"><b>Value objects</b></a>, then <a href="#/labs/nexus-2"><b>sprint 2</b></a>.</li>
  <li><a href="#/tactical/entities"><b>Entities</b></a> and <a href="#/tactical/root-cause-case"><b>aggregates</b></a>, then <a href="#/labs/nexus-3"><b>sprint 3</b></a>.</li>
  <li><a href="#/distinctions"><b>Fine distinctions</b></a>: whenever two words look the same to you.</li>
</ol>
<p>After that, follow the parts from top to bottom. Each lesson links to the next one. When you have learned enough for a sprint, the lesson also links to the project.</p>
<p data-time></p>
<h3>Studying one lesson (about 20 minutes, plus practice)</h3>
<ol>
  <li>Read <b>Learn</b>, and play with every tool. Guess first, then press.</li>
  <li>Do the exercises in <b>Practice</b>. There is no score.</li>
  <li>Take the <b>Quiz</b>. With 80% or more the lesson is marked complete with a \u2713.</li>
</ol>` },

  { id: 'organize', icon: '\u2630', title: 'How the app is organized', html: `
<ul>
  <li><b>Parts</b>: Why DDD, then strategic, tactical and technical design, then the C# projects. The chapters in the menu have the established names of DDD. The sidebar (the \u2630 button on phones) and the bar at the bottom lead to them.</li>
  <li><b>Overview</b>: the first page of a section explains its big ideas. The one of <a href="#/why">Why DDD</a> compares DDD with object-oriented design, and <a href="#/why/ood-and-ddd">a lesson</a> goes through it with examples.</li>
  <li><b>All DDD concepts</b>: <a href="#/concepts">every standard term</a> on one page, with its lesson or its entry in the glossary.</li>
  <li><b>Companion</b>: this mark means that a pattern, such as outbox or saga, is often used with DDD but comes from <a href="#/technical">somewhere else</a>.</li>
  <li><b>Fine distinctions</b>: <a href="#/distinctions">pairs of concepts</a> that are easy to confuse. The ones that belong to a lesson also appear inside it.</li>
  <li><b>Open questions</b>: <a href="#/questions">design questions</a> without one right answer. You decide, and then you meet the strongest argument against you.</li>
  <li><b>Practice by level</b>: <a href="#/practice">all exercises</a>, from recognizing something to judging a case.</li>
  <li><b>Sources</b>: every lesson ends with the places to read on, and to cite.</li>
  <li><b>In critical systems</b>: a box in every lesson about what the idea offers there, and where its limits are. <a href="#/critical">All of them on one page</a>.</li>
  <li><b>Mixed test</b>: ten random questions from the quizzes of a section, when it has enough of them.</li>
  <li><b>Top bar</b>: search, glossary, help for the page you are on, About, and dark mode.</li>
</ul>` },

  { id: 'learn', icon: '\u{1F4D6}', title: 'The Learn tab', html: `
<p>Every idea is explained three times, always in the same order:</p>
<ol>
  <li><b>Picture it</b>: a comparison from everyday life.</li>
  <li><b>See it</b>: something to play with or to look at. Read \u201CHow to use this\u201D first.</li>
  <li><b>Name it</b>: the real term, and how it looks in C#.</li>
</ol>
<p>After the ideas come the fine distinctions of the lesson, what it all means for your code, critical systems, common misunderstandings and a summary.</p>
<p>In a diagram, tap a part to read about it. Tap <b>Fit to screen</b> to see all of a wide diagram.</p>` },

  { id: 'distinctions', icon: '\u2260', title: 'Fine distinctions', html: `
<p>Much of DDD is hard because two words look alike. <a href="#/distinctions">Every card</a> has the question that tells them apart, both sides next to each other, and what it costs to mix them up.</p>
<p>Under <b>Try it</b> you decide which side some real cases belong to. Every answer is explained. When all of them are right, the card gets a \u2713.</p>` },

  { id: 'practice', icon: '\u270E', title: 'The Practice tab', html: `
<ul>
  <li><b>Sort them</b> and <b>Put them in order</b>: tap the group a sentence belongs to, or the step that comes next.</li>
  <li><b>Fill the gaps</b>: type the missing words of a small C# example. <b>Check</b> gives a hint for every gap that is still open.</li>
  <li><b>Write it yourself</b>: write one small class. <b>Check</b> marks the parts it finds.</li>
  <li><b>Find the flaw</b>: code that compiles, or sentences that sound good. Tap the line where something is wrong. Tap any other line, and often you read why it is all right.</li>
  <li><b>Judge a case</b>: decide, write down why, and compare. Then a new fact arrives, and you decide again. There is no right answer. Our arguments are only there to be compared with yours.</li>
</ul>
<p>The steps go from level 1 to level 5: recognize, complete, write, find the flaw, judge. Most lessons don\u2019t use all five. <a href="#/practice">Practice by level</a> shows every exercise, and what you have done.</p>
<p>The app has no C# compiler, so <b>Write it yourself</b> only <b>looks for the parts</b> of the answer in your text. It can miss a correct answer that is written in another way. Open <b>Show a solution</b>, compare, and mark the step as done yourself. For the real compiler and real tests, there is the <a href="#/labs">project</a>.</p>` },

  { id: 'quiz', icon: '\u2713', title: 'Quizzes and progress', html: `
<ul>
  <li>Every answer comes with an explanation, right or wrong. Score <b>80% or more</b> to complete a lesson. Your best score is kept.</li>
  <li>A sprint is marked complete on its Reflect tab.</li>
  <li>Progress is stored only in this browser on this device. You can <a href="#/help/transfer">move it with a file</a>.</li>
</ul>
<div data-reset></div>` },

  { id: 'labs', icon: '\u2697', title: 'The C# projects', html: `
<p>Both projects are real .NET 10 code in the <a data-repo target="_blank" rel="noopener">repository</a>: NEXUS-1 under <code>labs/01-nexus</code> and Alcyone Bank under <code>labs/02-bank</code>. Every sprint has a <code>starter/</code> to work in and a <code>solution/</code> to compare with.</p>
<ul>
  <li><b>Brief</b>: the ticket and the commands to get the code.</li>
  <li><b>Diagnose</b>: click a problem to see where it is in the code. Answer the questions before you open the answers.</li>
  <li><b>Design</b>: a clickable diagram, the decisions behind it, and hints that you open one at a time.</li>
  <li><b>Refactor</b>: small steps, common mistakes and the solution.</li>
  <li><b>Tests</b>: the tests that say when you are done.</li>
  <li><b>Reflect</b>: questions, a code review and a checklist. Tick every box to mark the sprint complete.</li>
</ul>
<p>In the starter folder, run <code>dotnet test Nexus.Tests</code> (green, and must stay so) and <code>dotnet test Nexus.Spec</code> (red until you finish). In the bank they are called <code>Bank.Tests</code> and <code>Bank.Spec</code>.</p>` },

  { id: 'search', icon: '\u2315', title: 'Search and index', html: `
<ul>
  <li>Open the search with the magnifying glass, <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>\u2318</kbd> <kbd>K</kbd> on a Mac) or <kbd>/</kbd>. It covers lessons, their ideas, the fine distinctions, the glossary, the project and this help.</li>
  <li>Move with <kbd>\u2191</kbd> <kbd>\u2193</kbd>, open with <kbd>Enter</kbd>, close with <kbd>Esc</kbd>. Small typing mistakes are forgiven.</li>
  <li>The <a href="#/index">Index</a> lists every page that is ready, by section or from A to Z.</li>
</ul>` },

  { id: 'transfer', icon: '\u21C5', title: 'Move your progress to another device', html: `
<p>The app has no accounts and no server, so your progress travels in a small file that you carry yourself.</p>
<ol>
  <li>On the device that has your progress, press <b>Export progress</b>. A file named <code>ddd-school-progress-</code> and the date is saved.</li>
  <li>Send it to the other device, open this page there, press <b>Import progress</b> and choose the file.</li>
</ol>
<div data-transfer></div>
<p>Importing never deletes anything. The better score of the two devices stays, and completed pages, practice steps, distinctions and ticked boxes are added together. The file holds only your progress, not your name.</p>` },

  { id: 'install', icon: '\u21E9', title: 'Install and use offline', html: `
<p>The app is a Progressive Web App: once installed, it opens in its own window and works without a connection.</p>
<ul>
  <li>Press <b>Install app</b> in the top bar (<b>Install</b> on a phone) or <b>Install for offline use</b> on Home. It opens your browser\u2019s install prompt or shows the steps for your device. The buttons disappear inside the installed app.</li>
  <li><b>Chrome or Edge on a computer or Android</b>: confirm the prompt, or use the install icon in the address bar / the browser menu.</li>
  <li><b>Safari on iPhone or iPad</b>: tap <b>Share</b>, then <b>Add to Home Screen</b>.</li>
  <li><b>Safari on Mac</b>: <b>File \u2192 Add to Dock</b>.</li>
  <li>Everything is cached on first visit, so it also works offline in the browser. An <b>Offline</b> badge appears in the top bar when you have no connection.</li>
  <li><b>Updates</b> are automatic: when a new version is published, the app reloads with it the next time it is online. You never need to clear the cache.</li>
</ul>` },

  { id: 'keyboard', icon: '\u2328', title: 'Keyboard, dark mode and accessibility', html: `
<ul>
  <li><kbd>Tab</kbd> moves through links and controls; the first <kbd>Tab</kbd> offers \u201CSkip to content\u201D.</li>
  <li><kbd>Esc</kbd> closes the search, and the menu on small screens.</li>
  <li>The moon/sun button switches between light and dark. The first time, the app follows your system.</li>
  <li>If your system asks for <b>reduced motion</b>, animations are left out or shortened.</li>
  <li>Color is never the only sign: right and wrong also have \u2713 and \u2717, and a text.</li>
</ul>` },

  { id: 'glossary', icon: '\u{1F4D5}', title: 'The glossary', html: `
<p>The <a href="#/glossary">glossary</a> explains the words of DDD, of NEXUS-1 and of the bank as this school uses them. Each entry links to related words and to the pages where the word matters.</p>` },

  { id: 'privacy', icon: '\u{1F512}', title: 'Privacy', html: `
<ul>
  <li>No accounts, no cookies, no analytics, no ads, no tracking.</li>
  <li>The app stores a few things in your browser: your progress (<code>ddd.progress.v1</code>), the boxes you tick in the project (<code>ddd-lab-\u2026</code>), your theme (<code>ddd.theme</code>), whether diagrams fit the screen (<code>ddd.fit</code>) and the view of the index (<code>ddd.index</code>). They leave your device only if you <a href="#/help/transfer">export your progress</a> yourself.</li>
  <li>You can erase your progress under <a href="#/help/quiz">Quizzes and progress</a>.</li>
  <li>The site is hosted on GitHub Pages, which, like any web server, sees the technical details of each request (such as the IP address) to deliver the pages.</li>
</ul>` }
];

/* About page (#/about). The creator card and the books list are filled in by app.js from DDD.appInfo and DDD.authorBooks. */
DDD.authorBooks = [
  { title: 'From Grid to Core', sub: 'How a Nuclear Power Plant Works, for the Engineer Who Has Never Seen One', slug: 'nexus-1' },
  { title: 'From Flood to Cause', slug: 'fromfloodtocause' },
  { title: 'From Trial to Policy', slug: 'Q-Learning' },
  { title: 'From Entity to Context', slug: 'fromentitytocontext' },
  { title: 'From Schema to System', slug: 'schematosystem' },
  { title: 'From Queue to Core', sub: 'Birth-Death Processes and the Stochastic Foundations of Reactor Kinetics', slug: 'fromqueuetocore' },
  { title: 'From Context to Flow', slug: 'fromcontexttoflow' },
  { title: 'From Domain to Twin', slug: 'fromdomaintotwin' },
  { title: 'From Table to Twin', slug: 'fromtabletotwin' },
  { title: 'From Flow to Services', slug: 'fromflowtoservices' },
  { title: 'From Flow to Proof', slug: 'fromflowtoproof' },
  { title: 'From Core to Contract', slug: 'fromcoretocontract' },
  { title: 'From Blueprint to Core', slug: 'fromblueprinttocore' },
  { title: 'From Certainty to Calibration', slug: 'fromcertaintytocalibration' },
  { title: 'From Services to Runtime', slug: 'fromservicestoruntime' },
  { title: 'From Runtime to Distribution, Volume I', slug: 'fromruntimetodistribution-volumei' },
  { title: 'From Runtime to Distribution, Volume II', slug: 'fromruntimetodistribution-volumeii' },
  { title: 'From Runtime to Distribution, Volume III', slug: 'fromruntimetodistribution-volumeiii' },
  { title: 'From Contract to Container', slug: 'fromcontracttocontainer1' },
  { title: 'From File to Framework', slug: 'fromfiletoframework' },
  { title: 'From Core to Quantum', slug: 'fromcoretoquantum' },
  { title: 'From Stochastic Chaos to Deterministic Certainty', slug: 'fromstochasticchaostodeterministiccertainty' }
];

DDD.about = `
<p><b>DDD School</b> is a free, open-source app that teaches Domain-Driven Design in C#. It doesn\u2019t begin with the names of patterns. It begins with a system that contradicts itself, and introduces an idea when you need it.</p>
<h2>Who it is for</h2>
<p>For developers who read C# and have heard of DDD, but can\u2019t say where object-oriented design ends and DDD begins. And for those who can name an entity, a value object and an aggregate, and still hesitate when they have to choose one.</p>
<h2>What\u2019s inside</h2>
<ul class="about-stats" data-stats></ul>
<h2>How it teaches</h2>
<ul>
  <li><b>One example.</b> The lessons keep coming back to the diagnosis of incidents in NEXUS-1. You learn one domain and not twenty. The second project then uses the same ideas in a small bank.</li>
  <li><b>The fine differences.</b> <a href="#/distinctions">Pairs of concepts</a> with the question that tells them apart.</li>
  <li><b>Honest limits.</b> The school says when DDD is not worth its cost. For critical systems, it separates what was measured from what is only reasoned.</li>
  <li><b>C# that compiles.</b> The code of the lessons, the exercises and both projects is compiled with .NET 10.</li>
  <li><b>Your own work.</b> You are not done when you have read about an aggregate, but when your tests are green.</li>
</ul>
<h2>What NEXUS-1 is not</h2>
<p>NEXUS-1 is an example for teaching. It doesn\u2019t describe a real plant, its numbers are invented, and nothing in this school is a guide for building safety systems. Those are built under standards, reviews and approvals that go far beyond any way of writing C#.</p>
<h2>Sources and further reading</h2>
<ul>
  <li>E. Evans, <em>Domain-Driven Design: Tackling Complexity in the Heart of Software</em> (2003).</li>
  <li>V. Vernon, <em>Implementing Domain-Driven Design</em> (2013) and <em>Effective Aggregate Design</em> (2011).</li>
  <li>V. Khononov, <em>Learning Domain-Driven Design</em> (2021).</li>
  <li>M. Feathers, <em>Working Effectively with Legacy Code</em> (2004), for characterization tests.</li>
  <li>G. Agathangelidis, <em>From Domain to Twin</em>, <em>From Context to Flow</em>, <em>From Flood to Cause</em> and <em>From File to Framework</em>, for the NEXUS-1 domain.</li>
  <li>The studies about critical systems are linked in the <a href="#/why">overview of Why DDD</a>.</li>
</ul>
<h2>Technical details</h2>
<ul>
  <li>A static web app in plain JavaScript, HTML and CSS, without frameworks or external services. It grew out of <a href="https://gregory82gr.github.io/design-patterns/" target="_blank" rel="noopener">Design Patterns School</a>.</li>
  <li>Installable, works offline, hosted on GitHub Pages.</li>
  <li><a data-repo target="_blank" rel="noopener">Source code on GitHub \u2192</a></li>
</ul>
<p class="muted small" data-version></p>`;
