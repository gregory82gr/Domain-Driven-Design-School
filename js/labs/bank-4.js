/* The C# project: Alcyone Bank, sprint 4: payments to other banks, and the answer that doesn't come. */
(function () {
  const { cls, line, note, G } = DDD.uk;
  const { box, arrow } = DDD.fig;

  const life =
    box('requested', 20, 40, 130, 56, 'c-blue', 'Requested') +
    box('sent', 200, 40, 130, 56, 'c-amber', 'Sent', 'we don’t know') +
    box('settled', 380, 10, 120, 50, 'c-green', 'Settled') +
    box('refused', 380, 100, 120, 50, 'c-rose', 'Refused') +
    arrow(150, 68, 198, 68) + arrow(330, 58, 378, 38) + arrow(330, 80, 378, 118) +
    DDD.fig.path('M85 98 C 95 185, 330 185, 398 152') +
    G('money', note('money', 20, 200, 470, 'The money:  reserved when it is sent.\nSettled: it leaves.   Refused: it is free again.\nNo answer: it stays reserved.'));

  const parts =
    G('desk', cls('desk', 170, 20, 170, 'PaymentDesk', null, ['the order of steps'], { stereo: 'application', c: 'c-blue' })) +
    line(170, 60, 130, 100) + line(340, 60, 385, 100) +
    G('money', cls('money', 10, 100, 190, 'ICustomerMoney', null, ['Reserve() Settle()', 'Release()'], { stereo: 'port', c: 'c-amber' })) +
    G('net', cls('net', 310, 100, 190, 'IPaymentNetwork', null, ['Send() Ask()'], { stereo: 'port', c: 'c-amber' })) +
    line(105, 230, 105, 190, { end: 'tri', dash: true }) + line(405, 230, 405, 173, { end: 'tri', dash: true }) +
    G('adapter', cls('adapter', 10, 230, 190, 'MoneyAtAccounts', null, null, { stereo: 'in Bank.Host', c: 'c-green' })) +
    G('acl', cls('acl', 310, 230, 190, 'InstantNetwork', null, ['AC04: AccountClosed'], { stereo: 'translator', c: 'c-rose' })) +
    line(405, 295, 405, 330) + G('scheme', note('scheme', 270, 330, 230, 'The network: RJCT, AC04,\nEndToEndId, IntrBkSttlmAmt'));

  DDD.registerPattern({
    section: 'labs', category: 'Project', id: 'bank-4', kind: 'sprint', name: 'Bank 4: The answer that doesn’t come',
    tagline: 'A payment to another bank can arrive, be refused, or leave you in the dark. The third one needs a name.',
    sprint: {
      proj: 'bank', n: 4, prefix: 'Bank', folder: 'labs/02-bank/sprint-4-payments',
      difficulty: 8, hours: '4–5 hours', practices: ['anti-corruption-layer', 'process-manager', 'context-map', 'entities'],
      brief: {
        id: 'AB-157', from: 'Sofia, payment operations',
        subject: 'A timeout is not a no',
        body: `<p>We are being connected to the network for instant payments. Before you begin, I would like to tell you about last year, at my former bank.</p>
<p>A payment went out, and for a minute there was no answer. The program said “error” and gave the money back to the customer. He tried again, and this time it worked. The next morning both payments had arrived. The first one had never failed. Only the <b>answer</b> had.</p>
<p>So please teach your program three words and not two: yes, no and <b>we don’t know yet</b>.</p>
<p>You will also get codes from the network, such as AC04 or AB05. My colleagues know them by heart. Please spare our customers.</p>`,
        acceptance: [
          'The money is reserved before we send. If it isn’t there, nothing is sent.',
          'If the payment has arrived, the money leaves the account. If it is refused, it is free again.',
          'If there is no answer, the money stays reserved and the payment stays open.',
          'We can ask again later. Asking sends nothing.',
          'A payment that is over stays over. The same news twice changes nothing, and opposite news is refused.',
          'No code of the network gets into the model.'
        ],
        constraints: ['Payments knows neither Accounts nor the network. It says what it needs.', 'Everything still lives in memory. Restarts are the subject of sprint 5.']
      },
      diagnose: {
        file: 'Bank.Accounts/AccountService.cs',
        note: 'Payments doesn’t exist yet. This is the closest thing we have.',
        intro: '<p>Look at <code>Transfer</code>. It works perfectly inside the house. Imagine that the receiver is at a bank in Berlin.</p>',
        smells: [
          { t: 'Both accounts are here', find: ['var (payer, receiver) = (Find(from), Find(to));'], html: '<p>The account in Berlin can’t be loaded. We know its number and nothing else. So “account” gets a third meaning: a name and a number.</p>' },
          { t: 'The answer comes at once', find: ['try { receiver.Deposit(money, Purpose.Transfer); }'], html: '<p>A method returns or it throws. A message to Berlin can also do something third: nothing.</p>' },
          { t: 'Every exception means no', find: ['catch { payer.Release(holdId); throw; }'], html: '<p>Correct in one process, and dangerous over a network. This one line is exactly the bug from Sofia’s former bank: no answer, so the money is given back.</p>' },
          { t: 'The transfer has no memory', find: ['var holdId = $"transfer-{Guid.NewGuid():N}";'], html: '<p>A new id each time, and nobody notes it down. If you want to ask later what became of it, you need a name for “it”.</p>' }
        ],
        questions: [
          ['Is “sent” an error state?', '<p>No, it is a normal state that usually lasts seconds and sometimes hours. If it is treated as an error, each error handler tries to “repair” it. It gets a name and a place in the model, and somebody who looks after it.</p>'],
          ['There are two timeouts. What is the difference?', '<p>If <b>our</b> call gets no answer, we know nothing. But the network can also tell us: “the other bank didn’t react in time, and we have <b>stopped</b> the payment.” This is the code AB05. It has the word timeout in its description, and it is a clear no. The first is silence, and the second is an answer. The European Payments Council <a href="https://europeanpaymentscouncil.eu/sites/default/files/kb/file/2024-11/EPC059-18%20v6.0%20Guidance%20on%20Reason%20Codes%20for%20SCT%20Inst%20R-transactions.pdf" target="_blank" rel="noopener">describes the codes</a>.</p>'],
          ['Why does the payment get its own context? It is so close to the account.', '<p>Look at the life of both. An account lives for years. A payment lives for seconds and ends. Other people look after it, it changes for other reasons (new rules of the network), and its most important word, “sent”, means nothing to an account.</p>']
        ]
      },
      design: {
        intro: '<p>The payment is an aggregate with a life of its own. The desk leads it through this life. Two ports say what it needs from others.</p>',
        figures: [
          { title: 'The life of a payment', w: 510, h: 285, svg: life, parts: {
            requested: ['Requested', 'The customer wants it. Nothing has left the house. We can still refuse it ourselves.'],
            sent: ['Sent', 'The point of no return. From here on, only the network can end it. We don’t know, and we say so.'],
            settled: ['Settled', 'It has arrived. If the money is to come back, somebody has to send it back: a new payment.'],
            refused: ['Refused', 'By us, because there isn’t enough money, or by the other side. With a reason that a customer understands.'],
            money: ['The money follows the payment', 'Three states of the payment and three states of the hold from sprint 2. They were made for each other.'] } },
          { title: 'Two ports, two translators', w: 510, h: 400, svg: parts, parts: {
            desk: ['PaymentDesk', 'No business rule about accounts, no code of the network. Only the order: reserve, send, listen.'],
            money: ['ICustomerMoney', 'Payments says in its own words what it needs. It doesn’t know that there is a class Account.'],
            net: ['IPaymentNetwork', 'Two methods. <code>Ask</code> exists because of the silence.'],
            adapter: ['MoneyAtAccounts', 'A few lines in the host. The id of the payment becomes the id of the hold.'],
            acl: ['InstantNetwork', 'The anti-corruption layer. A customer reads “the account is closed”, and Sofia finds the original code in the detail.'],
            scheme: ['The language of the others', 'Shortened from ISO 20022, the standard for messages between banks. Our extract is simplified for teaching.'] } }],
        decisions: [
          ['Three answers as types, not as an enum and not as an exception', '<p><code>Arrived</code>, <code>Refused</code> with a reason, <code>NotKnown</code>. With an exception for “not known”, it would look like a mistake, and somebody would catch it in the wrong place. As an answer, it asks to be handled.</p>'],
          ['What do we do with a status that we don’t know?', '<p>It counts as “not known”. Next year the network may send something new. If the default were “refused”, we would give money back for a payment that is still on its way. If in doubt, wait and ask. It is the only mistake that can be corrected.</p>'],
          ['Why MarkSent before Send, and not after it?', '<p>Imagine that the program stops between the two lines. If “sent” is noted first, the worst case is a payment that we ask about although it never left. In the other order, a payment is on its way and we don’t know about it. The first one is annoying, and the second one costs money.</p>'],
          ['Can the customer cancel?', '<p>As long as it is <code>Requested</code>. After that, no, even if the button would be popular. You can ask the other bank to send the money back. That is a request with an answer of its own, and it isn’t called “cancel”.</p>'],
          ['Is PaymentDesk a process manager?', '<p>A small one. It remembers in the payment how far it has come, and <code>AskAgain</code> pushes on what is open. If waiting periods, reminders and several participants were added, it would become a class of its own, as in the last sprint of NEXUS-1.</p>']
        ],
        hints: [
          '<p>Write <code>Payment</code> first and test it alone. It needs neither money nor a network.</p>',
          '<p>In C#, an <code>abstract record</code> with a private constructor and nested records gives you a closed list of answers.</p>',
          '<p>Write the translation of the codes as one <code>switch</code>. The last line (<code>_ =&gt;</code>) is the most important one.</p>'
        ]
      },
      refactor: {
        intro: '<p>This sprint adds something new. Hardly any old code changes.</p>',
        steps: [
          'Move <code>Iban</code> to the kernel: Payments needs it too, with exactly the same meaning.',
          'Create <code>Bank.Payments</code> with <code>Payment</code>, <code>Beneficiary</code> and <code>Refusal</code>.',
          'Write the two ports and the three answers.',
          'Write <code>PaymentDesk</code> with <code>Pay</code>, <code>Open</code> and <code>AskAgain</code>.',
          'Create <code>Bank.Network</code> with the translator.',
          'Connect everything in the host. The account gets one more rule: a hold has to be in its own currency.'
        ],
        mistakes: [
          '<code>catch (Exception) { Release(); }</code>. The most expensive line in this project.',
          'Sending again when there is no answer. In this sprint nothing guarantees that the network recognizes the second one. First ask.',
          'Storing the code AC04 in the model. Then the screen, the letters and the statistics all have to know what it means.',
          'Loading the receiver as an <code>Account</code> with a balance of zero. It isn’t zero. We don’t know it.'
        ],
        first: ['Bank.Payments/Payment.cs', 'Bank.Payments/PaymentDesk.cs', 'Bank.Payments/Ports.cs', 'Bank.Network/InstantNetwork.cs', 'Bank.Network/IInstantScheme.cs', 'Bank.Host/MoneyAtAccounts.cs']
      },
      tests: {
        intro: '<p>The network in the tests can do something that many test doubles can’t: it does the work and then <b>loses the answer</b>. Without this ability, all tests would be green, and Sofia’s bug would still be there.</p>',
        run: '<p>One test lists the types of the kernel by name. If somebody adds a fifth one, it turns red and asks: do you really mean it?</p>',
        challenge: '<p>Sofia wants a list of payments that have been open for more than ten minutes. What is missing in the model? Who should tell the time? Write the test first.</p>'
      },
      reflect: {
        questions: [
          ['How many meanings does “account” have now?', '<p>Three. For Accounts it is a promise to a customer. For Ledger it is a line in the books. For Payments it is a name and a number somewhere. Each context has a small, clear class, and nobody has a big one with 40 fields of which 30 are empty.</p>'],
          ['Which class would you show a new colleague first?', '<p><code>Payment</code>. It fits on one page, and it contains the most important sentence of the whole subject: <code>Sent</code> is a state and not an error.</p>'],
          ['What happens if the program is restarted while payments are open?', '<p>They are lost, because they live in memory, and the money stays reserved forever. The names are right now. In the next sprint they also have to survive.</p>']
        ],
        review: [
          { code: 'enum PaymentStatus { Ok, Failed }', comment: '<p>Where do you put a payment without an answer? Whatever you choose, it is a lie. If a state is missing in the enum, the uncertainty doesn’t disappear. It only becomes invisible.</p>' },
          { code: 'if (report.Rsn == "AC04") accounts.Close(payment.To.Iban);', comment: '<p>Three contexts in one line. The code has escaped from the translator, and “account” was confused: the closed one is at the other bank, not here.</p>' }
        ],
        rubric: [
          'Both test projects are green, and the old tests are unchanged.',
          'I can explain the difference between our timeout and the code AB05.',
          'If I search for “AC04”, I find it only in <code>Bank.Network</code> and in the tests.',
          'I can say for each state of a payment where the money is.'
        ],
        next: '<p>The model knows now what it doesn’t know. But the program forgets everything when it stops. <a href="#/labs/bank-5">Sprint 5</a> pulls the plug, again and again.</p>'
      }
    }
  });
})();
