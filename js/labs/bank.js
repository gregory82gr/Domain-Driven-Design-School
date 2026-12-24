/* The C# project: Alcyone Bank. The project page and sprints 1 and 2: money, and an account that guards itself. */
(function () {
  const { cls, line, note, G } = DDD.uk;
  const base = { section: 'labs', category: 'Project' };
  const S = (n, slug, extra) => Object.assign({ proj: 'bank', n, prefix: 'Bank', folder: `labs/02-bank/sprint-${n}-${slug}` }, extra);

  /* ================= Project page ================= */
  const map =
    G('host', cls('host', 130, 20, 250, 'Bank.Host', null, ['connects, decides nothing'], { c: 'c-neutral' })) +
    line(180, 72, 90, 120) + line(255, 72, 255, 120) + line(330, 72, 420, 120) +
    G('accounts', cls('accounts', 10, 120, 155, 'Accounts', ['Account, Hold'], ['Can this money', 'be spent?'], { stereo: 'context', c: 'c-green' })) +
    G('ledger', cls('ledger', 178, 120, 155, 'Ledger', ['Book, JournalEntry'], ['Where did it come', 'from and go to?'], { stereo: 'context', c: 'c-violet' })) +
    G('payments', cls('payments', 346, 120, 155, 'Payments', ['Payment'], ['What became of', 'our promise?'], { stereo: 'context', c: 'c-amber' })) +
    line(88, 224, 200, 270) + line(255, 224, 255, 270) + line(400, 224, 310, 270) +
    G('kernel', cls('kernel', 130, 270, 250, 'Bank.Kernel', ['Money, Currency, Iban'], null, { stereo: 'shared kernel', c: 'c-blue' })) +
    line(455, 224, 455, 270) + G('network', cls('network', 400, 270, 101, 'Network', null, null, { stereo: 'translator', c: 'c-rose' })) +
    G('note', note('note', 20, 355, 470, 'Three contexts use the word “account”,\nand each of them means something else.'));

  DDD.registerPattern(Object.assign({}, base, {
    id: 'lab-bank', kind: 'labproject', name: 'Alcyone Bank: the project',
    tagline: 'Six sprints in a small bank: money that adds up, promises that are kept, and a decision about services that you can defend.',
    project: {
      story: `<p>Alcyone Bank is a young bank with an app, a few thousand customers and one developer team. Its first version was written in a hurry: one class that adds and subtracts decimals.</p>
<p>It works. But when three friends split a bill, a cent disappears. A blocked account can still pay. The accountants can’t prove where any balance comes from. And once, when the network was silent for a minute, a customer paid the same rent twice.</p>
<p>In NEXUS-1 the difficult thing was <b>meaning</b>. Here a second thing joins in: <b>money must not appear or disappear</b>, not even if the power fails at the worst moment.</p>
<p>The bank and all its data are invented. It is a teaching system. It shows how to model, and not how to fulfill the rules that a real bank has to follow.</p>`,
      cast: [
        ['Markos, accounting', 'Believes only what balances. Uses the words debit and credit differently from everybody else.'],
        ['Eleni, customer service', 'Hears from customers what “available” should mean.'],
        ['Sofia, payment operations', 'Watches the payments to other banks, also at night. Knows what silence on the line means.'],
        ['Nikos, head of technology', 'Comes back from a conference and wants services.'],
        ['You', 'Know the building blocks from the lessons. Now you need them all at once.']
      ],
      start: `<p>One project with one class, <code>AccountService</code>, and eleven tests. Seven of the tests have names that begin with <code>Known_bug</code>. The code is already easy to test, so this project begins directly with the model.</p>
<p>It is a second project. If you have done the first three sprints of <a href="#/labs/lab-nexus">NEXUS-1</a>, you know the way of working. It is shorter, and it goes deeper into things that only hurt when money is involved.</p>`,
      figure: { title: 'Where the six sprints lead', w: 510, h: 410, svg: map, parts: {
        host: ['Bank.Host', 'Puts the parts together, and translates between two contexts where that is needed.'],
        accounts: ['Accounts', 'Sprints 1 and 2. An account here is a promise to a customer: this much you can spend.'],
        ledger: ['Ledger', 'Sprint 3. An account here is a line in the books of the bank, such as “Fees”. It belongs to no customer.'],
        payments: ['Payments', 'Sprint 4. An account here is only a name and a number at another bank. We know nothing about its balance.'],
        network: ['Network', 'Sprint 4. An anti-corruption layer. It is the only project that knows the codes of the payment network.'],
        kernel: ['Bank.Kernel', 'Small on purpose. Money means the same for everybody, and an account doesn’t.'],
        note: ['One word, three meanings', 'This is the reason for three contexts. The size of the code is not the reason.'] } },
      howto: `<ol>
<li>Read the ticket. Say it again in your own words.</li>
<li>Look at the design before you open an editor. In this project, the order of the steps matters as much as the classes.</li>
<li><code>dotnet test Bank.Tests</code> stays green after every step.</li>
<li><code>dotnet test Bank.Spec</code> tells you what is missing.</li>
<li>Then tick the boxes in <b>Reflect</b>, honestly.</li>
</ol>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Sprint</th><th>Lessons that help</th></tr></thead><tbody>
<tr><td data-label="Sprint">1 and 2</td><td data-label="Lessons that help">up to <a href="#/tactical/aggregate-size">Aggregate boundaries</a></td></tr>
<tr><td data-label="Sprint">3</td><td data-label="Lessons that help"><a href="#/tactical/domain-events">Domain events</a> and <a href="#/strategic/schema-or-context">Schema or bounded context?</a></td></tr>
<tr><td data-label="Sprint">4</td><td data-label="Lessons that help"><a href="#/strategic/anti-corruption-layer">Anti-corruption layer</a></td></tr>
<tr><td data-label="Sprint">5</td><td data-label="Lessons that help"><a href="#/technical/concurrency">Optimistic concurrency</a>, <a href="#/technical/outbox">Outbox</a> and <a href="#/technical/inbox">Inbox</a></td></tr>
<tr><td data-label="Sprint">6</td><td data-label="Lessons that help"><a href="#/technical/stay-or-split">Monolith or microservices?</a></td></tr>
</tbody></table></div>`,
      shock: `<ul>
<li>In sprint 2 you find out that “How much money do I have?” has two correct answers.</li>
<li>In sprint 3 a deposit is a <b>credit</b>, and it makes the bank owe more.</li>
<li>In sprint 4 the network says nothing, and you have to do exactly that, too: nothing.</li>
<li>In sprint 5 a test switches off the power at every possible moment, one after the other.</li>
<li>In sprint 6 you build everything that a separate service needs, and then you have to say whether you want one.</li>
</ul>`
    }
  }));

  /* ================= Sprint 1 ================= */
  const s1 =
    G('service', cls('service', 20, 20, 210, 'AccountService', null, ['+Deposit(iban, 100m)', '+Transfer(from, to, 40m)', '+SplitBill(100m, 3)'], { c: 'c-blue' })) +
    line(230, 60, 290, 60) + G('money', cls('money', 290, 20, 200, 'Money', ['+Amount', '+Currency'], ['+  -  <  >', '+Percent(1.5m)', '+Split(3)'], { stereo: 'value object', c: 'c-green' })) +
    line(390, 172, 390, 215) + G('currency', cls('currency', 290, 215, 200, 'Currency', ['+Code: EUR', '+Decimals: 2'], ['_Parse("EUR")'], { stereo: 'value object', c: 'c-violet' })) +
    line(125, 112, 125, 160) + G('iban', cls('iban', 20, 160, 210, 'Iban', ['+Value'], ['_Parse(text)'], { stereo: 'value object', c: 'c-green' })) +
    G('note', note('note', 20, 275, 240, 'A decimal comes in and becomes\nMoney in the first line.'));

  DDD.registerPattern(Object.assign({}, base, {
    id: 'bank-1', kind: 'sprint', name: 'Bank 1: Money that adds up',
    tagline: 'A decimal can be added to anything. Money can’t, and that is its most useful property.',
    sprint: S(1, 'money', {
      difficulty: 4, hours: '2–3 hours', practices: ['value-objects', 'ubiquitous-language'],
      brief: {
        id: 'AB-101', from: 'Markos, accounting',
        subject: 'One cent',
        body: `<p>Three friends share a bill of 100 euros in the app. Each one pays 33.33. Together that is 99.99. Where is the cent? You will say that it is only a cent. We had 41,000 shared bills last month.</p>
<p>I also found a balance of 99.98515 euros. I have been an accountant for twenty years, and nobody has ever paid me 0.00015 euros.</p>
<p>And yesterday somebody sent 100 euros to an account in dollars. 100 dollars arrived.</p>`,
        acceptance: [
          'Money is an amount together with its currency. An amount that nobody can pay, such as 0.005 euros, is refused.',
          'Different currencies are never added, subtracted or compared.',
          'A split loses nothing. The parts differ by one smallest coin at most.',
          'Percentages are rounded to a payable amount, and half a cent is rounded up.',
          'An account number with a typing mistake is refused.',
          'A refused transfer leaves both accounts as they were.'
        ],
        constraints: ['The methods of AccountService keep their shape: strings and decimals come in, decimals go out.', 'No exchange of currencies. That is another subject with other experts.', 'Rules about accounts have to wait for sprint 2. Money may still be withdrawn that isn’t there.']
      },
      diagnose: {
        file: 'Bank.Accounts/AccountService.cs',
        intro: '<p>Look at every decimal and ask: “A decimal of <b>what</b>?”</p>',
        smells: [
          { t: 'The amount and the currency live apart', find: ['public string Currency = "EUR";', 'public decimal Balance;'], html: '<p>Two fields that only make sense together. Each method uses one and forgets the other.</p>' },
          { t: 'Euros become dollars', find: ['Accounts[from].Balance -= amount;', 'Accounts[to].Balance += amount;'], html: '<p>For the compiler, 100 is 100. The most expensive bug of the class is a perfectly correct addition.</p>' },
          { t: 'Rounding without a decision', find: ['Math.Round(total / people, 2)'], html: '<p>Two problems in one line. Each part is rounded without looking at the others, and the 2 is only right for currencies with two decimals.</p>' },
          { t: 'No rounding at all', find: ['ofAmount * percent / 100'], html: '<p>The result is mathematically exact and can’t be paid. Somebody has to decide how to round, and this line doesn’t even know that there is something to decide.</p>' },
          { t: 'An account number that can be any text', find: ['public void Open(string iban'], html: '<p>An IBAN has two check digits, invented for exactly one purpose: to notice typing mistakes. Nobody looks at them.</p>' }
        ],
        questions: [
          ['The code uses decimal and not double. Isn’t that enough?', '<p>It is necessary, but not enough. With <code>double</code>, 0.1 + 0.2 isn’t exactly 0.3, because the computer counts in twos. <code>decimal</code> counts in tens and solves that. But it doesn’t know what it counts. All the bugs in this class happen with <code>decimal</code>.</p>'],
          ['Who decides whether half a cent is rounded up or down?', '<p>Not you. It is a rule of the business, and sometimes of the law. There are several common ways. .NET chooses one for you if you don’t say anything: <code>Math.Round(2.5m)</code> is 2, because it rounds half to the even neighbor. Ask Markos, and write the answer into the code.</p>'],
          ['Is an IBAN with correct check digits an account?', '<p>No. It is <b>written correctly</b>. Whether the account exists is something that only the other bank knows, and we will hear its answer in sprint 4. Well formed and existing are two different things.</p>']
        ]
      },
      design: {
        intro: '<p>Three value objects. They look small, but after this sprint a whole class of mistakes doesn’t compile or stops at once.</p>',
        figures: [{ title: 'No amount without a currency', w: 510, h: 360, svg: s1, parts: {
          service: ['AccountService', 'It keeps its methods. In the first line of each method, a decimal becomes money in the currency of the account.'],
          money: ['Money', 'It knows what it can’t do: it refuses to add euros and dollars, and it refuses to be 0.005 euros.'],
          currency: ['Currency', 'It knows its smallest coin. For the yen it has no decimals at all.'],
          iban: ['Iban', 'Written correctly, or it doesn’t exist. It doesn’t say whether there is an account.'],
          note: ['The border', 'After the first line, nobody has to think about currencies again.'] } }],
        decisions: [
          ['Why may money be negative?', '<p>Because a balance can be. Whether a <b>deposit</b> may be negative is another question, and it isn’t the business of money. If <code>Money</code> refused it, you would need a second type for balances. The rule belongs to the account, in sprint 2.</p>'],
          ['Round automatically, or refuse?', '<p>The constructor refuses. Rounding happens in only one method, <code>Percent</code>, and you can see it there. If the constructor rounded in silence, cents would disappear at places where nobody looks.</p>'],
          ['Who gets the additional cent?', '<p>Someone has to pay it. We give it to the first ones. What matters is that it is a <b>decision</b>: always the same, and visible in a test.</p>'],
          ['Count in cents, as a whole number?', '<p>A good alternative that many payment systems use. Then 0.005 can’t even be written. But each number has to be translated for people, and yen and euros need different factors. We take <code>decimal</code> with a check. What matters is that only <code>Money</code> knows about it.</p>'],
          ['A class or a struct?', '<p>The default value of a struct would be an amount without a currency. So it is a class, as with <code>SignalTag</code> in NEXUS-1.</p>']
        ],
        hints: [
          '<p>Begin with <code>Currency</code>: a private constructor, four fixed currencies and <code>Parse</code>.</p>',
          '<p>Is an amount payable? <code>decimal.Round(amount, currency.Decimals) == amount</code>.</p>',
          '<p>For the split, count in smallest coins: 100 euros are 10,000 cents. Divided by 3 that is 3,333 with a remainder of 1. The first one gets one more.</p>',
          '<p>For the IBAN: move the first four characters to the end, replace A with 10 up to Z with 35, and divide by 97. The remainder must be 1. The number has up to 60 digits and more, so calculate the remainder digit by digit.</p>'
        ]
      },
      refactor: {
        intro: '<p>First the types with their tests, then the service.</p>',
        steps: [
          'Write <code>Currency</code> and <code>Money</code> with plus, minus and comparison.',
          'Add <code>Percent</code> and <code>Split</code>.',
          'Write <code>Iban</code>.',
          'Use them in <code>AccountRow</code> and <code>AccountService</code>.',
          'In <code>Transfer</code>, calculate both new balances first. Only then assign them.',
          'Four <code>Known_bug</code> tests turn red. Rewrite each one so that it says what is right.'
        ],
        mistakes: [
          'An implicit conversion from <code>decimal</code> to <code>Money</code>. It has to guess a currency, and the old bug is back.',
          'Splitting with <code>Math.Round</code> and correcting the difference at the last person. With 11 people, the last one can pay several cents more or less than the others.',
          'Subtracting from the payer first and then failing at the receiver because of the currency. The money is gone. One test looks for exactly that.',
          'Comparing amounts of different currencies with <code>false</code> instead of an exception. “100 yen isn’t more than 1 euro” sounds like an answer and isn’t one.'
        ],
        first: ['Money.cs', 'Currency.cs', 'Iban.cs', 'AccountService.cs'].map(f => 'Bank.Accounts/' + f)
      },
      tests: {
        intro: '<p>One test splits 1,000 random amounts and checks what must <b>always</b> be true: the parts add up. It doesn’t need to know a single result in advance. This is called a property-based test.</p>',
        run: '<p>Four of the seven known bugs disappear in this sprint. The other three are about accounts. They stay green, and they stay wrong until the next sprint.</p>',
        challenge: '<p>Split an amount by weights: a bill of 100 euros, where Anna pays twice as much as the others. Write the property first: what must be true for all weights? Then the method.</p>'
      },
      reflect: {
        questions: [
          ['What does the type Money know that the class before it didn’t?', '<p>That there is something it doesn’t know: the exchange rate. The old class had an answer for “100 euros plus 100 dollars”. It was 200, and it was wrong. Refusing is a kind of knowledge, too.</p>'],
          ['Is every decimal in a bank money?', '<p>No. A percentage, an interest rate and an exchange rate are decimals as well, and they aren’t money. An interest rate may have six decimals. If rates cause mistakes one day, they deserve a type of their own.</p>']
        ],
        review: [
          { code: 'public static Money operator *(Money m, decimal f) => new(Math.Round(m.Amount * f, 2), m.Currency);', comment: '<p>It looks practical. But now <code>money / 3 * 3</code> loses a cent again, and the reader doesn’t see that there was rounding. Give the operation a name from the business, such as <code>Percent</code> or <code>Split</code>.</p>' },
          { code: 'if (from.Currency != to.Currency) amount = amount * 1.08m;', comment: '<p>A rate in the code, valid for one afternoon. Exchanging money has a price, a time and a legal text. Until somebody models that, refusing is the honest answer.</p>' }
        ],
        rubric: [
          'Both test projects are green, and I rewrote exactly four old tests.',
          'After the first line of each method there is no decimal that means money.',
          'I can say who decided how to round, and where it is written.',
          'I can explain why a typing mistake in an IBAN is noticed and a closed account isn’t.'
        ],
        next: '<p>The cents are right now. But the bank still pays out money that isn’t there. <a href="#/labs/bank-2">Sprint 2</a> gives the account a will of its own.</p>'
      }
    })
  }));

  /* ================= Sprint 2 ================= */
  const s2 =
    G('service', cls('service', 20, 20, 190, 'AccountService', null, ['finds and asks', '+Transfer(from, to)'], { stereo: 'application', c: 'c-blue' })) + line(210, 60, 270, 60) +
    G('account', cls('account', 270, 20, 220, 'Account', ['+Balance +Overdraft', '+Reserved +Available', '+Status'], ['+Deposit() +Withdraw()', '+Reserve() +Settle()', '+Release() +Charge()', '+Block() +Close()'], { stereo: 'aggregate root', c: 'c-green' })) +
    line(380, 204, 380, 250, { start: 'fdia' }) + G('hold', cls('hold', 270, 250, 220, 'Hold', ['+Id', '+Amount'], null, { stereo: 'entity', c: 'c-violet' })) +
    G('sum', note('sum', 20, 130, 230, 'Balance      100\n+ Overdraft   50\n- Reserved    30\n= Available  120')) +
    G('note', note('note', 20, 245, 230, 'A hold moves no money.\nIt is a promise about it.'));

  DDD.registerPattern(Object.assign({}, base, {
    id: 'bank-2', kind: 'sprint', name: 'Bank 2: Balance or available?',
    tagline: 'The aggregate Account answers one question for sure: can this money be spent?',
    sprint: S(2, 'account', {
      difficulty: 6, hours: '3–4 hours', practices: ['root-cause-case', 'aggregate-size', 'entities'],
      brief: {
        id: 'AB-118', from: 'Eleni, customer service',
        subject: 'He booked a hotel and then couldn’t pay for dinner',
        body: `<p>A customer had 100 euros. The hotel reserved 80 on his card. The app still said “100 euros”, so he paid 60 for a dinner. Two days later the hotel took its 80, and we wrote him a letter because he had spent too much. He was very angry, and he was right.</p>
<p>Our words are part of the problem. We say “your balance”, and the customer understands “what I can spend”. That isn’t the same.</p>
<p>And please look at blocked accounts. A thief emptied one <b>after</b> we had blocked it. The app checks it, I am told. The thief didn’t use the app.</p>`,
        acceptance: [
          'Reserved money stays in the balance and is no longer available.',
          'The customer can spend what is available: the balance plus the overdraft minus what is reserved.',
          'A hold is either settled, and the money leaves, or released, and nothing has happened.',
          'A blocked account receives money and spends none. Promises from before the block are kept.',
          'The bank’s fee is taken even if the balance falls below the limit.',
          'An account closes only when it is empty and nothing is reserved.',
          'If the receiver refuses a transfer, the payer has lost nothing.'
        ],
        constraints: ['The callers of AccountService notice only one thing: requests that break a rule are now refused.', 'The account knows no database, no clock and no other account.']
      },
      diagnose: {
        file: 'Bank.Accounts/AccountService.cs',
        intro: '<p>The values are right now. Look for the rules. Where does the program say no?</p>',
        smells: [
          { t: 'The rule is a comment', find: ['// The app checks that there is enough money'], html: '<p>The most important rule of a bank is written in green. The app knows it. The thief used another way in.</p>' },
          { t: 'A status that nobody reads', find: ['public string Status = "Active";', '.Status = "Blocked"', '.Status = "Closed"'], html: '<p>Three methods write or initialize it, and not one line asks for it. Blocking an account has no effect at all.</p>' },
          { t: 'Everybody can set the balance', find: ['public Money Balance', 'public Dictionary<Iban, AccountRow> Accounts'], html: '<p>As long as this is public, each rule is only a recommendation.</p>' },
          { t: 'A word is missing', find: ['public decimal BalanceOf(string iban)'], html: '<p>There is a balance, and no word for “what can be spent”. The missing word is the bug that Eleni describes. The code can’t confuse the two, because it knows only one.</p>' }
        ],
        questions: [
          ['Why must balance, overdraft and holds be inside the same border?', '<p>Because one rule needs all three at the same moment: what is spent must be available. If the holds were an aggregate of their own, two requests could pass the check at the same time, one here and one there. This rule draws the border, and not the picture of the tables.</p>'],
          ['And the list of all past movements? Does it belong inside, too?', '<p>No rule needs it. If it were inside, an account would get heavier every year, and each payment would load all of it. It belongs to somebody else, whom you will meet in sprint 3.</p>'],
          ['Are “blocked” and “closed” two stages of the same thing?', '<p>No. Blocked is a protection: it can be lifted, and money may still arrive. Closed is an end. If you confuse them, salaries are sent back because somebody lost their card.</p>']
        ]
      },
      design: {
        intro: '<p>One aggregate root, one entity inside it, and one word that is new in the code: <b>available</b>.</p>',
        figures: [{ title: 'What can be spent', w: 510, h: 340, svg: s2, parts: {
          service: ['AccountService', 'Most of its methods have one line. It finds the account and asks.'],
          account: ['Account', 'Each method that spends money begins with <code>MustBeAbleToSpend</code>. The rule is written once.'],
          hold: ['Hold', 'An entity: it has an id, because the hotel will come back and refer to exactly this one. Two holds of 80 euros are two promises.'],
          sum: ['Available', 'Calculated, not stored. A stored value would be a fourth number that can contradict the other three.'],
          note: ['Hold', 'The word comes from the bank and not from the database. Eleni uses it on the phone.'] } }],
        decisions: [
          ['Does the overdraft belong to the account?', '<p>Yes, because the rule needs it. How the limit is <b>calculated</b> is another subject. It depends on salary and history, and it belongs to people who decide about credit. The account receives only the result.</p>'],
          ['Why may a fee go below the limit?', '<p>It surprised us, too. Eleni explained it: the limit is a promise by the <b>customer</b>. The bank’s own fee isn’t an order of the customer. So it is a method of its own, <code>Charge</code>, and not a <code>Withdraw</code> with a switch. Whether it is allowed depends on the contract with the customer, so in a real bank, ask.</p>'],
          ['A transfer changes two accounts. Isn’t it a rule that one use case changes one aggregate?', '<p>It is a good habit, and here we leave it with open eyes. The payer first <b>reserves</b>, then the receiver takes the money, then the payer <b>settles</b>. If the receiver refuses, the hold is released. Each account decides only for itself. You will see the same three steps again in sprint 4, when the receiver is in another country.</p>'],
          ['Is a Transfer an aggregate?', '<p>Within one bank, at one moment, it needs no life of its own. As soon as it takes time and can go wrong on the way, it does. That is the class <code>Payment</code> in sprint 4.</p>']
        ],
        hints: [
          '<p>Write <code>Account</code> beside the old code, with <code>Deposit</code>, <code>Withdraw</code> and <code>Available</code>. Then the holds.</p>',
          '<p>Three small private methods carry all the rules: <code>MustNotBeClosed</code>, <code>MustBePositive</code> and <code>MustBeAbleToSpend</code>.</p>',
          '<p>In <code>Settle</code> there is no check whether the account is blocked, and no check whether there is enough money. Both were done when we gave our word.</p>'
        ]
      },
      refactor: {
        intro: '<p>As in NEXUS-1: build the new model beside the old one, then switch.</p>',
        steps: [
          'Add <code>DomainRuleViolation</code>.',
          'Write <code>Account</code> with the balance, the overdraft and the status.',
          'Add <code>Hold</code>, <code>Reserve</code>, <code>Settle</code> and <code>Release</code>.',
          'Let the service use it. <code>AccountRow</code> disappears.',
          'Write <code>Transfer</code> with the three steps.',
          'The last three <code>Known_bug</code> tests turn red. Rewrite them. No known bug is left.'
        ],
        mistakes: [
          'Subtracting the amount in <code>Reserve</code> and adding it again in <code>Release</code>. Then a movement appears on the statement that never happened, and another one that corrects it.',
          'Checking <code>amount &gt; Balance</code> instead of <code>Available</code>. All tests without holds stay green.',
          'A method <code>SetStatus(status)</code>. Then somebody can turn a closed account into a blocked one.',
          'Returning <code>false</code> if there isn’t enough money. A caller can forget to look at it, and then it believes that it has paid.'
        ],
        first: ['Account.cs', 'Hold.cs', 'AccountService.cs'].map(f => 'Bank.Accounts/' + f)
      },
      tests: {
        intro: '<p>Read the names of the tests aloud, to somebody who has a bank account. They should be able to follow.</p>',
        run: '<p>After this sprint there is no test left whose name begins with <code>Known_bug</code>.</p>',
        challenge: '<p>A hotel reserves 80 euros and finally takes only 72.50. Add <code>Settle(holdId, actualAmount)</code>. What may the hotel do, and what not? What happens to the rest? Write the three test names before the code.</p>'
      },
      reflect: {
        questions: [
          ['Which number should the app show?', '<p>Both, with their names. The question isn’t technical, and the model has made it visible. As long as the code had only one word, nobody could even ask.</p>'],
          ['Where does object-oriented design end in this sprint, and where does DDD begin?', '<p>That the balance is private and the account checks its own rules is good OOD. That there are <b>two</b> numbers, that a fee isn’t a withdrawal, and that a promise survives a block: no principle of OOD would have told you. You learned it from Eleni.</p>'],
          ['The class has eleven public methods. Is it too large?', '<p>Count the rules and not the methods. All of them protect the same three values. If you moved the holds out, you would have two small classes and a rule that belongs to neither.</p>']
        ],
        review: [
          { code: 'if (account.Available < money) throw …;\naccount.Withdraw(money);', comment: '<p>In the service, just before the call. Now the rule exists twice, and between the two lines somebody else may have been faster. Ask the account to do it, and let it refuse.</p>' },
          { code: 'public Money Available { get; private set; }', comment: '<p>Stored, so each of the seven methods that change something has to update it. Six do. Calculate it.</p>' }
        ],
        rubric: [
          'Both test projects are green, and no test begins with <code>Known_bug</code>.',
          'I can explain to a customer why the balance is 100 and only 20 can be spent.',
          'The rule “spend only what is available” is written in exactly one place.',
          'I can say why the holds are inside the border and the statement isn’t.'
        ],
        next: '<p>The customer is content. Markos isn’t: he can’t see <b>why</b> a balance is what it is. <a href="#/labs/bank-3">Sprint 3</a> opens the books.</p>'
      }
    })
  }));
})();
