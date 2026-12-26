/* Lesson: Integration events. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.ieOut = () => W.sides({
    start: 'Six domain events of Diagnostics. Which ones should others hear about?',
    all: 'Two of six. Each event that leaves the house is a promise for years.',
    sides: [['out', 'Tell the others', 'goes out'], ['in', 'Stays inside', 'stays inside']],
    items: [
      ['CaseOpened', '', 'out', 'Follow-up counts the 72 hours from here.'],
      ['EvidenceAdded', '', 'in', 'Work in progress. Tomorrow it may look different.'],
      ['HypothesisScored', '', 'in', 'If others see 66%, somebody will treat it as a result.'],
      ['HypothesisRejected', '', 'in', 'Important for the engineers and for the audit trail inside.'],
      ['CaseClosed', '', 'out', 'Compliance starts its deadline. But it goes out under another name and with less in it.'],
      ['SummaryRecalculated', '', 'in', 'A technical detail.']]
  });

  W.ieShape = () => W.cases({
    label: 'What is in the message?',
    cases: {
      all: ['The whole aggregate', [['c-rose', 'Message', null, '{ "case": { "evidence": [ … ], "hypotheses": [ … ], "version": 7, … } }'], ['c-rose', 'Consequence', null, 'Every change in the model is a change of the contract.']], 'Convenient for one afternoon. Then others begin to read the hypotheses.'],
      thin: ['Only an id', [['c-amber', 'Message', null, '{ "incidentNumber": "RCA-1" }'], ['c-amber', 'Consequence', null, 'Everybody has to come back and ask. If Diagnostics is down, nobody can continue.']], 'Small and always correct. But it makes the receivers dependent on you at run time, and they see the state of now and not of then.'],
      right: ['What the receivers need', [['c-green', 'Message', null, '{ "incidentNumber": "RCA-1", "component": "FV-104", "establishedAt": "2026-04-18T17:07:58+00:00" }'], ['c-green', 'Consequence', null, 'Compliance can work, even if Diagnostics is switched off.']], 'Three simple values. The word “verdict” isn’t in it, and neither are the 66%.']
    }
  });

  W.ieDepend = () => {
    let down = false, way = 'call';
    const pick = choice('Connection', [['call', 'Diagnostics calls Compliance'], ['event', 'Diagnostics sends an event']], k => { way = k; show(); });
    const cards = h('div', { class: 'mq-cards' }), out = says(), b = btn('', () => { down = !down; show(); });
    function show() {
      pick.mark(way); b.textContent = down ? 'Switch Compliance on' : 'Switch Compliance off';
      const bad = way === 'call' && down;
      cards.replaceChildren(card(bad ? 'c-rose' : 'c-green', 'Diagnostics', null, h('span', null, bad ? 'An engineer can’t close the case' : 'closes the case')),
        card(way === 'call' ? 'c-blue' : 'c-amber', way === 'call' ? 'Call' : 'Message', null, h('span', null, way === 'call' ? (down ? 'timeout after 30 seconds' : 'answer after 40 ms') : (down ? 'waits' : 'delivered after a second'))),
        card(down ? 'c-rose' : 'c-green', 'Compliance', null, h('span', null, down ? 'switched off' : 'has started the deadline')));
      out.textContent = way === 'call' ? (down ? 'An investigation can’t be finished because a department for reports has maintenance. Is this what anybody wanted?' : 'Works as long as everybody is there. The engineer waits for Compliance.')
        : (down ? 'The engineer goes home. The deadline starts when Compliance is back, and it counts from the right moment, because the time is in the message.' : 'Diagnostics doesn’t even know who is listening.');
    }
    show();
    return widget(pick.el, cards, h('div', { class: 'btn-row' }, b), out);
  };

  DDD.registerPattern({
    id: 'integration-events', section: 'technical', kind: 'lesson', category: 'Messages between contexts', minutes: 20,
    name: 'Integration events',
    tagline: 'Inside you speak freely. What you tell other contexts is a contract, and it deserves its own words.',
    lesson: {
      why: `<p>In sprint 6, Compliance listens to <code>CaseClosed</code>, the domain event of Diagnostics. It works. Then Ioanna’s team renames <code>Verdict</code>, splits it into two parts and is satisfied. In the reports to the authority, the component is now empty. Nobody has broken a rule, except one that was never spoken: “This class isn’t yours alone any more.”</p>`,
      before: ['domain-events', 'anti-corruption-layer'],
      concepts: [
        {
          title: 'What leaves the house?',
          picture: '<p>In the family you talk about everything. In the letter to the neighbors, there is only: “We are moving in May.”</p>',
          guide: {
            see: 'Six events that are ordinary news inside Diagnostics.',
            play: ['Decide which ones others really need.'],
            keep: 'Nothing leaves by default. You decide on each one.'
          },
          see: { widget: 'ieOut' },
          name: `<p>A <dfn>domain event</dfn> is news <b>inside</b> a context, in its own words, and it may change every day. An <dfn>integration event</dfn> is news for <b>others</b>. It is derived from a domain event by a translation, and from then on it is a contract.</p>
<p>In NEXUS-1: <code>CaseClosed</code> is inside, and <code>CauseEstablishedV1</code> goes out.</p>`
        },
        {
          title: 'How much belongs in it?',
          picture: '<p>A good telegram contains what the receiver needs in order to act. Not your diary, and not only “Call me”.</p>',
          guide: {
            see: 'The same news in three forms.',
            play: ['Compare them. What happens to the receivers if Diagnostics is switched off?'],
            keep: 'Facts and simple values, with the time at which it became true.'
          },
          see: { widget: 'ieShape' },
          name: `<p>Use only simple types: text, numbers, times with an offset. No <code>ConfidenceScore</code>, no <code>SignalTag</code>, because the receiver doesn’t have these classes. Name the message after the <b>fact</b> and not after the receiver: <code>CauseEstablished</code>, not <code>StartComplianceDeadline</code>.</p>`
        },
        {
          title: 'Call, or tell?',
          picture: '<p>You can phone somebody, and then both of you need time now. Or you can write, and the other one reads it after lunch.</p>',
          guide: {
            see: 'Two ways to connect the contexts, and a switch for Compliance.',
            play: ['Switch Compliance off, once with a call and once with an event.'],
            keep: 'An event separates the two in time. If you need an answer right now, an event is the wrong tool.'
          },
          see: { widget: 'ieDepend' },
          name: `<p>If parts can only work at the same time, this is called <dfn>temporal coupling</dfn>. Events remove it. The price: the receiver knows the news a little later, and messages can get lost or arrive twice if you aren’t careful. The next three lessons are about this.</p>`
        },
        {
          title: 'Event, command or question?',
          picture: '<p>“It is raining.” “Take an umbrella!” “Is it raining?” Three sentences about the same rain.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Event</th><th>Command</th><th>Query</th></tr></thead><tbody>
<tr><th>Says</th><td data-label="Event">it has happened</td><td data-label="Command">please do it</td><td data-label="Query">what is it like?</td></tr>
<tr><th>Form</th><td data-label="Event"><code>CauseEstablished</code></td><td data-label="Command"><code>SendNotice</code></td><td data-label="Query"><code>GetOpenCases</code></td></tr>
<tr><th>Receivers</th><td data-label="Event">none, one or many; the sender doesn’t know them</td><td data-label="Command">exactly one</td><td data-label="Query">exactly one, and you wait for the answer</td></tr>
<tr><th>Can be refused</th><td data-label="Event">no</td><td data-label="Command">yes</td><td data-label="Query">—</td></tr>
<tr><th>Whose words</th><td data-label="Event">those of the sender</td><td data-label="Command">those of the receiver</td><td data-label="Query">those of the one who answers</td></tr>
</tbody></table></div>` },
          name: `<p>A command in disguise is easy to recognize: an event with only one possible receiver, whose name says what that receiver should do. Then send an honest command.</p>`
        }
      ],
      critical: `<p>A message with the time and the origin of a fact makes a chain traceable over several systems: who has established what, when, and who learned it when. In investigations of accidents, this is one of the most important questions. And because contexts don’t wait for each other, a problem with the reports doesn’t stop the investigation.</p>
<p><b>The limit:</b> messages of this kind promise that something arrives <b>sooner or later</b>. They don’t promise a time limit. For protection functions, which must act within milliseconds, they are unsuitable. Such functions have their own direct channels, and those must not depend on NEXUS-1.</p>`,
      dev: [
        'Put contracts into a small project without references. Receivers may use it, or write their own class with the same fields.',
        'Give each message a type name that isn’t the name of a C# class: <code>diagnostics.cause-established.v1</code>.',
        'Write a test that compares the JSON with a fixed text. It turns red if somebody renames a property.',
        'Send times as <code>DateTimeOffset</code>, amounts with a currency, and measurements with a unit in the name.',
        'Keep personal data out of events. They are copied to places that you don’t know.'
      ],
      code: `using System.Text.Json;

// ---- inside Diagnostics: may change every day ----
public sealed record SignedVerdict(string Cause, decimal Confidence, string IssuedBy, DateTimeOffset IssuedAt);
public sealed record CaseWasClosed(string CaseId, SignedVerdict Verdict);

// ---- the contract: once sent, it doesn't change ----
public sealed record CauseEstablishedV1(string IncidentNumber, string Component, DateTimeOffset EstablishedAt)
{
    public const string Name = "diagnostics.cause-established.v1";
}

public sealed record Message(Guid Id, string Type, string Body);

// ---- the border: here somebody decides what others may know ----
public static class Publisher
{
    public static Message? Translate(object domainEvent) => domainEvent switch
    {
        CaseWasClosed e => new(Guid.NewGuid(), CauseEstablishedV1.Name, JsonSerializer.Serialize(
            new CauseEstablishedV1(e.CaseId, e.Verdict.Cause, e.Verdict.IssuedAt))),
        _ => null                       // everything else stays in the house
    };
}`,
      codeNote: 'The confidence and the name of the engineer aren’t in the message. That is a decision and no accident: the first would be misunderstood, and the second is personal data.',
      myths: [
        ['“We publish our domain events. That’s event-driven.”', 'Then your model is public, and each rename breaks somebody else.'],
        ['“An event needs a message broker.”', 'It needs a table and a loop, as sprint 7 shows. A broker is useful when there are many senders and receivers.'],
        ['“The more in it, the better.”', 'Each field will be used by somebody, and then you can’t remove it any more.'],
        ['“With events, the contexts are independent.”', 'They are independent in time. They still depend on the <b>meaning</b> of the message.']
      ],
      keep: [
        'Domain events stay inside. Integration events are contracts.',
        'Between them there is a translation that somebody has written on purpose.',
        'Simple values, the time of the fact, and nothing superfluous.',
        'An event says what happened, and not what others should do.'
      ],
      next: 'outbox'
    },
    quiz: [
      { q: 'Why shouldn’t Compliance listen directly to the domain event of Diagnostics?', options: ['Domain events are too slow', 'Diagnostics could no longer change it freely', 'Domain events can’t be stored or sent over a network', 'Compliance isn’t allowed to know the time'], answer: 1, explain: 'What others use is a contract. Inside, the model should stay free to change.' },
      { q: 'Which type is good in an integration event?', options: ['RootCauseCase', 'ConfidenceScore', 'string', 'NexusDb'], answer: 2, explain: 'Simple values. The receiver doesn’t have your classes and shouldn’t need them.' },
      { q: 'A message is called StartComplianceDeadline. What is it really?', options: ['A command for one receiver', 'A good integration event with a clear name', 'A query about the deadline of Compliance', 'A domain event of Compliance'], answer: 0, explain: 'It says what somebody should do. As an event, it would state the fact: CauseEstablished.' },
      { q: 'Compliance is down for an hour. An engineer closes a case. With integration events, what happens?', options: ['The case can’t be closed', 'The case closes, and the message is thrown away', 'The message is thrown away', 'The case closes, and the message waits'], answer: 3, explain: 'And because the time of the fact is in the message, the deadline is still counted correctly.' },
      { q: 'Who decides which events leave a context?', options: ['The receivers, because they need the data', 'The context that publishes them', 'The team that looks after the message broker', 'Everything goes out automatically'], answer: 1, explain: 'With a small translation that lets through only what was chosen on purpose.' }
    ]
  });
})();
