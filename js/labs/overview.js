/* Overview of the project section (shown on #/labs). */
window.DDD = window.DDD || {};
DDD.theory = DDD.theory || {};
DDD.theory.labs = [
  {
    title: 'Why a project',
    html: `<p>In a lesson you recognize a good model. In the project you make one, out of code that works and hurts. You inherit the diagnostics part of NEXUS-1, a class that anybody can change, and you repair it without stopping it.</p>
<p>There are two projects. <a href="#/labs/lab-nexus"><b>NEXUS-1</b></a> goes with the lessons, one step after the other, and its difficult part is the <b>meaning</b> of the words. <a href="#/labs/lab-bank"><b>Alcyone Bank</b></a> is shorter and comes afterwards. There, a second difficulty joins in: money must not appear or disappear, not even in a power cut. It ends with a decision that many teams face: one program or services?</p>
<p>The solution of one sprint is the beginning of the next, as at work. If something goes wrong, you can always start the next sprint from its <code>starter</code> folder.</p>`
  },
  {
    title: 'How a sprint works',
    html: `<ol>
<li><b>Brief</b>: what the team needs, and the commands to get the code.</li>
<li><b>Diagnose</b>: the code you inherit, and what is wrong with it.</li>
<li><b>Design</b>: a diagram, the decisions, the alternatives, and hints if you get stuck.</li>
<li><b>Refactor</b>: small steps and typical mistakes. The solution is here too, closed until you open it.</li>
<li><b>Tests</b>: the tests that say when you are done.</li>
<li><b>Reflect</b>: questions, a code review and a checklist.</li>
</ol>
<p>Two test projects go with you. The one that ends with <code>.Tests</code> is green when you start and must stay green. The one that ends with <code>.Spec</code> is red when you start, and you turn it green.</p>`
  },
  {
    title: 'What you need',
    html: `<p>The <a href="https://dotnet.microsoft.com/download" target="_blank" rel="noopener">.NET 10 SDK</a>, git and any editor. Sprint 5 uses EF Core, so it helps if you have worked with it once.</p>
<p>You can do a sprint of NEXUS-1 as soon as you have read up to the lesson in this table. The <a href="#/labs/lab-bank">page of the bank</a> has a table of its own.</p>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Sprint</th><th>Read up to</th></tr></thead><tbody>
<tr><td data-label="Sprint">1</td><td data-label="Read up to"><a href="#/why/two-truths">One incident, two truths</a></td></tr>
<tr><td data-label="Sprint">2</td><td data-label="Read up to"><a href="#/tactical/value-objects">Value objects</a></td></tr>
<tr><td data-label="Sprint">3</td><td data-label="Read up to"><a href="#/tactical/root-cause-case">The aggregate</a></td></tr>
<tr><td data-label="Sprint">4</td><td data-label="Read up to"><a href="#/tactical/specifications">Specifications</a></td></tr>
<tr><td data-label="Sprint">5</td><td data-label="Read up to"><a href="#/application/read-models">Read models</a></td></tr>
<tr><td data-label="Sprint">6</td><td data-label="Read up to"><a href="#/application/testing">Tests that speak the language</a></td></tr>
<tr><td data-label="Sprint">7</td><td data-label="Read up to"><a href="#/contexts/inbox">Inbox</a></td></tr>
<tr><td data-label="Sprint">8</td><td data-label="Read up to"><a href="#/contexts/contract-versions">Contracts that change</a></td></tr>
</tbody></table></div>`
  }
];
