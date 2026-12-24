/* The C# project: Alcyone Bank, sprint 3: the ledger, and three meanings of the word account. */
(function () {
  const { cls, line, note, G } = DDD.uk;

  const fig =
    G('accounts', cls('accounts', 10, 20, 180, 'Bank.Accounts', ['Account', 'MoneyMoved'], null, { stereo: 'context', c: 'c-green' })) +
    G('ledger', cls('ledger', 320, 20, 180, 'Bank.Ledger', ['LedgerAccount', 'Book, JournalEntry'], null, { stereo: 'context', c: 'c-violet' })) +
    G('policy', cls('policy', 150, 140, 210, 'LedgerPolicy', null, ['When(MoneyMoved)', 'translates'], { stereo: 'in Bank.Host', c: 'c-amber' })) +
    line(110, 100, 200, 140, { dash: true }) + line(320, 140, 400, 100) +
    G('entry', cls('entry', 10, 265, 490, 'JournalEntry: Anna deposits 100 euros in cash', ['Debit   1000 Cash                      100.00', 'Credit  2000 Customer deposits (Anna)  100.00'], null, { c: 'c-violet' })) +
    G('note', note('note', 20, 355, 470, 'Left and right are always equal.\nSo money can’t appear or disappear without being noticed.'));

  DDD.registerPattern({
    section: 'labs', category: 'Project', id: 'bank-3', kind: 'sprint', name: 'Bank 3: The books that always balance',
    tagline: 'A second context that counts the same money in another language, and notices when a cent is missing.',
    sprint: {
      proj: 'bank', n: 3, prefix: 'Bank', folder: 'labs/02-bank/sprint-3-ledger',
      difficulty: 7, hours: '4–5 hours', practices: ['bounded-contexts', 'schema-or-context', 'domain-events', 'context-ownership'],
      brief: {
        id: 'AB-134', from: 'Markos, accounting',
        subject: 'I believe you. Now prove it',
        body: `<p>The balances are right, you say. Then please show me <b>why</b> Anna has 57.30 euros. I see a number. I don’t see where it came from.</p>
<p>My profession solved this about 500 years ago. We write down every event twice: where the money comes from and where it goes. The two sides are always equal. And we never erase anything. If I make a mistake, I write a second entry that corrects the first one.</p>
<p>One warning, because each new colleague stumbles over it: when I say “account”, I don’t mean Anna’s account. I mean “Cash” or “Fees”. And when Anna brings us 100 euros, that is a <b>credit</b> for me, because from now on we owe her 100 euros.</p>`,
        acceptance: [
          'An entry whose two sides aren’t equal can’t exist. Each currency has to balance on its own.',
          'Entries are never changed or deleted. A mistake is reversed, once, with a reason.',
          'Each movement of customer money has one entry in the books. A hold and a refused request have none.',
          'After a transfer nothing is left in transit.',
          'A daily comparison finds each customer whose balance isn’t the same in both contexts.',
          'Accounts and Ledger are projects that don’t know each other.'
        ],
        constraints: ['A small chart of five accounts is enough.', 'The class Account learns only one new thing: to say what has happened.']
      },
      diagnose: {
        file: 'Bank.Accounts/Account.cs',
        intro: '<p>A good class. There is only one question that it can’t answer: “Why?”</p>',
        smells: [
          { t: 'The new balance overwrites the old one', find: ['Balance += amount;', 'Balance -= amount;', 'Balance -= fee;', 'Balance -= hold.Amount;'], html: '<p>Four places change the balance, and none of them leaves a trace. After that, the reason is gone forever.</p>' },
          { t: 'A deposit doesn’t say where it comes from', find: ['public void Deposit(Money amount)'], html: '<p>Cash, a transfer or a fee that is paid back? For the customer it is the same number. For Markos these are three different entries.</p>' },
          { t: 'A tempting place for the solution', find: ['private readonly List<Hold> _holds = [];'], html: '<p>You could add a list of entries here. Don’t. The account would then have to know what a fee is for the bank, and it would load its whole history for each payment.</p>' }
        ],
        questions: [
          ['Why not simply a table with movements and a column “type”?', '<p>It would show where Anna’s money went, but not where the <b>bank’s</b> money is. How much have we earned in fees? How much cash should be in the safe? For these questions, the other side of each movement is needed. That is why Markos writes everything twice.</p>'],
          ['Is a deposit a debit or a credit?', '<p>For the bank, a credit: it owes more. You probably know the word from your own statement, where a credit means “more money for me”. That fits, because the statement was always written from the view of the bank. Debit and credit mean <b>left and right</b>. Whether that is more or less depends on the kind of account.</p>'],
          ['Would a schema “ledger” in the same database be enough?', '<p>As a home for the tables, it is a good idea. As a border of meaning, it isn’t enough: somebody could still join <code>ledger.Accounts</code> and <code>dbo.Accounts</code> because both have the same name, and get nonsense without an error. See <a href="#/strategic/schema-or-context">Schema or bounded context?</a>.</p>']
        ]
      },
      design: {
        intro: '<p>Two contexts look at the same event. One sees a customer who has less money. The other sees two lines. Between them stands a small class that speaks both languages.</p>',
        figures: [{ title: 'One movement, two languages', w: 510, h: 410, svg: fig, parts: {
          accounts: ['Bank.Accounts', 'Announces <code>MoneyMoved</code>, in words that a customer understands: cash, transfer, fee, payment.'],
          ledger: ['Bank.Ledger', 'Has never heard of customers, holds or blocked accounts. The IBAN is only a text on a line.'],
          policy: ['LedgerPolicy', 'Knows that a fee is income and that a transfer passes through “in transit”. If the accountants change their chart, only this class changes.'],
          entry: ['A journal entry', 'Cash is something the bank <b>has</b>, and it grows on the left. Customer deposits are something the bank <b>owes</b>, and they grow on the right.'],
          note: ['The control', 'The rule isn’t clever. It is only checked always and everywhere, and so it has survived 500 years.'] } }],
        decisions: [
          ['Two classes for “account”. Isn’t that duplicate code?', `<p>Compare them. They share a word and nothing else:</p>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Account in Accounts</th><th>LedgerAccount in Ledger</th></tr></thead><tbody>
<tr><td data-label="In Accounts">belongs to a customer</td><td data-label="In Ledger">belongs to the bank</td></tr>
<tr><td data-label="In Accounts">can be blocked or closed</td><td data-label="In Ledger">can’t, it is a line in the books</td></tr>
<tr><td data-label="In Accounts">has an overdraft and holds</td><td data-label="In Ledger">has a kind: asset, liability, income, expense</td></tr>
<tr><td data-label="In Accounts">there are thousands</td><td data-label="In Ledger">there are five</td></tr>
<tr><td data-label="In Accounts">an entity that lives and changes</td><td data-label="In Ledger">a value that is only named</td></tr>
</tbody></table></div>`],
          ['Who owns the truth about the balance?', '<p>For the question “may this be spent?”, Accounts. It must answer immediately and knows the holds. For the question “where did it come from?”, Ledger. Both can be calculated from the same movements, so they can be compared. If they differ, neither is automatically right. A person looks.</p>'],
          ['Why is there an account “in transit”?', '<p>A transfer consists of two movements, and each one becomes an entry of its own. The first puts the money into “in transit”, and the second takes it out again. In the evening it must be empty. If it isn’t, half a transfer is missing, and you know it before the customer does.</p>'],
          ['Is this event sourcing?', '<p>Not quite, although they are related. In the ledger, a balance is the sum of its entries, and entries are never changed. But the ledger wasn’t invented to store the state of software. It is the <b>domain</b> of the accountants. The class <code>Account</code> still stores its balance directly.</p>'],
          ['An overdrawn account: isn’t that something the customer owes us?', '<p>Right. Then the bank doesn’t have a debt but a claim, and Markos would show it on another account. We leave this out. In a real bank, it is one of the first questions that you would ask him.</p>']
        ],
        hints: [
          '<p>Begin with the ledger alone. It needs only <code>Money</code>, and you can test it without a bank.</p>',
          '<p>Give each account its natural side: assets and expenses grow on the left (debit), liabilities and income on the right (credit). Then one formula is enough for all balances.</p>',
          '<p>In <code>Account</code>, put the change of the balance and the event into one private method, <code>Move</code>. Then nobody can do one without the other.</p>',
          '<p>Give each movement an id that is always the same: the account and a number that counts up. In sprint 5 you will be glad about it.</p>'
        ]
      },
      refactor: {
        intro: '<p>First the kernel, then the ledger, and the connection at the end.</p>',
        steps: [
          'Create <code>Bank.Kernel</code> and move <code>Money</code>, <code>Currency</code> and <code>DomainRuleViolation</code>. The old tests get a file <code>Usings.cs</code>.',
          'Write <code>LedgerAccount</code>, <code>Line</code> and <code>JournalEntry.Record</code> with its rules.',
          'Write <code>Book</code> with <code>Post</code>, <code>Reverse</code> and <code>BalanceOf</code>.',
          'Let <code>Account</code> announce <code>MoneyMoved</code>, with a purpose.',
          'Connect the two in <code>Bank.Host</code> with <code>LedgerPolicy</code>.',
          'Write <code>Reconciliation</code>, the daily comparison.'
        ],
        mistakes: [
          'Negative amounts in a line. Then there are two ways to write “less”, and sooner or later somebody uses both at once.',
          'A method <code>Correct(entryId, newAmount)</code>. It is practical, and after that nobody can trust the books any more.',
          'Letting <code>Account</code> create the journal entry. Then the accountants need the team of the accounts for each new kind of fee.',
          'Writing <code>_ =&gt; LedgerAccount.Cash</code> as the last case of the translation. A new purpose is then booked as cash, without a sound. Stop instead.'
        ],
        first: ['Bank.Ledger/JournalEntry.cs', 'Bank.Ledger/LedgerAccount.cs', 'Bank.Ledger/Book.cs', 'Bank.Host/LedgerPolicy.cs', 'Bank.Host/Reconciliation.cs', 'Bank.Accounts/MoneyMoved.cs', 'Bank.Accounts/Account.cs']
      },
      tests: {
        intro: '<p>The most valuable test is called <code>After_a_long_day_both_sides_agree</code>. It does 300 random things and then asks three questions that a real accountant asks every evening.</p>',
        run: '<p>All old tests stay as they are. For the callers, nothing has changed.</p>',
        challenge: '<p>The bank pays interest. For the bank that is an expense. Add an account “Interest paid” and a purpose, and follow the compiler and the tests. How many projects did you have to change? Is that the right number?</p>'
      },
      reflect: {
        questions: [
          ['What can the comparison find, and what not?', '<p>It finds an entry that is missing, booked twice or booked with a wrong amount. It doesn’t find a fee that was calculated wrongly from the beginning: both sides then agree on the same wrong number. Agreement isn’t the same as truth.</p>'],
          ['What happens if the program stops between the movement and the entry?', '<p>The account has changed, and the entry is missing. The comparison would show it the next day. That isn’t good enough, and sprint 5 repairs it.</p>'],
          ['Why is Money in the kernel, and Account isn’t?', '<p>Ask Markos and Eleni what 10 euros are. You get the same answer. Ask them what an account is, and you get two. The kernel is for things that have <b>one</b> meaning.</p>']
        ],
        review: [
          { code: 'public class LedgerAccount : Account', comment: '<p>Inheritance because of a shared word. Now you can block “Fees”, and “Cash” has an overdraft. Same word, different thing: separate them.</p>' },
          { code: 'UPDATE Lines SET Amount = 30.00 WHERE EntryId = 4711', comment: '<p>“Only this one time.” After that, a balance from last month is no longer the one that was reported. Reverse the entry and post a new one. It takes a minute longer, and it can be explained.</p>' }
        ],
        rubric: [
          'Both test projects are green, and no old test has changed.',
          'I can explain without the words “more” and “less” what debit and credit mean.',
          'I can name three differences between an account in Accounts and an account in Ledger.',
          'Neither of the two contexts has a reference to the other.',
          'I know which mistakes the comparison doesn’t find.'
        ],
        next: '<p>So far, all the money has stayed in the house. In <a href="#/labs/bank-4">sprint 4</a> it goes to another bank, and there somebody else decides.</p>'
      }
    }
  });
})();
