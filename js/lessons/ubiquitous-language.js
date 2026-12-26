/* Lesson: Ubiquitous language. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.ulChain = () => story({
    label: 'How a sentence reaches the code', start: 'The engineer speaks',
    runs: {
      relay: ['With translators', [
        ['The engineer: “The sensor checks out, so I rule it out. Keep it on file.”', null, 'rule it out, keep it', '—'],
        ['The analyst writes: “User can remove a cause.” It sounds shorter and means almost the same.', 'warn', 'remove a cause', '—'],
        ['The developer reads “remove” and writes DeleteCause(id). The tests are green.', 'bad', 'DeleteCause(id)', 'the reason is gone'],
        ['A year later the auditor asks why the sensor was ruled out. Every person did good work, and the answer is lost.', 'bad', 'DeleteCause(id)', 'nobody knows']]],
      one: ['With one language', [
        ['The engineer: “The sensor checks out, so I rule it out. Keep it on file.”', null, 'rule it out, keep it', '—'],
        ['The developer asks: “Rule out, is that the same as delete?” “Of course not. We need the reason later.”', 'ok', 'rule out, with a reason', '—'],
        ['The code says Reject(cause, reason). The engineer reads the test and nods.', 'ok', 'Reject(cause, reason)', 'the reason is kept'],
        ['A year later the auditor opens the case and reads the reason.', 'ok', 'Reject(cause, reason)', '“sensor is healthy”']]]
    },
    cards: now => [card('c-violet', 'What it says now', null, h('span', null, now ? now[0] : 'nothing yet')), card('c-amber', 'What the auditor finds', null, h('span', null, now ? now[1] : 'nothing yet'))]
  });

  /* An interview: tap a word, decide if it belongs in the model. */
  const TALK = [
    'When a ', ['alarm flood', 'y', 'A term with its own rules: when does a flood begin, and when is it over? Ask!'], ' comes in, I open a ', ['case', 'y', 'Engineers say it all day. It becomes RootCauseCase.'], '. I click the ', ['blue button', 'n', 'It belongs to today’s screen. Tomorrow it is green.'],
    ' and collect ', ['evidence', 'y', 'Not “data” and not “attachments”. It supports or weakens something.'], ' for each ', ['suspect', 'y', 'Interesting! In the meeting they said “hypothesis”. Is it the same? Ask, then choose one word.'], '. Then I save it in the ', ['table', 'n', 'A word from our world that the engineer has learned from us.'],
    '. If a suspect ', ['checks out', 'y', 'It means “is healthy, so I can rule it out”. There is a decision behind these two words.'], ', it’s off the list, but I ', ['never throw it away', 'y', 'A rule, said in passing. The most valuable words of the interview.'], '.'];
  W.ulTalk = () => {
    const seen = new Set(), total = TALK.filter(Array.isArray).length, out = says();
    const words = TALK.map(t => {
      if (!Array.isArray(t)) return t;
      const [text, k, why] = t;
      const b = h('button', { type: 'button', class: 'word-btn', onclick: () => { seen.add(text); b.classList.add(k === 'y' ? 'yes' : 'no'); b.setAttribute('aria-pressed', 'true'); out.textContent = `“${text}”: ${k === 'y' ? 'worth keeping' : 'not part of the domain'}. ${why}${seen.size === total ? ' That was the last one. Eight words, and three new questions to ask.' : ''}`; } }, text);
      return b;
    });
    out.textContent = 'Before you tap a word, decide for yourself: does it belong in the model?';
    return widget(h('blockquote', { class: 'talk' }, '“', ...words, '”'), out);
  };

  W.ulSame = () => W.sides({
    start: 'Six findings from conversations. Two words for one thing, or one word for two things?',
    all: 'The first kind needs a decision. The second kind needs a border.',
    sides: [['syn', 'Two words, one thing', 'two words, one thing: choose one'], ['hom', 'One word, two things', 'one word, two things: separate them']],
    items: [
      ['Suspect and hypothesis', 'both are a cause that is being checked', 'syn', 'The experts agree that it is the same. They prefer “hypothesis” in writing, so the code uses it.'],
      ['Unit', 'a reactor unit, and a unit of measurement', 'hom', 'They have nothing in common but the letters.'],
      ['Rule out and reject', 'said by two engineers about the same step', 'syn', 'Same step, same result. Choose one and use it everywhere.'],
      ['Close', 'close an alarm, and close a case', 'hom', 'One means “the value is normal again”, the other “somebody signed”. Different rules!'],
      ['Tag and signal name', 'in the old and the new manual', 'syn', 'The manual changed, the thing didn’t.'],
      ['State', 'of an alarm, and of the reactor in the simulation', 'hom', 'In the learning module, a state is a set of numbers. In alarms it is “new” or “acknowledged”.']]
  });

  DDD.registerPattern({
    id: 'ubiquitous-language', section: 'strategic', kind: 'lesson', category: 'Language and domain', minutes: 20,
    name: 'Ubiquitous language',
    tagline: 'Most misunderstandings are translations. Learn to hear the words of the domain and to use exactly those in your code.',
    lesson: {
      why: `<p>In NEXUS-1 an engineer rules out a cause, and the program deletes it. Nobody made a mistake that a test or a code review could find. The meaning was lost on the way, one friendly translation at a time.</p>
<p>The oldest advice in DDD is also the cheapest: stop translating. Speak the language of the experts, in meetings <b>and</b> in C#.</p>`,
      before: ['two-truths'],
      concepts: [
        {
          title: 'Every translation loses something',
          picture: '<p>Children play a game: whisper a sentence to the next one, and listen to what comes out at the end. Everybody listens carefully, and it still goes wrong.</p>',
          guide: {
            see: 'One sentence of an engineer on its way to the code.',
            play: ['Follow it <b>With translators</b>. Where exactly is the meaning lost?', 'Follow it <b>With one language</b>. What did the question cost?'],
            keep: 'Nobody in the chain was careless. “Remove” is a good word, only not the word of the engineer.'
          },
          see: { widget: 'ulChain' },
          name: `<p>The <dfn>ubiquitous language</dfn> is one set of words that experts and developers use together: in conversations, tickets, tests, class names and messages on the screen. A person who knows the domain without programming is called a <dfn>domain expert</dfn>.</p>
<p>It is not “the language of the business” that developers have to learn. It is made <b>together</b>. Experts are often vague too, and your questions make their words sharper.</p>`
        },
        {
          title: 'Learn to listen',
          picture: '<p>A good doctor lets you talk first. Often the most important sentence begins with “Oh, and by the way”.</p>',
          guide: {
            see: 'A short interview with an engineer. Eight words can be tapped.',
            play: ['Decide for each word: does it belong in the model? Then tap it.', 'Look for the <b>rule</b> that is hidden in a side remark.'],
            keep: 'Nouns are easy to hear. Verbs show the behavior, and words like “never”, “always” and “unless” show the rules.'
          },
          see: { widget: 'ulTalk' },
          name: `<p>Don’t ask “what fields do you need?”. The answer is always a form. Ask “what happened the last time?”, “what goes wrong?” and “what would you never do?”.</p>
<p>And repeat what you heard in your own sentence: “So a rejected hypothesis stays in the case?” If the expert corrects you, you have saved a week.</p>`
        },
        {
          title: 'Two words, or two things?',
          picture: '<p>“Sofa” and “couch” are the same piece of furniture. A “bank” can hold your money or a river. The two problems look alike, and need opposite cures.</p>',
          guide: {
            see: 'Six findings from conversations at the plant.',
            play: ['For each one: is it two words for one thing, or one word for two things?'],
            keep: 'Synonyms: choose one word and be stubborn. Homonyms: don’t look for a compromise, draw a border.'
          },
          see: { widget: 'ulSame' },
          name: `<p>Two words for one thing are <dfn>synonyms</dfn>. If both are in the code, readers look for a difference that doesn’t exist. One word for two things is a <dfn>homonym</dfn>. It is a sign that you are standing on the border between two <dfn>bounded contexts</dfn>.</p>
<p>So the language is ubiquitous <b>inside</b> one context. The attempt to give the whole company one meaning for “unit” only produces long meetings.</p>`
        },
        {
          title: 'Until it is in the code, it isn’t shared',
          picture: '<p>A street has an official name, and a name that everybody uses. The map should show the one that people ask for.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Before</th><th>After</th><th>What we learned from the change</th></tr></thead><tbody>
<tr><td data-label="Before"><code>DeleteCause(id)</code></td><td data-label="After"><code>Reject(cause, reason)</code></td><td data-label="What we learned">A rejection has a reason, and nothing is deleted.</td></tr>
<tr><td data-label="Before"><code>SetStatus(3)</code></td><td data-label="After"><code>CloseWithVerdict(…)</code></td><td data-label="What we learned">A case can’t close without a verdict.</td></tr>
<tr><td data-label="Before"><code>CaseData</code></td><td data-label="After"><code>Evidence</code></td><td data-label="What we learned">Only a part of the data supports a hypothesis. The rest was never used.</td></tr>
<tr><td data-label="Before"><code>probability</code></td><td data-label="After"><code>ConfidenceScore</code></td><td data-label="What we learned">Nobody ever measured a probability.</td></tr>
</tbody></table></div>` },
          name: `<p>A new name is more than cosmetics. If the right word is hard to use in your code, the <b>model</b> is wrong and not the word. <code>Reject(cause, reason)</code> couldn’t be written while causes were being deleted.</p>
<p>It also works in the other direction. When the experts begin to use a word that you suggested, the language is really shared.</p>`
        }
      ],
      critical: `<p>Robyn Lutz studied the software errors of the <a href="https://www.academia.edu/845001/Analyzing_software_requirements_errors_in_safety_critical_embedded_systems" target="_blank" rel="noopener">Voyager and Galileo spacecraft</a> (1993). Among the safety-related functional faults, errors in recognizing the requirements were the main cause: 62% on Voyager and 79% on Galileo. A shared language works on exactly this step, before any code exists.</p>
<p><b>The limit:</b> the study is ten years older than DDD and doesn’t test it. And a shared language doesn’t replace a written and reviewed specification. It makes one easier to write, and easier to check for the people who sign it.</p>`,
      dev: [
        'Keep a short list of words with one sentence each, next to the code. Delete what nobody uses.',
        'Rename when you learn a better word. It is cheap today and expensive in a year.',
        'Write the names of your tests as sentences of an expert: <code>A_rejected_hypothesis_stays_in_the_case</code>.',
        'Be careful with <code>Manager</code>, <code>Data</code>, <code>Info</code>, <code>Process</code> and <code>Handle</code>. They often mark a place where you didn’t ask.',
        'If experts and code use different human languages, write down the pairs once and stay with them.'
      ],
      code: `public sealed record Rejection(string Cause, string Reason);

public sealed class RootCauseNotes
{
    private readonly List<string> _hypotheses = [];
    private readonly List<Rejection> _rejections = [];

    public IReadOnlyList<Rejection> Rejections => _rejections.AsReadOnly();

    public void Suspect(string cause) => _hypotheses.Add(cause);

    // "If a suspect checks out, it's off the list, but I never throw it away."
    public void Reject(string cause, string reason)
    {
        if (!_hypotheses.Remove(cause))
            throw new InvalidOperationException($"{cause} is not a hypothesis.");
        _rejections.Add(new Rejection(cause, reason));
    }
}`,
      codeNote: 'The sentence of the engineer is the comment. Look for a synonym that slipped in. There is one: <code>Suspect</code> adds a <em>hypothesis</em>. How would you rename it?',
      myths: [
        ['“We have a glossary, so we have a ubiquitous language.”', 'A glossary is a list. The language is what people really say, and what the code really says.'],
        ['“The experts must learn our terms.”', 'If an expert says “record” or “status 3”, they are being polite. Ask how they would say it to a colleague.'],
        ['“Naming is a matter of taste.”', 'Sometimes. But <code>Delete</code> and <code>Reject</code> are not two tastes. They are two behaviors.'],
        ['“One language for the whole company.”', 'One language for each context. Different meanings are normal, and hidden differences are the danger.']
      ],
      keep: [
        'Use the same words in conversations, tests and code.',
        'Listen for verbs, and for “never”, “always” and “unless”.',
        'Synonyms need a decision. Homonyms need a border.',
        'If the right word doesn’t fit into the code, change the model.'
      ],
      next: 'subdomains'
    },
    quiz: [
      { q: 'An engineer “rules out” a cause, and the code has DeleteCause. What is the real problem?', options: ['The method name is too short', 'The code does something else than the engineer means', 'The method should be async', 'The engineer should learn the words that the code uses'], answer: 1, explain: 'Ruling out keeps the cause and its reason. The wrong word led to the wrong behavior.' },
      { q: 'Two engineers say “reject” and “rule out” for the same step. What do you do?', options: ['Choose one word with them and use it everywhere', 'Create a class for each word', 'Draw a border between the contexts of the two engineers', 'Use a neutral word such as process'], answer: 0, explain: 'They are synonyms. With two names in the code, readers would look for a difference.' },
      { q: 'Alarms are “closed” and cases are “closed”, with different rules. What does it tell you?', options: ['One of the teams uses the word wrongly', 'You need one shared class with a flag for the kind', 'You may be at the border of two contexts', 'Nothing, words always differ'], answer: 2, explain: 'One word with two meanings is the classic sign of a border.' },
      { q: 'Which question teaches you most about the domain?', options: ['Which fields do you need?', 'Which color should the button have?', 'Should we use a table or a list?', 'What would you never do?'], answer: 3, explain: 'The answer contains rules. A question about fields always ends in a form.' },
      { q: 'Where does the ubiquitous language hold?', options: ['In the whole company', 'Inside one bounded context', 'Only in the documentation', 'Only between developers'], answer: 1, explain: 'It is everywhere in the work of one context: talk, tests, code and screens. Another context has its own.' }
    ]
  });
})();
