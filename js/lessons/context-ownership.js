/* Lesson: Source of truth? */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.coOwner = () => W.sides({
    start: 'Seven facts of NEXUS-1. Which context may change each one?',
    all: 'Every fact has exactly one owner, and everybody else asks or copies.',
    sides: [['al', 'Alarms', 'Alarms owns it'], ['rc', 'Diagnostics', 'Diagnostics owns it'], ['pl', 'Plant', 'Plant owns it']],
    items: [
      ['The alarm was acknowledged at 10:04', '', 'al', 'The operators work with it.'],
      ['Unit 2 has the pump RCP-1B', '', 'pl', 'It is a fact about the equipment.'],
      ['The origin was FV-104', '', 'rc', 'Only a verdict can say this.'],
      ['The alarm is a symptom of FV-104', '', 'rc', 'It is about an alarm, and still a conclusion of the investigation. The subject of a sentence doesn’t decide who owns it.'],
      ['The priority of the alarm is “high”', '', 'al', 'It tells an operator how fast to react.'],
      ['The evidence for the valve', '', 'rc', 'It exists only because somebody is investigating.'],
      ['RCP-1B was replaced in May', '', 'pl', 'The history of the equipment.']]
  });

  W.coStale = () => story({
    label: 'How Compliance learns the verdict', start: 'Close the case',
    runs: {
      table: ['Both write to one table', [
        ['Diagnostics closes the case with FV-104.', 'ok', 'FV-104', 'FV-104'],
        ['Compliance corrects a “typing error” in its report. It is the same row.', 'warn', 'FV-105', 'FV-105'],
        ['The signed verdict now names another valve. Nobody signed that.', 'bad', 'FV-105', 'FV-105']]],
      ask: ['Compliance asks each time', [
        ['Diagnostics closes the case with FV-104.', 'ok', 'FV-104', '(asks)'],
        ['Compliance builds its report and asks. The answer is always current.', 'ok', 'FV-104', 'FV-104'],
        ['Diagnostics is down for maintenance, and the report can’t be built.', 'warn', 'not reachable', 'no report']]],
      copy: ['Compliance keeps a copy', [
        ['Diagnostics closes the case with FV-104 and tells everybody.', 'ok', 'FV-104', 'not yet'],
        ['A moment later, Compliance has its copy, with the time of the verdict.', 'ok', 'FV-104', 'FV-104, as of 14:20'],
        ['Diagnostics is down for maintenance. The report works, from the copy.', 'ok', 'not reachable', 'FV-104, as of 14:20'],
        ['If the case were opened again, the copy would be old for a moment. The time on it says so.', 'warn', 'open again', 'FV-104, as of 14:20']]]
    },
    cards: now => [card('c-green', 'Diagnostics', 'the owner', h('span', null, now ? now[0] : 'case is open')), card('c-violet', 'Compliance', 'the reader', h('span', null, now ? now[1] : 'nothing yet'))]
  });

  DDD.registerPattern({
    id: 'context-ownership', section: 'strategic', kind: 'lesson', category: 'Bounded contexts', minutes: 15,
    name: 'Source of truth',
    tagline: 'If two places may change the same fact, nobody is responsible for it. Give each fact one owner, and everybody else a safe way to read it.',
    lesson: {
      why: `<p>An auditor asks: “Your report says FV-105. The engineer signed FV-104. Who changed it?” The history shows that Compliance corrected a typing error, in a table that both contexts write to. It was well meant. And now a signed verdict says something that nobody signed.</p>
<p>The borders were clear. What was missing was a simple sentence for each fact: “<b>This</b> context decides, and nobody else.”</p>`,
      before: ['bounded-contexts'],
      concepts: [
        {
          title: 'Every fact has one owner',
          picture: '<p>Your doctor, your employer and your bank all know your date of birth. But if it is wrong, there is one office where it is corrected.</p>',
          guide: {
            see: 'Seven facts and three contexts.',
            play: ['Choose the owner of each fact.', 'Look closely at the sentence about a <b>symptom</b>. It is about an alarm. Who decides it?'],
            keep: 'Don’t ask “which thing is it about?”. Ask “whose rules decide if it is true?”.'
          },
          see: { widget: 'coOwner' },
          name: `<p>The owner of a fact is the only context that may change it. It is also called the <dfn>source of truth</dfn> for that fact. Ownership is decided <b>per fact</b>, and not per thing: about one pump, Plant knows the type, Alarms the current alarms, and Diagnostics the suspicion.</p>`
        },
        {
          title: 'Reading without breaking',
          picture: '<p>You may look at your friend’s vacation photos, or ask for copies. You may not cut pieces out of the originals.</p>',
          guide: {
            see: 'Compliance needs the verdict. Three ways to get it.',
            play: ['Go through all three to the end. Each has its bad moment.', 'What does “as of 14:20” do for the reader?'],
            keep: 'Asking gives you the current value and makes you depend on the other side. A copy makes you independent, and a little old. Sharing the table gives you both problems.'
          },
          see: { widget: 'coStale' },
          name: `<p>A copy is allowed if three things are clear: <b>who</b> the owner is, <b>when</b> it was taken, and that nobody <b>changes</b> it here. Such a copy is not a second truth. It is a photo of the first one.</p>
<p>How copies stay up to date is a question for technical design, with <a href="#/technical/integration-events">integration events</a>. The rule about ownership comes first.</p>`
        },
        {
          title: 'Fact, copy, conclusion',
          picture: '<p>“It is 18 degrees” is measured. “The app says 18” is a copy. “You will need a jacket” is your own conclusion, and you may own that one.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Example in Compliance</th><th>May Compliance change it?</th></tr></thead><tbody>
<tr><th>Fact of another context</th><td data-label="Example">the verdict FV-104</td><td data-label="May it change?">no, it asks Diagnostics to correct it</td></tr>
<tr><th>Copy</th><td data-label="Example">“FV-104, as of 14:20”</td><td data-label="May it change?">only by replacing it with a newer copy</td></tr>
<tr><th>Own conclusion</th><td data-label="Example">“This has to be reported within 30 days”</td><td data-label="May it change?">yes, these are its own rules</td></tr>
</tbody></table></div>` },
          name: `<p>Conclusions are where systems get into trouble. If Compliance derives “must be reported” from the verdict, the conclusion belongs to <b>Compliance</b>, although the verdict doesn’t. So don’t store it at Diagnostics “because the case is there anyway”.</p>`
        },
        {
          title: 'When a correction is needed',
          picture: '<p>You find a mistake in a library book. You don’t correct it with a pen. You tell the publisher, and the next edition is right for everybody.</p>',
          see: { html: `<ol class="mq-steps"><li>Compliance notices that a verdict looks wrong.</li><li>It sends a <b>request</b> to Diagnostics, with the reason. It changes nothing itself.</li><li>An engineer checks it. The case gets a correction with a signature, or an answer why the verdict stands.</li><li class="ok">Diagnostics publishes the new verdict, and all copies follow.</li></ol>` },
          name: `<p>It is slower than <code>UPDATE</code>. In exchange you can still answer the question of the auditor: who changed what, when and why.</p>
<p>If you often need this path, listen to it. Perhaps the border is in the wrong place, and the fact belongs to the other context.</p>`
        }
      ],
      critical: `<p>In a bank, a report to the regulator contains numbers from many systems. The question that is always asked is: “Where does this number come from?” In a nuclear plant, it is asked about a set point, and in a satellite project about a mass or a unit. One owner per fact makes the question answerable.</p>
<p><b>The limit:</b> one owner doesn’t mean that the owner is right. For values that matter for safety, engineers want <b>independent</b> second sources on purpose, and compare them. That isn’t a contradiction: two sensors own two measurements, and one context owns the rule for comparing them.</p>`,
      dev: [
        'Write a small table: fact, owner, who reads it, how. An hour of work, and it ends many arguments.',
        'Give a context the right to write only to its own tables. Let the database enforce it with separate schemas and users.',
        'Give every copy a source and a time. A copy without a date is a rumor.',
        'Make copies read-only in C#: a record with no methods that change it.'
      ],
      code: `namespace Nexus.Diagnostics
{
    // the owner: only here can a verdict come into being
    public sealed record Verdict(string CaseId, string Origin, string SignedBy, DateTimeOffset SignedAt);
}

namespace Nexus.Compliance
{
    // a photo of the verdict, in our own words, with its date
    public sealed record ReportedCause(string Component, DateTimeOffset SignedAt, DateTimeOffset AsOf);

    public sealed class IncidentReport(string caseId)
    {
        public string CaseId { get; } = caseId;
        public ReportedCause? Cause { get; private set; }

        // Newer photos replace older ones. Nobody edits a photo.
        public void Update(ReportedCause cause)
        {
            if (Cause is null || cause.AsOf > Cause.AsOf) Cause = cause;
        }

        // our own conclusion, so our own rule: 30 days from the signature
        public DateTimeOffset? DueAt => Cause?.SignedAt.AddDays(30);
    }
}`,
      codeNote: '<code>Update</code> ignores an older photo that arrives late. That happens more often than you think, as the lessons about messages will show. The deadline counts from the signature and not from the photo. So a newer photo of the same verdict doesn’t move it.',
      myths: [
        ['“One source of truth means one database.”', 'It means one owner for each fact. Ten owners can live in one database, each with its own tables.'],
        ['“Copies are always bad.”', 'Unmarked copies that somebody edits are bad. A photo with a date is a tool.'],
        ['“It is about an alarm, so the alarm context owns it.”', 'The rules decide, not the subject. That an alarm is a symptom is a finding of the investigation.'],
        ['“Reading the other context’s tables is harmless.”', 'You don’t change its data, but you nail down its structure. The next rename breaks your query.']
      ],
      keep: [
        'Every fact has exactly one context that may change it.',
        'Ownership follows the rules that decide the fact, not the thing it is about.',
        'A copy needs a source, a time, and nobody who edits it.',
        'Corrections go to the owner. That is slower, and it leaves a trace.'
      ],
      next: 'schema-or-context'
    },
    quiz: [
      { q: 'Who owns the fact “this alarm is a symptom of FV-104”?', options: ['Alarms, because the sentence is about an alarm', 'Plant, because FV-104 is a valve of the plant', 'Diagnostics, because its rules decide it', 'All three together'], answer: 2, explain: 'It is a conclusion of the investigation. The rules that make it true belong to Diagnostics.' },
      { q: 'Compliance keeps a copy of the verdict. What must the copy have?', options: ['A source and a time', 'Its own signature', 'All details of the case', 'A method to correct it'], answer: 0, explain: 'Then the reader knows whose fact it is and how old it may be.' },
      { q: 'Compliance finds a typing error in a verdict. What should it do?', options: ['Correct its own copy', 'Correct the row in the table', 'Leave it, nobody will notice', 'Ask the owner to correct it'], answer: 3, explain: 'Only the owner may change the fact. Then all copies follow, and there is a trace.' },
      { q: 'Why is it risky to read the tables of another context directly?', options: ['It is always slower than sending a message', 'You depend on its inner structure', 'You could delete something by accident', 'SQL Server doesn’t allow it between schemas'], answer: 1, explain: 'The tables are an internal matter of the owner. A harmless rename there breaks your query here.' },
      { q: 'For safety, two sensors measure the same temperature. Does this break the rule of one owner?', options: ['Yes, one sensor must be removed', 'Yes, but it is allowed in critical systems', 'No, they are two measurements, and each has its owner', 'No, because sensors have no context'], answer: 2, explain: 'Each measurement is a fact of its own. A separate rule compares them, and that rule has an owner too.' }
    ]
  });
})();
