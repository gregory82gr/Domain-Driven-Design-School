/* Practice steps: Strategic, tactical and technical design. The format is described in js/practice.js. */
DDD.practice['three-designs'] = [
  {
    kind: 'sort', title: 'Whom do you ask?',
    task: 'Six questions came up in one week at a bank. Which kind of design does each belong to?',
    groups: [['str', 'strategic'], ['tac', 'tactical'], ['tec', 'technical']],
    items: [
      ['Does “account” mean the same for loans and for payments?', 'str', 'Ask experts from both sides.'],
      ['What happens if two people release the same payment?', 'tac', 'The rule: a payment is released once. The payment must refuse the second time.'],
      ['How do we notice that somebody else has saved in the meantime?', 'tec', 'A question for the storage. The rule itself is the one from the last question.'],
      ['Which part of the system makes this bank special?', 'str', 'It decides where the best work goes.'],
      ['May a payment have the amount zero?', 'tac', 'A rule about a value.'],
      ['How long do we keep messages that couldn’t be delivered?', 'tec', 'Mostly operation. If a law says something about it, ask an expert too.']],
    after: 'Questions two and three belong to the same situation. The tactical part says what is right, and the technical part makes sure that it also holds when two people are fast.'
  },
  {
    kind: 'order', title: 'One round',
    task: 'A new wish: “Operators should see when a satellite is in safe mode.” Put the steps of a first round in order.',
    items: [
      ['Ask what safe mode means, and for whom', 'You don’t know yet what you are building.'],
      ['Decide in which context this meaning belongs', 'You know the meaning. Where does it hold?'],
      ['Write the rule: when does it begin, and when does it end?', 'The border is clear. Now look inside.'],
      ['Give the rule to an object, with tests', 'The rule is clear. Who guards it?'],
      ['Connect it with the telemetry and the screen', 'The model works. How does it get its data?'],
      ['Take the new questions back to the experts', 'It runs. What did you only notice now?']],
    after: 'Strategic, tactical, technical, and back again. A round like this can take a few days and not half a year.'
  },
  {
    kind: 'gaps', title: 'Keep the parts apart',
    task: 'The model says what it needs, and the technical part delivers it. Complete the code.',
    code: `
namespace Bank.Payments          // strategic: here, "payment" has one meaning
{
    public sealed class Payment(decimal amount)
    {
        public decimal Amount { get; } = amount [[>]] 0 ? amount : throw new ArgumentException("A payment moves money.");
        public bool IsReleased { get; private set; }

        public void Release()
        {
            if ([[IsReleased]]) throw new InvalidOperationException("It is already released.");
            IsReleased = true;
        }
    }

    public [[interface]] IPayments { void Save(Payment payment); }
}

namespace Bank.Infrastructure    // technical: can be replaced
{
    public sealed class PaymentsInMemory : Payments.[[IPayments]]
    {
        private readonly HashSet<Payments.Payment> _saved = [];
        public void Save(Payments.Payment payment) => _saved.Add(payment);
    }
}`,
    hints: ['zero doesn’t move money.', 'when is the second time refused?', 'the model only says what it needs.', 'the technical part fulfills the wish of the model.'],
    after: 'Look at the direction: the technical part knows the model, and the model doesn’t know the technical part.'
  }
];
