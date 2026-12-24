/* The C# project: Alcyone Bank, sprint 6: one program or services? */
(function () {
  const { cls, line, note, G } = DDD.uk;

  const fig =
    G('desk', cls('desk', 10, 20, 150, 'PaymentDesk', null, ['doesn’t notice'], { stereo: 'Payments', c: 'c-amber' })) + line(160, 50, 200, 50) +
    G('port', cls('port', 200, 20, 150, 'ICustomerMoney', null, null, { stereo: 'port', c: 'c-amber' })) +
    line(235, 130, 235, 62, { end: 'tri', dash: true }) + line(320, 230, 320, 62, { end: 'tri', dash: true }) +
    G('direct', cls('direct', 120, 130, 160, 'MoneyAtAccounts', null, null, { stereo: 'one program', c: 'c-green' })) + line(280, 150, 380, 60) +
    G('service', cls('service', 380, 20, 120, 'Accounts', null, null, { stereo: 'context', c: 'c-green' })) +
    G('remote', cls('remote', 200, 230, 180, 'MoneyOverTheWire', null, ['ReserveMoneyV1 as text'], { stereo: 'two programs', c: 'c-blue' })) +
    G('wire', note('wire', 20, 330, 330, 'The wire: requests get lost, answers get\nlost, and some arrive twice.')) + line(290, 296, 290, 330, { dash: true }) +
    line(350, 350, 440, 296, { dash: true }) + G('door', cls('door', 395, 230, 105, 'Door', null, ['AccountsDoor'], { stereo: 'Accounts', c: 'c-blue' })) + line(445, 230, 445, 62);

  DDD.registerPattern({
    section: 'labs', category: 'Project', id: 'bank-6', kind: 'sprint', name: 'Bank 6: One program or five services?',
    tagline: 'Build everything that a separation needs, feel what it costs, and then decide in one page.',
    sprint: {
      proj: 'bank', n: 6, prefix: 'Bank', folder: 'labs/02-bank/sprint-6-one-or-many',
      difficulty: 8, hours: '4–5 hours', practices: ['modular-monolith', 'context-to-service', 'stay-or-split', 'contract-versions'],
      brief: {
        id: 'AB-200', from: 'Nikos, head of technology',
        subject: 'Five services by summer',
        body: `<p>I’m back from the conference, and I’m convinced: we need microservices. Accounts, Ledger, Payments, Network, and one for the app. Five services, by summer. All modern banks do it that way.</p>
<p>We are seven developers. We deliver once a week, and nobody has complained about that. The program needs four percent of the server. But if we grow, we don’t want to be stuck.</p>
<p>There is one more thing that Sofia mentioned: the network demands that the certificates for the connection are kept on a machine that nothing else runs on.</p>
<p>I don’t want a “yes, boss”. Show me what it would mean, and then tell me what you advise. One page.</p>`,
        acceptance: [
          'Payments can work with Accounts in the same program or across a wire. The rules and the results are the same.',
          'The contract between them consists of simple values only.',
          'If Accounts is down, a payment waits. It is neither lost nor refused.',
          'On 200 simulated bad days, with lost and doubled messages, no cent is lost and nothing is paid twice.',
          'Without a wire everything runs in one program, as before.',
          'A test compares all projects with the context map.',
          'DECISION.md says for each context: stay or go, why, and when we will look again.'
        ],
        constraints: ['The class Account isn’t touched.', 'No web server. The wire is simulated in memory: it carries only text and is unreliable. That is enough to learn the most important things.']
      },
      diagnose: {
        file: 'Bank.Payments/PaymentDesk.cs',
        intro: '<p>The desk is good. Read it again with one new thought: Accounts is in another program.</p>',
        smells: [
          { t: 'A question with two answers', find: ['if (money.Reserve(payment) is { } problem)'], html: '<p>Reserved, or refused with a reason. Over a wire there is a third answer again: silence. In sprint 4 this was the problem of the network. If you split, it becomes your own, in the middle of the bank.</p>' },
          { t: 'Calls that can’t fail, until now', find: ['money.Settle(payment);', 'money.Release(payment);'], html: '<p>In one program, they return or something is seriously broken. In two programs, they fail on an ordinary Tuesday.</p>' },
          { t: 'Good preparation', find: ['// First the money, then our note.'], html: '<p>Not a smell but a gift. Because every step can be repeated since sprint 5, the split is possible at all. Without that work, this would be the beginning of a very long summer.</p>' }
        ],
        questions: [
          ['What is Nikos’s pain?', '<p>Read the ticket again and look for a sentence like “Today we can’t …”. There is exactly one, and it doesn’t come from him: the certificates need a machine of their own. Everything else is a worry about the future or a comparison with others.</p>'],
          ['“All modern banks do it that way.” Do they?', '<p>They have done different things. Monzo reported <a href="https://www.infoq.com/news/2020/08/banking-microservices" target="_blank" rel="noopener">over 1,600 microservices</a> in 2020. An engineer of Starling Bank <a href="https://www.infoq.com/presentations/starling-bank" target="_blank" rel="noopener">said that he wouldn’t really call theirs microservices</a>, because they are too big: each one does a whole job and has its own database. Both are real banks with many customers. So being a bank doesn’t decide it.</p>'],
          ['Which two things must never be separated?', '<p>An account and its holds. The rule “spend only what is available” needs both at the same moment. A “hold service” would look tidy in a diagram, and it would bring back the bug with the two card payments, this time for good.</p>']
        ]
      },
      design: {
        intro: '<p>The port <code>ICustomerMoney</code> gets a second adapter. <code>PaymentDesk</code> doesn’t know which one it is talking to. But it learns one new sentence: “Accounts doesn’t answer.”</p>',
        figures: [{ title: 'One port, two ways', w: 510, h: 385, svg: fig, parts: {
          desk: ['PaymentDesk', 'One new line: if the money can’t be reached, the payment stays where it is.'],
          port: ['ICustomerMoney', 'From sprint 4. It was made because of the language, and now it is useful for the operation, too.'],
          direct: ['One program', 'A method call. It takes far less than a microsecond, and the compiler checks it.'],
          remote: ['Two programs', 'Turns the question into text and the answer back into an object. A timeout becomes <code>MoneyNotReachable</code>.'],
          wire: ['The wire', 'In the tests it loses about 40 of 100 messages. Real networks are better, but they lose them at worse moments.'],
          door: ['AccountsDoor', 'Takes text and calls the service. A refusal is an ordinary answer and not an exception.'],
          service: ['Accounts', 'Unchanged. It notices nothing.'] } }],
        decisions: [
          ['What did the wire cost?', `<p>Compare, after you have finished:</p>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>One program</th><th>Across a wire</th></tr></thead><tbody>
<tr><th>Additional projects</th><td data-label="One program">none</td><td data-label="Across a wire">three: contract, door, remote adapter</td></tr>
<tr><th>Answers to “reserve”</th><td data-label="One program">yes, no</td><td data-label="Across a wire">yes, no, silence</td></tr>
<tr><th>What the customer sees when Accounts is down</th><td data-label="One program">doesn’t happen, both are down together</td><td data-label="Across a wire">“Your payment is waiting”</td></tr>
<tr><th>Rename a field</th><td data-label="One program">the compiler finds all places</td><td data-label="Across a wire">a new version of the contract</td></tr>
<tr><th>Deliver Accounts alone</th><td data-label="One program">no</td><td data-label="Across a wire">yes</td></tr>
</tbody></table></div>
<p>Only the last line is a gain. Whether it is worth the others depends on whether you <b>need</b> it. And this still leaves out what the simulation can’t show: monitoring, access rights, two deliveries, a log across two machines, and somebody who is on call.</p>`],
          ['So what do we advise?', `<p>Our answer, context by context. Yours may be different if your reasons are good.</p>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Context</th><th>Decision</th><th>Reason</th></tr></thead><tbody>
<tr><td data-label="Context">Accounts</td><td data-label="Decision">stay</td><td data-label="Reason">almost every payment needs it. Alone, it would be a second place that has to be up</td></tr>
<tr><td data-label="Context">Payments</td><td data-label="Decision">stay</td><td data-label="Reason">the same team, the same rhythm, changes often</td></tr>
<tr><td data-label="Context">Ledger</td><td data-label="Decision">stay, ready to go</td><td data-label="Reason">it already reads on its own and may lag behind. The first candidate if the evaluations get heavy</td></tr>
<tr><td data-label="Context">Network</td><td data-label="Decision">take it out</td><td data-label="Reason">a requirement that we can’t weigh: the certificates need a machine of their own</td></tr>
</tbody></table></div>
<p>So the answer to “five services” is neither yes nor no. It is: <b>one program and one small gateway</b>, with a reason in one sentence.</p>`],
          ['Why is the gateway the easiest part to take out?', '<p>It has no data of its own and no rules, only a translation. And Payments already treats it as something that may not answer. The third answer, <code>NotKnown</code>, has been there since sprint 4. Taking it out adds no new kind of failure to the model.</p>'],
          ['Wouldn’t it be better to split now, while we are small?', '<p>The borders have moved in each sprint so far. In one program that was a refactoring with the compiler at your side. Between services, it would have been a migration of data each time. You split what has become quiet and not what is still moving.</p>']
        ],
        hints: [
          '<p>Write the contract first: three requests and one answer. No <code>Money</code>, no <code>Iban</code>, only <code>string</code>, <code>decimal</code> and <code>bool</code>.</p>',
          '<p>The new exception <code>MoneyNotReachable</code> belongs to Payments and not to the wire. The desk shouldn’t know why the money can’t be reached.</p>',
          '<p>The desk needs only one new line. If you are writing more, look at <code>Continue</code> again: which step is repeated next time?</p>'
        ]
      },
      refactor: {
        intro: '<p>Little code this time. The second half of the sprint is writing and thinking.</p>',
        steps: [
          'Create <code>Bank.Contracts</code> with the requests and the answer.',
          'Create <code>Bank.Accounts.Door</code>: from text to a call.',
          'Create <code>Bank.Payments.Remote</code>: from a call to text.',
          'Teach <code>PaymentDesk</code> that the money may be unreachable.',
          'Add the optional wire to <code>BankApp</code>.',
          'Open <code>DECISION.md</code> in the starter folder and fill it in. Only then look at ours.'
        ],
        mistakes: [
          'Sending <code>Money</code> or <code>Payment</code> over the wire. Then both programs have to be delivered together, and you have built a distributed monolith.',
          'Turning a timeout into “refused”. Here the money may be reserved already, and the customer reads that it didn’t work.',
          'Answering a refusal with an exception or an HTTP 500. “Not enough money” is one of the most ordinary answers of a bank. Whoever sees a 500 tries again.',
          'Keeping the wire switched on in production because it is finished now. You can keep an adapter without using it. Or delete it: git remembers it.'
        ],
        first: ['Bank.Contracts/MoneyRequests.cs', 'Bank.Accounts.Door/AccountsDoor.cs', 'Bank.Payments.Remote/MoneyOverTheWire.cs', 'Bank.Payments/PaymentDesk.cs', 'Bank.Host/BankApp.cs']
      },
      tests: {
        intro: '<p><code>The_rules_are_the_same_in_one_program_and_in_two</code> runs the same story twice, once with and once without a wire. <code>On_a_very_bad_day_no_cent_is_lost</code> simulates 200 days with bad luck. Each day has a number, so a day that fails can be repeated exactly.</p>',
        run: '<p>The old tests stay as they are. They run without a wire, and that is a statement, too: one program is the normal case.</p>',
        challenge: '<p>Put the wire between Payments and <b>Network</b> instead, since that is the part we want to take out. How much do you have to change in the model? Compare it with your work in this sprint. The difference is a measure of how ready a part is.</p>'
      },
      reflect: {
        questions: [
          ['We have built a wire and then advised against using it. Was the work wasted?', '<p>No. You know the price now because you have paid it once, on a small scale. And the bank has got something that is worth more than services: the proof that it <b>could</b> separate. “If we grow, we don’t want to be stuck” is answered with that.</p>'],
          ['Which reasons in this sprint came from DDD, and which didn’t?', '<p>DDD gave us the candidates and the forbidden cut: contexts can be separated, and aggregates can’t. It said nothing about whether to do it. The decision came from the team, the load and a rule about certificates. Meaning and operation are two different questions.</p>'],
          ['What would change your advice?', '<p>Write it down as something that can be observed. For example: a second team takes over Payments. Deliveries have to wait for each other more than twice in a month. The evaluations of the ledger slow down payments. “If it gets big” can’t be observed.</p>'],
          ['Would this bank be allowed to open?', '<p>No, by far. Missing are, among other things, checks against money laundering, strong customer authentication, access rights, encryption, backups, audits and a license. The project shows how a model carries the rules of a domain. It is no template for a real bank.</p>']
        ],
        review: [
          { code: 'services: accounts, holds, balances, transfers, ibans', comment: '<p>One service for each noun. A single payment would need all five, and the rule about available money would live in the network between them. Cut along rules and not along words.</p>' },
          { code: '## Decision\nWe use microservices because they scale.', comment: '<p>What do you want to scale? The program needs four percent of one server. A decision without a pain and without a number can’t be checked later.</p>' }
        ],
        rubric: [
          'Both test projects are green, and no old test has changed.',
          'I can say in one sentence what we gain and what we pay if Accounts becomes a service.',
          'My <code>DECISION.md</code> has a reason for each context, and something observable that would change my mind.',
          'I can explain to Nikos, without technical words, why “not now” isn’t “never”.',
          'I can name the cut that must never be made, and the rule that forbids it.'
        ],
        next: '<p>That was the last sprint. Look back at the one class of about 50 lines from which it all began, and at the words that were missing in it: available, hold, entry, in transit, sent. They were the real work. You can find the finest differences in <a href="#/distinctions">Fine distinctions</a>, under “The words of a bank”.</p>'
      }
    }
  });
})();
