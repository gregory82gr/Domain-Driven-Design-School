/* Lesson: Domain services. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.dsHome = () => W.sides({
    start: 'Six rules look for a home. Try the entity or the value object first, and only then a service.',
    all: 'Two of six needed a domain service. If most of your rules end up there, the entities are empty.',
    sides: [['obj', 'An object of the model', 'an object of the model'], ['dom', 'A domain service', 'a domain service'], ['app', 'The application', 'the application layer']],
    items: [
      ['A score is between 0 and 1', '', 'obj', 'The value object ConfidenceScore knows it alone.'],
      ['Rank causes along the causal graph', 'needs evidence, and the graph of the plant', 'dom', 'The case doesn’t own the graph, and the graph doesn’t know cases. The rule lies between them.'],
      ['Load the case, close it, save it', '', 'app', 'It is a sequence of steps, not a rule. An engineer wouldn’t recognize it as knowledge.'],
      ['No verdict without evidence', '', 'obj', 'The case has both. Never take a rule away from the object that has the data.'],
      ['Do two floods belong to the same incident?', 'compares two aggregates', 'dom', 'Neither flood can decide it alone, and an expert has clear rules for it.'],
      ['Tell the shift leader', '', 'app', 'Technology. The rule <b>when</b> to tell may be in the model.'.replace(/<\/?b>/g, '')]]
  });

  W.dsAnemic = () => W.cases({
    label: 'Where is the behavior?',
    cases: {
      a: ['Everything in services', [['c-rose', 'RootCauseCase', 'data only', '{ get; set; } × 9'], ['c-rose', 'CaseService', '1,400 lines', 'all rules of cases'], ['c-rose', 'HypothesisService', '600 lines', 'all rules of hypotheses']], 'It is called “service layer” and “domain service”, but it is an anemic model. Everybody can still set the properties and go around the services.'],
      b: ['Services as an exception', [['c-green', 'RootCauseCase', 'data and rules', 'AddEvidence, Reject, CloseWithVerdict'], ['c-blue', 'CausalRanking', 'one rule, no state', 'Rank(evidence, graph)'], ['c-amber', 'CaseDesk', 'application', 'load, ask, save']], 'The rules are where their data is. The service exists only for the one rule that has no home.']
    }
  });

  W.dsPass = () => story({
    label: 'How does the ranking reach the case?', start: 'Rank the causes',
    runs: {
      inside: ['The case calls the service', [
        ['theCase.Rank(rankingService, graph). The case asks the service and stores the scores itself.', 'ok', 'asks the service', 'unchanged rules'],
        ['The rules of the case still apply: a rejected hypothesis gets no new score.', 'ok', 'keeps control', 'unchanged rules']]],
      outside: ['The application connects them', [
        ['The application lets the service calculate a list of scores.', null, 'waits', 'a list of scores'],
        ['Then it gives each one to theCase.Score(…). The case checks as always.', 'ok', 'keeps control', 'a list of scores']]],
      wrong: ['The service writes into the case', [
        ['The service calculates, and sets hypothesis.Confidence directly.', 'warn', 'is changed from outside', 'writes'],
        ['It also revives a rejected hypothesis, because it doesn’t know that rule.', 'bad', 'rule broken', 'writes']]]
    },
    cards: now => [card('c-green', 'The case', null, h('span', null, now ? now[0] : '3 hypotheses')), card('c-blue', 'The service', null, h('span', null, now ? now[1] : 'knows how to rank'))]
  });

  DDD.registerPattern({
    id: 'domain-services', section: 'tactical', kind: 'lesson', category: 'Behavior', minutes: 15,
    name: 'Domain services',
    tagline: 'Some rules belong to no single object. Give them a home of their own, and don’t let that home swallow everything else.',
    lesson: {
      why: `<p>To rank the possible causes, NEXUS-1 needs the evidence of a case <b>and</b> the graph that says how faults spread in the plant. Should the case know the graph? Then every case carries half the plant around. Should the graph know cases? It is a map, not a detective.</p>
<p>The rule is real, and experts can explain it. It just doesn’t fit into any of the objects you have.</p>`,
      before: ['domain-events'],
      concepts: [
        {
          title: 'A rule between two objects',
          picture: '<p>Two people want to get married. Who marries them? Not one of the two. It takes somebody who isn’t part of the couple and who exists only for this moment.</p>',
          guide: {
            see: 'Six rules and three places.',
            play: ['For each rule, first ask: “Does <b>one</b> object already have everything it needs?”', 'Then: “Would an expert recognize this as knowledge?”'],
            keep: 'Three steps, in this order: object, domain service, application.'
          },
          see: { widget: 'dsHome' },
          name: `<p>A <dfn>domain service</dfn> is a class with a rule of the domain that belongs to no entity and no value object. It has no state of its own: you give it everything, and it gives you an answer.</p>
<p>Its name is a word of the experts and tells what it <b>does</b>: <code>CausalRanking</code>, <code>FloodDetection</code>. Not <code>CaseService</code>, which only says that somebody couldn’t decide.</p>`
        },
        {
          title: 'The service that swallows the model',
          picture: '<p>A helpful neighbor waters your flowers while you are away. If he also cooks, opens your letters and decides about your vacation, something has gone wrong.</p>',
          guide: {
            see: 'Two designs with the same features.',
            play: ['Compare how much each class does. Who protects the case in the first design?'],
            keep: 'A domain service is a good exception and a bad habit.'
          },
          see: { widget: 'dsAnemic' },
          name: `<p>Rules move into services because it is comfortable: a service can reach everything. The result is the <dfn>anemic model</dfn> that you met in <a href="#/why/scattered-rules">Domain model</a>.</p>
<p>Test: could you turn the method into a method of one of its parameters, without giving that object anything new? Then do it.</p>`
        },
        {
          title: 'Who changes the case?',
          picture: '<p>An adviser gives you a recommendation. You sign the contract yourself.</p>',
          guide: {
            see: 'The service has calculated scores. They have to reach the case.',
            play: ['Go through all three ways. Two are fine. What goes wrong in the third?'],
            keep: 'The service calculates or decides. The aggregate changes itself.'
          },
          see: { widget: 'dsPass' },
          name: `<p>The best domain services are <dfn>pure functions</dfn>: same input, same answer, and nothing else happens. You can test them with a table of examples that an expert fills in.</p>
<p>If the case calls the service, pass it in as a parameter of the <b>method</b>. Entities don’t get services in their constructor, because then nobody could create or load them without the whole application.</p>`
        },
        {
          title: 'Three things called “service”',
          picture: '<p>The waiter, the electricity company and the garage all offer “service”. The word alone doesn’t help you.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>What it does</th><th>In NEXUS-1</th><th>Would an expert discuss it?</th></tr></thead><tbody>
<tr><th>Domain service</th><td data-label="What it does">a rule of the domain</td><td data-label="In NEXUS-1"><code>CausalRanking</code></td><td data-label="Would an expert discuss it?">for hours</td></tr>
<tr><th>Application service</th><td data-label="What it does">the steps of a use case</td><td data-label="In NEXUS-1"><code>DiagnosticsDesk</code></td><td data-label="Would an expert discuss it?">only the result</td></tr>
<tr><th>Infrastructure service</th><td data-label="What it does">talks to the outside world</td><td data-label="In NEXUS-1">mail, files, clock</td><td data-label="Would an expert discuss it?">no</td></tr>
</tbody></table></div>` },
          name: `<p>There is also the web service and the Windows service. If you call a class a “service”, everybody has to ask which one. Often the best solution is to leave out the word, as in <code>CausalRanking</code>.</p>`
        }
      ],
      critical: `<p>Rules for rankings, limits and priorities are exactly what reviewers want to examine. A pure domain service makes this possible: a table with inputs and expected answers, which a specialist can check without the rest of the system. You can also test it with thousands of generated inputs.</p>
<p><b>The limit:</b> a rule that is easy to test isn’t automatically a <b>valid</b> rule. The scores of NEXUS-1 are an illustration, and nobody has validated them against real incidents. That is why they are called scores and not probabilities, and why a person signs the verdict.</p>`,
      dev: [
        'Write the rule as a static or stateless method first. If it wants to keep something, you may have found a missing entity.',
        'Give it values and not repositories. Loading is the job of the application.',
        'An interface is only necessary if there is really more than one implementation, for example two ranking methods that are being compared.',
        'If it returns something that experts talk about, give the result a type: <code>Ranking</code> and not <code>Dictionary&lt;string, decimal&gt;</code>.'
      ],
      code: `/// <summary>What can lead to what in the plant. Owned by the engineers who know the plant.</summary>
public sealed class CausalGraph(params (string Cause, string Effect)[] links)
{
    public bool CanLeadTo(string cause, string effect) => Search(cause, effect, []);

    private bool Search(string from, string to, HashSet<string> visited) =>
        visited.Add(from) && links.Where(l => l.Cause == from)
            .Any(l => l.Effect == to || Search(l.Effect, to, visited));
}

public sealed record RankedCause(string Cause, int Explained, int OutOf);

/// <summary>Domain service: a cause ranks higher if it can explain more of the observed effects.</summary>
public static class CausalRanking
{
    public static IReadOnlyList<RankedCause> Rank(
        IReadOnlyCollection<string> candidates, IReadOnlyCollection<string> observed, CausalGraph plant) =>
        [.. candidates
            .Select(c => new RankedCause(c, observed.Count(o => plant.CanLeadTo(c, o)), observed.Count))
            .OrderByDescending(r => r.Explained)
            .ThenBy(r => r.Cause, StringComparer.Ordinal)];
}`,
      codeNote: 'No time appears in the ranking. The first alarm gets no bonus, because the order of alarms is not the order of causes. This simple rule is for teaching and has not been validated.',
      myths: [
        ['“Entities contain the data, services contain the logic.”', 'This sentence describes the anemic model. Logic lives with its data, and services are for the rest.'],
        ['“Every entity needs its service.”', 'If the names come in pairs, such as <code>Case</code> and <code>CaseService</code>, move the rules home.'],
        ['“A domain service may load what it needs.”', 'Then its rule can only be tested with a database. Give it what it needs.'],
        ['“Domain service and application service are the same.”', 'One contains knowledge of the experts. The other arranges steps, and an expert would find it boring.']
      ],
      keep: [
        'First an object of the model, then a domain service, then the application.',
        'A domain service has no state and carries the name of what it does.',
        'It calculates or decides. The aggregate changes itself.',
        'If most rules are in services, the model is anemic.'
      ],
      next: 'factories'
    },
    quiz: [
      { q: 'When is a domain service the right place for a rule?', options: ['When the rule is longer than ten lines', 'When the rule belongs to no single object', 'When the entity already has more than five methods', 'When the rule needs the database'], answer: 1, explain: 'First look for an object that has the data. The service is for rules between objects.' },
      { q: 'What does a domain service do with a rejected hypothesis that it wants to score?', options: ['It sets the score directly in the hypothesis', 'It removes the rejection first and then scores it', 'It leaves the decision to the case', 'It writes the score to the database'], answer: 2, explain: 'The aggregate guards its own rules. The service only delivers the number.' },
      { q: 'Load a case, close it, save it. What is this?', options: ['An application service', 'A domain service', 'A value object', 'An aggregate'], answer: 0, explain: 'These are the steps of a use case, without knowledge of the domain.' },
      { q: 'Your project has Case and CaseService, Alarm and AlarmService, Unit and UnitService. What do you suspect?', options: ['Good separation of concerns', 'Missing interfaces', 'Too few services', 'An anemic model'], answer: 3, explain: 'Such pairs often mean that the rules were taken away from the objects.' },
      { q: 'Why is a domain service easy to test if it is a pure function?', options: ['It runs faster than other code', 'It needs only inputs and an expected answer', 'It needs no expected answer', 'It can’t contain mistakes'], answer: 1, explain: 'No database, no clock, no fake objects. An expert can even fill in the table of examples.' }
    ]
  });
})();
