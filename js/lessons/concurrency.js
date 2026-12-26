/* Lesson: Optimistic concurrency. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.coRace = () => story({
    label: 'Who protects the case?', start: 'Two screens open RCA-1',
    runs: {
      none: ['Nobody', [
        ['Petros and Ioanna open the case. Both see the same.', null, 'open, no evidence of vibration', 'open, no evidence of vibration', 'version 1'],
        ['Ioanna adds: “vibration began first”, and saves.', null, 'open, no evidence of vibration', 'vibration began first', 'vibration began first'],
        ['Petros closes the case: “Cause: FV-104”. The program loads the case, closes it and saves. Nobody complains.', 'bad', 'cause: FV-104', 'vibration began first', 'cause FV-104, although the vibration began first']]],
      save: ['A version, checked when saving', [
        ['Both open the case.', null, 'version 1', 'version 1', 'version 1'],
        ['Ioanna saves her evidence.', null, 'version 1', 'version 2', 'version 2'],
        ['Petros sends his verdict. The program loads the case (version 2), closes it and saves. Between loading and saving nothing happened, so everything is fine for the database.', 'bad', 'cause: FV-104', 'version 2', 'version 3, and the same contradiction']]],
      seen: ['The version that was on the screen', [
        ['Both open the case. The page remembers: version 1.', null, 'version 1', 'version 1', 'version 1'],
        ['Ioanna saves her evidence.', null, 'version 1', 'version 2', 'version 2'],
        ['Petros sends his verdict and “I have seen version 1”. The program loads version 2 and stops.', 'warn', 'Please look again', 'version 2', 'version 2, unchanged'],
        ['He reads the new evidence and changes his mind. His second request says version 2.', 'ok', 'cause: P-101', 'version 2', 'version 3, without a contradiction']]]
    },
    cards: now => [
      card('c-amber', 'Screen of Petros', null, h('span', null, now ? now[0] : 'empty')),
      card('c-violet', 'Screen of Ioanna', null, h('span', null, now ? now[1] : 'empty')),
      card('c-blue', 'Database', null, h('span', null, now ? now[2] : 'version 1'))]
  });

  W.coRoot = () => {
    let way = 'row', ver = 1, notes = 1;
    const pick = choice('Version belongs to', [['row', 'the row of the case'], ['root', 'the whole aggregate']], k => { way = k; ver = 1; notes = 1; show('Start again.'); });
    const cards = h('div', { class: 'mq-cards' }), out = says();
    const act = (part, text) => { if (part) notes++; if (!part || way === 'root') ver++; show(part && way === 'row' ? `${text} It is a new row in another table. The row of the case didn’t change, so its version stays ${ver}. Whoever saves next notices nothing.` : `${text} The case is now version ${ver}.`); };
    function show(text) {
      pick.mark(way);
      cards.replaceChildren(card('c-green', 'Table Cases', null, h('span', null, `RCA-1, version ${ver}`)), card('c-blue', 'Table Evidence', null, h('span', null, `${notes} ${notes === 1 ? 'row' : 'rows'}`)));
      out.textContent = text;
    }
    show('Change the title, then add evidence. Watch the version.');
    return widget(pick.el, cards, h('div', { class: 'btn-row' }, btn('Change the title', () => act(false, 'The title is a column of the case.')), btn('Add evidence', () => act(true, 'Evidence added.'))), out);
  };

  W.coAfter = () => W.sides({
    start: 'Saving failed, because somebody else was faster. May the program simply repeat the request?',
    all: 'The question is always: did the person decide something based on what they saw?',
    sides: [['rep', 'Repeat automatically', 'repeating is harmless'], ['ask', 'Ask the person', 'a person has to look again']],
    items: [
      ['Add a photo as evidence', '', 'rep', 'The photo is welcome whatever else has happened.'],
      ['Close the case with a verdict', '', 'ask', 'The verdict rests on what was on the screen.'],
      ['Count a new alarm', '', 'rep', 'One more is one more.'],
      ['Reject the hypothesis FT-7', '', 'ask', 'New evidence might speak for it.'],
      ['Transfer 100 euros', '', 'rep', 'Load again, and the account itself checks the balance. The wish of the person didn’t depend on it.'],
      ['Set the price to 95 instead of 100', '', 'ask', 'Perhaps somebody has just changed it to 80.']]
  });

  DDD.registerPattern({
    id: 'concurrency', section: 'technical', kind: 'lesson', category: 'Persistence', minutes: 20,
    name: 'Optimistic concurrency',
    tagline: 'Nobody made a mistake, and still the result is wrong. A small number notices it.',
    lesson: {
      why: `<p>Ioanna adds the evidence that changes everything. Five minutes later, Petros closes the case. On his screen, the evidence isn’t there, because he had opened the page before. Both have acted correctly, each rule was kept, and the archive now holds a verdict that contradicts its own evidence.</p>
<p>In a test with one user, this never happens. In production, it happens on the day when everybody is working on the same case, which is the most important one.</p>`,
      before: ['ef-core', 'aggregate-size'],
      concepts: [
        {
          title: 'Two moments in which it can go wrong',
          picture: '<p>You read a shared letter, go for lunch, come back and sign it. Meanwhile somebody has changed the second page. The pen doesn’t notice.</p>',
          guide: {
            see: 'Two people with the same case, and three degrees of protection.',
            play: ['Play all three to the end.', 'Why isn’t the second one enough, although it has a version?'],
            keep: 'The version must travel to the screen and back. Otherwise it only protects a few milliseconds.'
          },
          see: { widget: 'coRace' },
          name: `<p>A <dfn>lost update</dfn> is a change that somebody else’s change overwrites. There are two moments: two requests <b>at the same time</b> (milliseconds), and a person who <b>thinks</b> (minutes). The database can only see the first one.</p>`
        },
        {
          title: 'Lock, or check?',
          picture: '<p>In a library, you can chain the book to the desk while somebody reads it. Or everybody reads, and whoever wants to write a note first checks if it is still the same edition.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Pessimistic</th><th>Optimistic</th></tr></thead><tbody>
<tr><th>Idea</th><td data-label="Pessimistic">lock first, then work</td><td data-label="Optimistic">work, and check when saving</td></tr>
<tr><th>Good when</th><td data-label="Pessimistic">collisions are frequent and repeating is expensive</td><td data-label="Optimistic">collisions are rare: most business applications</td></tr>
<tr><th>Price</th><td data-label="Pessimistic">others wait; forgotten locks; two locks that wait for each other</td><td data-label="Optimistic">sometimes somebody has to repeat their work</td></tr>
<tr><th>In a web page</th><td data-label="Pessimistic">hard: nobody knows if the user is still there</td><td data-label="Optimistic">natural: the version travels with the page</td></tr>
</tbody></table></div>` },
          name: `<p>With <dfn>optimistic concurrency</dfn>, each row has a version. Saving says: “Change it <b>where the version is still 4</b>.” If no row is found, somebody else was faster, and EF Core throws a <code>DbUpdateConcurrencyException</code>.</p>`
        },
        {
          title: 'The version belongs to the aggregate',
          picture: '<p>A contract with a new appendix is a new contract, even if page 1 is still the same.</p>',
          guide: {
            see: 'A case with its evidence, in two tables.',
            play: ['Add evidence while the version belongs to the row.', 'Switch to the whole aggregate, and do it again.'],
            keep: 'Any change inside the border is a change of the whole.'
          },
          see: { widget: 'coRoot' },
          name: `<p>A database counts rows. That several rows together are <b>one</b> thing is known only to your model. So your code must raise the version of the root whenever a part changes. In NEXUS-1, <code>NexusDb</code> does this when saving.</p>
<p>Here you also see why small aggregates are valuable. If the whole reactor were one aggregate, everybody would collide with everybody.</p>`
        },
        {
          title: 'And then? Repeat or ask',
          picture: '<p>If the elevator is full, you take the next one. If your apartment has been rented out in the meantime, you should talk to somebody first.</p>',
          guide: {
            see: 'Six requests that failed because of a collision.',
            play: ['Decide: may the program repeat it alone, or must a person look?'],
            keep: 'Repeat the wish, never the decision.'
          },
          see: { widget: 'coAfter' },
          name: `<p>To <dfn>retry</dfn> means: load <b>again</b>, let the model decide again, save. It never means to save the old object by force. Limit the number of attempts, and use a fresh <code>DbContext</code> each time.</p>
<p>What counts as a conflict is a question for the experts. Two pieces of evidence at the same time aren’t one for them.</p>`
        }
      ],
      critical: `<p>In banking, a lost update is lost money. In the control room, it is a decision based on a picture that is no longer valid. The version makes “what did the person see when they signed?” a question with an answer: verdict on version 7. This is valuable in each investigation.</p>
<p><b>The limit:</b> it only notices changes <b>inside</b> one aggregate that were made through the program. It doesn’t notice that the plant itself has changed, or that another case makes this verdict doubtful. And it gives no guarantee about time: if a system has to react within milliseconds, other techniques and other proofs are needed.</p>`,
      dev: [
        'EF Core: <code>IsConcurrencyToken()</code> for your own version, <code>IsRowVersion()</code> for a column that SQL Server counts.',
        'Put the version into the page, and send it with each command. On the web, the headers <code>ETag</code> and <code>If-Match</code> exist for this.',
        'Write a test with two <code>DbContext</code> objects that load the same case. It is short and very convincing.',
        'Transactions don’t solve this by themselves. At the usual level, both may read the old state and write one after the other.',
        'Look at the log: if one aggregate collides often, it is too big.'
      ],
      code: `public sealed class ConcurrentChange(string id) : Exception($"{id} was changed by somebody else. Please look again.");

public sealed class Document(string id)
{
    private readonly List<string> _notes = [];

    public string Id { get; } = id;
    public int Version { get; private set; } = 1;
    public string? ApprovedBy { get; private set; }
    public IReadOnlyList<string> Notes => _notes.AsReadOnly();

    public void AddNote(string text)
    {
        _notes.Add(text);
        Version++;                              // a part changed, so the whole has changed
    }

    /// <summary>An approval refers to what the person has read.</summary>
    public void Approve(string by, int seenVersion)
    {
        if (seenVersion != Version) throw new ConcurrentChange(Id);
        ApprovedBy = by;
        Version++;
    }
}

public static class Retry
{
    /// <summary>For wishes that don't depend on what was on the screen. The action loads everything again.</summary>
    public static void OnConflict(Action loadAskSave, int attempts = 3)
    {
        for (var i = 1; ; i++)
        {
            try { loadAskSave(); return; }
            catch (ConcurrentChange) when (i < attempts) { }
        }
    }
}`,
      codeNote: 'Here the model checks the version itself. In NEXUS-1, the application service does it, and the database checks once more when saving. You need both checks: one for the minutes and one for the milliseconds.',
      myths: [
        ['“We use transactions, so it can’t happen.”', 'The person thinks for ten minutes, and no transaction stays open that long. It protects the saving, not the thinking.'],
        ['“It has never happened to us.”', 'You wouldn’t know. A lost update throws no error. That is what makes it dangerous.'],
        ['“The last one wins, that’s fair.”', 'For the name of a photo album perhaps. For a verdict, a dose or a price, it means that somebody loses their work without being told.'],
        ['“On a conflict, we just save again.”', 'Then the check is only decoration. Load again, and let the model decide again.']
      ],
      keep: [
        'Two moments: milliseconds between two requests, and minutes in front of the screen.',
        'The version travels to the screen and back.',
        'Each change inside raises the version of the root.',
        'Repeat wishes automatically. Decisions go back to the person.'
      ],
      next: 'read-models'
    },
    quiz: [
      { q: 'Optimistic concurrency means …', options: ['locking the row as soon as the page opens', 'hoping that nothing happens', 'checking when saving if somebody was faster', 'that the last one always wins'], answer: 2, explain: 'Everybody can work, and collisions are noticed at the end. That fits when they are rare.' },
      { q: 'EF Core checks the version when saving. Petros had the page open for ten minutes. Is he protected?', options: ['Only if the page sends the version back', 'Yes, always', 'Yes, EF Core remembers what he has seen', 'Only if he is the administrator'], answer: 0, explain: 'Otherwise the program compares with the version that it has just loaded, and that one is always new.' },
      { q: 'New evidence was added. Why must the version of the case go up?', options: ['The table for evidence needs a key', 'EF Core would otherwise not save the evidence', 'It makes the query faster', 'The evidence is a part of the whole'], answer: 3, explain: 'Rules and verdicts refer to the whole case. The database only sees a new row somewhere else.' },
      { q: 'Which request may be repeated automatically after a collision?', options: ['Closing a case with a verdict', 'Adding a photo', 'Rejecting a hypothesis', 'Changing a dose from 5 to 7'], answer: 1, explain: 'It doesn’t depend on what the person saw. The others are decisions.' },
      { q: 'One aggregate has collisions all the time. What is a likely reason?', options: ['The database is too slow for the load', 'The version should be a date', 'The aggregate is too large', 'There are too few locks'], answer: 2, explain: 'People change things that have nothing to do with each other but share a border. Draw it smaller.' }
    ]
  });
})();
