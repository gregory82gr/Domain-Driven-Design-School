/* Overview of the project section (shown on #/labs). */
window.DDD = window.DDD || {};
DDD.theory = DDD.theory || {};
DDD.theory.labs = [
  {
    title: 'Why a project',
    html: `<p>In a lesson you recognize a good model. In the project you make one, out of code that works and hurts. You inherit the diagnostics part of NEXUS-1, a class that anybody can change, and you repair it without stopping it.</p>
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
<p>Two test projects go with you. <code>Nexus.Tests</code> is green when you start and must stay green. <code>Nexus.Spec</code> is red when you start, and you turn it green.</p>`
  },
  {
    title: 'What you need',
    html: `<p>The <a href="https://dotnet.microsoft.com/download" target="_blank" rel="noopener">.NET 10 SDK</a>, git and any editor. Read the lesson first: <a href="#/tactical/value-objects">Value objects</a> before sprint 2 and <a href="#/tactical/root-cause-case">The aggregate</a> before sprint 3.</p>`
  }
];
