/* Lesson: Specifications. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  const CASES = [['RCA-1', 40, 0, 'open'], ['RCA-2', 40, 3, 'open'], ['RCA-3', 5, 0, 'open'], ['RCA-4', 40, 0, 'closed'], ['RCA-5', 12, 2, 'open']];
  const SPECS = [['old', 'older than 30 days', c => c[1] > 30], ['empty', 'without evidence', c => c[2] === 0], ['open', 'still open', c => c[3] === 'open']];
  W.spBuild = () => {
    const on = new Map([['old', 'yes']]);
    let join = 'and';
    const tools = h('div', { class: 'btn-row' }), view = h('div', { class: 'mq-cards' }), out = says();
    function show() {
      const active = SPECS.filter(([k]) => on.has(k)).map(([k, t, f]) => [on.get(k) === 'not' ? 'not ' + t : t, on.get(k) === 'not' ? c => !f(c) : f]);
      const ok = c => !active.length || (join === 'and' ? active.every(a => a[1](c)) : active.some(a => a[1](c)));
      tools.replaceChildren(...SPECS.map(([k, t]) => { const s = on.get(k); return btn(`${!s ? '' : s === 'not' ? '✓ not ' : '✓ '}${t}`, () => { !s ? on.set(k, 'yes') : s === 'yes' ? on.set(k, 'not') : on.delete(k); show(); }, s ? 'btn-primary' : ''); }),
        btn(`Join with: ${join.toUpperCase()}`, () => { join = join === 'and' ? 'or' : 'and'; show(); }));
      view.replaceChildren(...CASES.map(c => card(ok(c) ? 'c-green' : 'c-blue off', c[0], `${c[1]} days, ${c[2]} evidence, ${c[3]}`, h('span', null, ok(c) ? '✓ matches' : 'doesn’t match'))));
      out.textContent = active.length ? `“${active.map(a => a[0]).join(` ${join} `)}”: ${CASES.filter(ok).length} of 5 cases.` : 'No condition: everything matches.';
    }
    show();
    return widget(tools, view, out);
  };

  W.spUse = () => W.cases({
    label: 'What is the condition used for?',
    cases: {
      check: ['Check one', [['c-green', 'neglected.IsMetBy(theCase)', 'yes or no', '“May this case be handed to another engineer?”']], 'The object is in memory. The condition is an ordinary C# method.'],
      find: ['Find many', [['c-blue', 'db.Cases.Where(neglected.Condition)', 'a list', '“Show all neglected cases.”']], 'EF Core has to translate the condition into SQL. It can do that with an expression, and not with an arbitrary method.'],
      build: ['Create a fitting one', [['c-violet', 'plan.For(requirement)', 'something new', '“Suggest a shift plan that meets these conditions.”']], 'Evans describes this third use. It is rare. If you never need it, that is fine.']
    }
  });

  W.spWorth = () => W.sides({
    start: 'Six conditions. Is each one worth a specification?',
    all: 'Three of six. A condition earns its own class by having a name and more than one user.',
    sides: [['yes', 'Worth it', 'worth it'], ['no', 'Keep it simple', 'simpler is better']],
    items: [
      ['Neglected case', 'used by the list, the reminder and the monthly report', 'yes', 'Three users and a word that experts say. One place for the meaning.'],
      ['Number of a case equals RCA-1', 'used once', 'no', 'It is a search by key. Write the lambda.'],
      ['No verdict without evidence', 'in the case itself', 'no', 'An invariant belongs in the aggregate, where nobody can forget to ask.'],
      ['Must be reported to the authority', 'five conditions that change with the regulation', 'yes', 'Experts discuss each part. Small conditions can be combined and tested one by one.'],
      ['Filters that a user clicks together', 'any combination', 'yes', 'Combining is exactly what specifications are good at.'],
      ['Status is open', 'one comparison', 'no', 'A property IsOpen says it well.']]
  });

  DDD.registerPattern({
    id: 'specifications', section: 'tactical', kind: 'lesson', category: 'Creating and finding', minutes: 15,
    name: 'Specifications',
    tagline: 'A condition with a name can be discussed, tested, combined and used in more than one place. But not every if deserves one.',
    lesson: {
      why: `<p>What is a <b>neglected</b> case? The list says: open for more than 30 days. The reminder says: 30 days without new evidence. The monthly report has <code>&gt;= 30</code>. On the 30th day the three of them contradict each other, and the shift leader asks which one is right.</p>
<p>“Neglected” is a word of the experts with an exact meaning. It deserves a place in the model.</p>`,
      before: ['factories'],
      concepts: [
        {
          title: 'Give the condition a name',
          picture: '<p>At the airport, a sign shows the size that hand luggage may have. Everybody uses the same frame: the traveler at home, the person at the desk, the crew.</p>',
          guide: {
            see: 'Five cases and three small conditions.',
            play: ['Tap a condition several times: on, <em>not</em>, off.', 'Build “neglected”: older than 30 days <b>and</b> still open. Which cases match?', 'Switch to <b>OR</b>. Is it still what the experts mean?'],
            keep: 'Small conditions can be combined like building blocks. The result gets a name of its own.'
          },
          see: { widget: 'spBuild' },
          name: `<p>A <dfn>specification</dfn> is an object that answers one question about another object: does it meet the condition? Eric Evans and Martin Fowler described it together.</p>
<p>The advantage is the <b>name</b>. <code>NeglectedCase</code> can stand in a test, in a conversation and in the code. <code>c.Days &gt; 30 &amp;&amp; !c.Closed</code> can’t.</p>`
        },
        {
          title: 'One condition, several uses',
          picture: '<p>With one recipe you can check if a dish is right, look for a restaurant that offers it, or cook it.</p>',
          guide: {
            see: 'The same condition in three situations.',
            play: ['Look at <b>Find many</b>. Why isn’t a normal C# method enough there?'],
            keep: 'Checking in memory and searching in the database are the two frequent uses. Without a specification you would write the condition twice.'
          },
          see: { widget: 'spUse' },
          name: `<p>For a search, EF Core must be able to <b>read</b> the condition and turn it into SQL. So you write it as an <code>Expression&lt;Func&lt;T, bool&gt;&gt;</code>. That is a lambda that the compiler stores as data. For a check in memory, you compile it once with <code>Compile()</code>.</p>
<p>The price: only what SQL can express is possible. A call to your own method inside the expression fails when the query runs.</p>`
        },
        {
          title: 'Is it worth it?',
          picture: '<p>A label maker is useful for the folders in an office. You don’t need one to mark the single drawer with the spoons.</p>',
          guide: {
            see: 'Six conditions from NEXUS-1.',
            play: ['Decide for each one. Ask: does it have a name that experts use? Is it needed in more than one place?'],
            keep: 'A specification for each <code>Where</code> is only a complicated way of writing <code>Where</code>.'
          },
          see: { widget: 'spWorth' },
          name: `<p>Often a method is enough: <code>theCase.IsNeglectedOn(today)</code>. Take the step to a specification when you also need to <b>search</b> with it, or to <b>combine</b> it.</p>`
        },
        {
          title: 'Specification, invariant, policy',
          picture: '<p>“You must be 18” at the door of a club, “this ID is genuine” and “after midnight we play slow music” are three kinds of rules. Only the first one can be asked about any guest.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Question</th><th>If the answer is no</th></tr></thead><tbody>
<tr><th>Specification</th><td data-label="Question">Does this object meet the condition?</td><td data-label="If the answer is no">nothing is wrong, it just doesn’t match</td></tr>
<tr><th>Invariant</th><td data-label="Question">Is the object allowed to exist like this?</td><td data-label="If the answer is no">the change is refused</td></tr>
<tr><th>Policy</th><td data-label="Question">What happens next, after this event?</td><td data-label="If the answer is no">nothing follows</td></tr>
</tbody></table></div>` },
          name: `<p>A case that isn’t neglected is a perfectly good case. A case with a verdict and no evidence must not exist. If you mix the two up, invariants become questions that somebody can forget to ask.</p>`
        }
      ],
      critical: `<p>“Which incidents must be reported?” is a question with legal consequences. If the conditions are spread over queries, nobody can show an inspector the rule. As a specification, each condition of the regulation is one small object with one test, and the name can carry the number of the paragraph.</p>
<p><b>The limit:</b> the word is misleading. In safety engineering, a <b>specification</b> is the agreed description of what a system must do, sometimes in a formal language such as TLA+, whose claims a tool can check. The pattern here is a small C# object. It proves nothing about your system.</p>`,
      dev: [
        'Pass changing values such as today’s date into the constructor. Then the specification itself never changes.',
        'Test the edges: day 29, 30 and 31. That is where three versions of a condition differ.',
        'If you combine expressions, you need a small helper that joins the parameters. Combining in memory is much simpler.',
        'Don’t write a general framework with <code>And</code>, <code>Or</code>, <code>Not</code>, sorting and paging before you need it.'
      ],
      code: `using System.Linq.Expressions;

public sealed class CaseRow
{
    public required string Id { get; init; }
    public DateTimeOffset LastActivity { get; init; }
    public bool IsClosed { get; init; }
}

/// <summary>Open, and nothing has happened for more than 30 days. (Agreed with the shift leaders.)</summary>
public sealed class NeglectedCase(DateTimeOffset now)
{
    private readonly DateTimeOffset _limit = now.AddDays(-30);
    private Func<CaseRow, bool>? _compiled;

    // EF Core can read this and turn it into SQL.
    public Expression<Func<CaseRow, bool>> Condition
    {
        get
        {
            var limit = _limit;
            return c => !c.IsClosed && c.LastActivity < limit;
        }
    }

    // The same condition for one object in memory.
    public bool IsMetBy(CaseRow c) => (_compiled ??= Condition.Compile())(c);
}

public static class Usage
{
    public static IQueryable<CaseRow> Neglected(IQueryable<CaseRow> cases, DateTimeOffset now) =>
        cases.Where(new NeglectedCase(now).Condition);
}`,
      codeNote: 'One condition, two uses. The comment above the class names the people who agreed on the meaning. That is often more valuable than the code.',
      myths: [
        ['“A specification is a formal description of requirements.”', 'In other fields, yes. In DDD the word stands for a small object with a condition.'],
        ['“Specifications replace repositories.”', 'They describe <b>which</b> objects you want. Somebody still has to fetch them.'],
        ['“All rules should become specifications.”', 'Invariants stay in the aggregate. Specifications are for questions and not for protection.'],
        ['“A specification needs a generic base class.”', 'Two classes without any base are often clearer than one framework.']
      ],
      keep: [
        'Give a condition a name when experts have one for it.',
        'It pays off if you check, search or combine with the same condition.',
        'Searching needs an expression that EF Core can translate.',
        'A specification asks. An invariant forbids.'
      ],
      next: 'modules',
      sprint: 'nexus-4'
    },
    quiz: [
      { q: 'When is a specification worth its own class?', options: ['For each Where clause', 'When the condition has a name and several users', 'For the invariants of an aggregate', 'Whenever a class has more than one if'], answer: 1, explain: 'The name and the reuse are the profit. A single comparison doesn’t need it.' },
      { q: 'Why is the condition written as an Expression for a search?', options: ['It runs faster in memory than a method', 'It is shorter than a method that returns a bool', 'EF Core can translate it into SQL', 'C# doesn’t allow lambdas in classes'], answer: 2, explain: 'An expression is data that EF Core can read. A compiled method is a black box for it.' },
      { q: 'A case doesn’t meet the specification NeglectedCase. What does that mean?', options: ['The case is invalid', 'The case must be closed soon', 'An exception is thrown for it', 'Nothing, it isn’t neglected'], answer: 3, explain: 'A specification asks a question. Only an invariant decides whether something may exist.' },
      { q: 'Three places use “> 30”, “>= 30” and “without activity for 30 days”. What do you do first?', options: ['Ask the experts which meaning is right', 'Choose the version with the best performance', 'Write a generic specification framework', 'Make the number configurable'], answer: 0, explain: 'The code can’t tell you what “neglected” means. After that, one place for it is enough.' },
      { q: 'What is a specification in the sense of this lesson?', options: ['A document that the customer signs', 'A mathematical proof', 'A condition as an object', 'An interface of a web service'], answer: 2, explain: 'The word has other meanings elsewhere, for example in safety engineering. In DDD it is this pattern.' }
    ]
  });
})();
