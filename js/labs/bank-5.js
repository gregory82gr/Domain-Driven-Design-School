/* The C# project: Alcyone Bank, sprint 5: databases, repetition and power cuts. */
(function () {
  const { cls, line, note, G } = DDD.uk;
  const { box, arrow, T } = DDD.fig;

  const step = (k, y, c, a, b) => box(k, 20, y, 300, 46, c, a, b);
  const fig =
    step('note1', 10, 'c-amber', '1. Note: Requested', 'payments.db') + arrow(170, 56, 170, 72) +
    step('reserve', 74, 'c-green', '2. Reserve the money', 'accounts.db, id P-1') + arrow(170, 120, 170, 136) +
    step('note2', 138, 'c-amber', '3. Note: Sent', 'payments.db') + arrow(170, 184, 170, 200) +
    step('send', 202, 'c-rose', '4. Send', 'network, id P-1') + arrow(170, 248, 170, 264) +
    step('settle', 266, 'c-green', '5. Settle the money', 'accounts.db, id P-1') + arrow(170, 312, 170, 328) +
    step('note3', 330, 'c-amber', '6. Note: Settled', 'payments.db') +
    G('cut', T(415, 60, 'Power cut?', { cls: 'fbold' }) + T(415, 80, 'Anywhere.', {}) + T(415, 100, 'Begin again at the', { cls: 'fsm' }) + T(415, 116, 'last note.', { cls: 'fsm' })) +
    G('id', T(415, 240, 'The same id', { cls: 'fbold' }) + T(415, 260, 'in every step.', {}) + T(415, 280, 'The second time', { cls: 'fsm' }) + T(415, 296, 'has no effect.', { cls: 'fsm' }));

  const books =
    G('adb', cls('adb', 10, 20, 220, 'accounts.db', ['Accounts, Holds', 'Movements: 1, 2, 3, 4'], ['balance + movement:', 'one save'], { c: 'c-green' })) +
    G('feed', cls('feed', 280, 20, 220, 'LedgerFeed', null, ['“What comes after 3?”'], { stereo: 'in Bank.Host', c: 'c-amber' })) + line(280, 60, 230, 60, { dash: true }) +
    G('ldb', cls('ldb', 280, 130, 220, 'ledger.db', ['Entries, Lines', 'Progress: 3'], ['entry + progress:', 'one save'], { c: 'c-violet' })) + line(390, 86, 390, 130) +
    G('note', note('note', 10, 150, 230, 'Nobody has to remember\nto send anything.\nThe reader asks.'));

  DDD.registerPattern({
    section: 'labs', category: 'Project', id: 'bank-5', kind: 'sprint', name: 'Bank 5: Two taps, one payment',
    tagline: 'Three databases, a network and a power cut at any moment. No cent is lost, and nothing is paid twice.',
    sprint: {
      proj: 'bank', n: 5, prefix: 'Bank', folder: 'labs/02-bank/sprint-5-exactly-once',
      difficulty: 9, hours: '6–8 hours', practices: ['ef-core', 'concurrency', 'outbox', 'inbox', 'eventual-consistency'],
      brief: {
        id: 'AB-176', from: 'Sofia, payment operations',
        subject: 'The rent, twice',
        body: `<p>A customer paid her rent on the train. She tapped “Pay”, then came a tunnel. The app showed nothing, so she tapped again. The rent left her account twice.</p>
<p>The same night we installed an update, and eleven payments simply weren’t there any more after the restart. Their money is still reserved.</p>
<p>And then there is a case that nobody could explain to me. Two card payments of 80 euros at the same second, from an account with 100 euros. Both were accepted.</p>
<p>I know that networks fail and that servers are restarted. I don’t want you to prevent that. I want that it <b>doesn’t matter</b>.</p>`,
        acceptance: [
          'After a restart, everything is still there.',
          'The same payment requested twice is one payment. Two payments with the same content but different ids are two.',
          'The same id for another payment is refused.',
          'Two programs can’t spend the same money, not even at the same moment. If there is enough for both, both succeed.',
          'After a power cut at any moment, each payment comes to its end, the money is right, and the books agree.'
        ],
        constraints: ['Each context gets a database of its own. No transaction reaches over two of them.', 'The rules don’t change. The models know nothing about databases.', 'The network recognizes an id that it has seen before, and only repeats its answer. We have checked that with them.']
      },
      diagnose: {
        file: 'Bank.Payments/PaymentDesk.cs',
        intro: '<p>Read <code>Pay</code> and <code>Hear</code> line by line. After each line, imagine that the light goes out. What is lost?</p>',
        smells: [
          { t: 'Only in memory', find: ['private readonly Dictionary<string, Payment> _payments = [];'], html: '<p>That is where the eleven payments were.</p>' },
          { t: 'The second tap is an accident', find: ['_payments.Add(id, payment);'], html: '<p>With the same id, <code>Add</code> throws a technical exception. The customer sees “error” and tries a third time with a new id.</p>' },
          { t: 'First the note, then the money', find: ['payment.Settle();', 'money.Settle(payment);'], html: '<p>In memory the order doesn’t matter. With databases it does: if the note is saved and then the light goes out, the payment counts as finished. Nobody looks at it again, and the money stays reserved forever.</p>' },
          { t: 'Only asking, never sending again', find: ['foreach (var payment in Open()) Hear(payment, network.Ask(payment));'], html: '<p>If the message got lost <b>before</b> it reached the network, we can ask for a hundred years. And a payment that is still <code>Requested</code> should not be asked about but continued.</p>' }
        ],
        questions: [
          ['Couldn’t we put everything into one transaction?', '<p>Accounts and payments perhaps, if they shared a database. The network never. As soon as somebody outside takes part, there is no “both or neither” any more. So we need a way that works without it, and then it also works between our own databases.</p>'],
          ['What does “exactly once” mean?', '<p>Nobody can promise that a message is <b>delivered</b> exactly once. But you can achieve that it <b>has an effect</b> exactly once: repeat until there is an answer (at least once), and recognize repetitions (at most once). An engineer of Starling Bank <a href="https://www.infoq.com/presentations/starling-bank" target="_blank" rel="noopener">describes the same principle</a> as the heart of their architecture.</p>'],
          ['Who chooses the id of a payment?', '<p>The phone, <b>before</b> the first attempt. If the server chose it, the second tap would get a new one, and nobody could see that it is the same wish. The name for it is <b>idempotency key</b>.</p>']
        ]
      },
      design: {
        intro: '<p>There are two ideas. Each step can be repeated without harm. And we note down that a step is done only <b>after</b> it is done. Together they are enough.</p>',
        figures: [
          { title: 'Six steps, and the light can go out between any two', w: 510, h: 390, svg: fig, parts: {
            note1: ['Requested', 'First we write down what the customer wants. If the power fails before that, nothing has happened, and the phone tries again.'],
            reserve: ['Reserve', 'The id of the hold is the id of the payment. The account recognizes it the second time.'],
            note2: ['Sent', 'Before we send. From now on we have to ask what became of it.'],
            send: ['Send', 'We may send again, but always with the same id.'],
            settle: ['Settle', 'The money leaves the account, before we note that the payment is finished.'],
            note3: ['Settled', 'Only now is it over. If the power fails just before this line, we ask again, settle again (without effect) and write the note.'],
            cut: ['The test does it', 'It switches off the power at the first moment, then at the second, and so on, until there is no moment left.'],
            id: ['One id', 'It travels with the payment from the phone to the network. It is the thread that holds everything together.'] } },
          { title: 'How the books keep up', w: 510, h: 260, svg: books, parts: {
            adb: ['accounts.db', 'The movement is a line of the account statement. It is saved in the same transaction as the balance.'],
            feed: ['LedgerFeed', 'It asks the books how far they have come, and fetches the rest.'],
            ldb: ['ledger.db', 'The entry and the new progress are saved together. So no movement is booked twice, and none is skipped.'],
            note: ['Pull instead of push', 'In NEXUS-1, a relay carried messages from an outbox. Here the reader fetches them. The basis is the same: a row that is saved together with the change.'] } }],
        decisions: [
          ['Why do holds now stay in the account when they are over?', '<p>Because the account otherwise can’t distinguish “settle it again” from “settle something that I never knew”. In sprint 2 a second <code>Settle</code> was an error. Now it is a harmless repetition. One old test has to change its mind, and that is a decision of the business: Sofia wants it that way.</p>'],
          ['Two payments at the same second: who notices?', '<p>The database. Each account has a version. If somebody has saved the account since we read it, our save fails, and we begin again: read the <b>new</b> balance and let the account decide again. The second payment of 80 euros then sees 20 euros and is refused.</p>'],
          ['Why does the version increase even if only a hold was added?', '<p>A new hold is a row in another table, and the row of the account stays the same. For the database, nothing has changed. For us, everything has. This is the most common hole in this pattern, and exactly the bug from Sofia’s ticket.</p>'],
          ['A transfer inside the bank saves two accounts together. Is that allowed?', '<p>Here, yes: one context, one database, one transaction. The price: the two accounts are changed together, and collisions become a little more frequent. If they lived in different databases one day, the transfer would need the way of the payment.</p>'],
          ['Why is the journal mapped by hand, and the account by EF Core?', '<p>An account changes, and EF Core is good at finding out what has changed. An entry never changes. A few simple rows and one method for the translation are easier to understand there. You don’t have to use the same tool everywhere.</p>'],
          ['Why isn’t there an outbox as in NEXUS-1?', '<p>There is one, it only has another name. The table <code>Movements</code> has a natural meaning (the account statement) and can be read in order. If there were several receivers or a message broker, a real outbox would be the better choice.</p>']
        ],
        hints: [
          '<p>First make the account idempotent, without a database. This is pure C# and has a test of its own.</p>',
          '<p>Then turn the storage into interfaces: <code>IAccounts</code>, <code>IPayments</code>, <code>IJournal</code>. An implementation in memory keeps all the old tests green.</p>',
          '<p>Each use case opens its own store and throws it away at the end. The services get a <code>Func&lt;IAccounts&gt;</code>, not an <code>IAccounts</code>.</p>',
          '<p>Write one method <code>Continue(id)</code> that looks at the status and does the next steps. <code>Pay</code> and <code>AskAgain</code> both call it. Then there is only one way through the life of a payment.</p>',
          '<p>If the power-cut test fails, its message names the moment. Count along in the figure.</p>'
        ]
      },
      refactor: {
        intro: '<p>The largest sprint. Do it in this order, and you always have something that works.</p>',
        steps: [
          'Give <code>Hold</code> a status and make <code>Reserve</code>, <code>Settle</code> and <code>Release</code> repeatable. Rewrite the one old test.',
          'Introduce the three storage interfaces with implementations in memory.',
          'Rewrite <code>PaymentDesk</code> around <code>Continue</code>: first the money, then the note.',
          'Create the three storage projects with EF Core.',
          'Add the version to the accounts, and the retry to <code>AccountService</code>.',
          'Replace the direct call of the ledger with <code>LedgerFeed</code>.',
          'Put it together in <code>Stores</code> and <code>BankApp.PickUp</code>.'
        ],
        mistakes: [
          'Recognizing a repetition by its content: same receiver, same amount, same minute. Some people really do buy two coffees.',
          'Retrying with the old object after a collision. You have to read again, otherwise you save a decision about a balance that isn’t true any more.',
          'Accepting a known id without comparing the content. An app with a bug would then get “paid” for a payment that nobody made.',
          'Catching the power cut in the test with <code>try/finally</code> and cleaning up there. A real power cut has no <code>finally</code>.'
        ],
        first: ['Bank.Payments/PaymentDesk.cs', 'Bank.Accounts/Account.cs', 'Bank.Accounts/AccountService.cs', 'Bank.Accounts.Storage/AccountsInDatabase.cs', 'Bank.Accounts.Storage/AccountsDb.cs', 'Bank.Host/LedgerFeed.cs', 'Bank.Host/Stores.cs']
      },
      tests: {
        intro: '<p>The most important test is <code>A_power_cut_at_any_moment_…</code>. It counts each save and each call to the network, before and after. In the first round the light goes out at moment 1, in the second at moment 2, until a payment gets through undisturbed. It doesn’t ask you which moments are dangerous. It tries all of them.</p>',
        run: '<p>One old test turns red on purpose: <code>Settling_the_same_hold_again_is_refused</code>. Everything else stays as it is.</p>',
        challenge: '<p>Swap the two lines in <code>Hear</code>: first save the note, then settle the money. Which moment does the test name? Explain it to somebody with the figure in your hand. Then swap them back.</p>'
      },
      reflect: {
        questions: [
          ['Where can the program still disagree with itself?', '<p>For a short time, at several places: the money is reserved, and the payment still says “requested”. The account has changed, and the books don’t know it yet. This is eventual consistency. It is acceptable because each of these states is <b>known</b>, and something is running that ends it.</p>'],
          ['What do you have to watch in operation?', '<p>The age of the oldest open payment, and how far the books are behind. Both numbers should be small. If one of them grows, <code>PickUp</code> isn’t running, and nothing else will tell you.</p>'],
          ['Is LedgerFeed also right with SQL Server and many writers at the same time?', '<p>Not without a change. SQL Server gives out identity numbers <b>before</b> a transaction is finished. So number 8 can become visible before number 7. If the reader stops at 8, it never sees 7. SQLite allows only one writer at a time, so it doesn’t happen here. With SQL Server you read only up to the oldest transaction that is still open (<code>MIN_ACTIVE_ROWVERSION()</code> helps with that), or you mark each row when it has been processed, as in an outbox. The daily comparison from sprint 3 would find the gap.</p>'],
          ['We assumed that the network recognizes an id. And if it doesn’t?', '<p>Then we must never send again. We could only ask, and at the end a person would have to call. This assumption is so important that it is written in the ticket and at the interface.</p>']
        ],
        review: [
          { code: 'if (await db.Payments.AnyAsync(p => p.Id == id)) return;\ndb.Payments.Add(payment);', comment: '<p>Between these two lines the second tap can arrive. The check is friendly, but only the primary key is certain. Keep both, and handle the collision.</p>' },
          { code: 'Polly.Handle<Exception>().Retry(3, () => network.Send(payment))', comment: '<p>A retry is only safe if the receiver recognizes the id. That has to be decided first. After that, a library may do the repeating.</p>' }
        ],
        rubric: [
          'Both test projects are green, and exactly one old test has a new meaning.',
          'I can put my finger on any arrow of the figure and say what happens if the power fails there.',
          'I can explain why the note comes after the step, and why “sent” is the exception.',
          'I can explain the difference between “delivered once” and “has an effect once”.',
          'I know which assumption about the network everything depends on.'
        ],
        next: '<p>Each context has its own data now, and every step can be repeated. That is precisely what a separate service would need. Nikos has noticed it, too. <a href="#/labs/bank-6">Sprint 6</a>.</p>'
      }
    }
  });
})();
