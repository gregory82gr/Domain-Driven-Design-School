/* Lesson: Agreements between parties. One question ("what exactly did they say yes to?") in a game and in purchasing, and the trap of one class for all.
   The game, the clinic and their rules are invented. What is said about real games, laws and products is checked: see js/sources.js. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;
  const code = src => `<pre class="code">${src.trim().split('\n').map(DDD.highlightLine).join('\n')}</pre>`;

  W.agYes = () => story({
    label: 'What does the program remember?', start: 'Nikos offers 500 gold',
    runs: {
      flag: ['A yes', [
        ['Daphne offers her sword, and Nikos offers 500 gold. Daphne looks at both and accepts.', 'ok', '500 gold', 'yes'],
        ['Nikos types 50 instead of 500. His offer is his own, so he may change it.', 'warn', '50 gold', 'yes'],
        ['Nikos accepts. Two players, two yeses: the swap is carried out.', 'bad', '50 gold', 'the sword is gone']]],
      warn: ['A yes, and a warning', [
        ['Daphne accepts 500 gold.', 'ok', '500 gold', 'yes'],
        ['Nikos types 50. On Daphne’s screen, a red mark blinks next to the number.', 'warn', '50 gold', 'yes'],
        ['She is reading the chat, where Nikos has just asked her something. The program knew that something was wrong, and left it to her eyes.', 'bad', '50 gold', 'the sword is gone']]],
      terms: ['A yes to these offers', [
        ['Daphne accepts: this sword for 500 gold.', 'ok', '500 gold', 'yes, to sword for 500'],
        ['Nikos types 50. Now there is a different swap on the table, and nobody has accepted it yet.', 'ok', '50 gold', 'not yet'],
        ['Nikos accepts, and nothing happens. The swap waits for Daphne, and she says no.', 'ok', '50 gold', 'no']]]
    },
    cards: now => [card('c-amber', 'Nikos offers', null, h('span', null, now ? now[0] : 'nothing')), card('c-violet', 'Daphne', 'offers a rare sword', h('span', null, now ? now[1] : 'not yet'))]
  });

  W.agLate = () => story({
    label: 'What does her button send?', start: 'Both look at the screen',
    runs: {
      yes: ['“I accept”', [
        ['The offers are number 3: sword for 500 gold. Daphne sees them.', null, '3: sword for 500', 'number 3'],
        ['Nikos changes his offer to 50. The program is careful and deletes all yeses. There aren’t any yet.', null, '4: sword for 50', 'number 3, for another moment'],
        ['In this moment Daphne taps. Her “I accept” arrives after the change, and the program counts it for number 4.', 'bad', '4: sword for 50', 'she said yes to number 3']]],
      number: ['“I accept number 3”', [
        ['The offers are number 3: sword for 500 gold. Daphne sees them.', null, '3: sword for 500', 'number 3'],
        ['Nikos changes his offer to 50. That is number 4.', null, '4: sword for 50', 'number 3, for another moment'],
        ['Daphne taps. “I accept number 3” arrives, and the program answers: “The offers have changed, please look again.”', 'ok', '4: sword for 50', 'number 4, and a question']]]
    },
    cards: now => [card('c-blue', 'On the table', null, h('span', null, now ? now[0] : '—')), card('c-violet', 'On Daphne’s screen', null, h('span', null, now ? now[1] : '—'))]
  });

  W.agHold = () => story({
    label: 'When is the sword held?', start: 'Two swap windows',
    runs: {
      never: ['Never', [
        ['Daphne offers the sword to Nikos, and in a second window also to Lina.', null, 'with Daphne', 'both open'],
        ['Everybody accepts. Each swap is correct: both sides have said yes to the same offers.', 'warn', 'with Daphne', 'both agreed'],
        ['Nikos gets the sword. A moment later the second swap wants to hand it over as well.', 'bad', 'with Nikos, and promised to Lina', 'two promises, one sword']]],
      early: ['As soon as it is offered', [
        ['Daphne offers the sword to Nikos. Her inventory writes on it: held for this swap.', 'ok', 'held for Nikos', 'one open'],
        ['She wants to offer it to Lina, too. Her inventory refuses.', 'ok', 'held for Nikos', 'one open'],
        ['Nikos goes to dinner and leaves the window open. Daphne can’t sell the sword to anybody. Who lets it go, and when?', 'warn', 'held for Nikos', 'one open, for hours']]],
      late: ['When both have accepted', [
        ['Daphne offers the sword to Nikos and to Lina. An offer isn’t a promise yet.', null, 'with Daphne', 'both open'],
        ['She and Nikos accept. Only now her inventory holds the sword, and his holds the gold. Then both change hands.', 'ok', 'with Nikos', 'Nikos: carried out'],
        ['Daphne and Lina accept. The inventory answers: there is no sword. Lina keeps her gold, and she is annoyed.', 'warn', 'with Nikos', 'Lina: agreed, and not possible']]]
    },
    cards: now => [card('c-green', 'The sword', null, h('span', null, now ? now[0] : 'with Daphne')), card('c-violet', 'The swaps', null, h('span', null, now ? now[1] : 'none'))]
  });

  W.agCovers = () => W.sides({
    start: 'Orion has signed: 40 pumps, model A, 480 € each, on 1 March. Then something changes. Does his signature still count?',
    all: 'In the game, every change ended the yes. Here, three of seven don’t. Only Thalia could tell us which.',
    sides: [['holds', 'It counts', 'it still counts'], ['falls', 'Sign again', 'he has to sign again']],
    items: [
      ['520 € instead of 480 €', '', 'falls', 'He is responsible for the money, and it is 1,600 € more.'],
      ['470 € instead of 480 €', '', 'holds', 'Thalia: “For less money, nobody has to sign again.”'],
      ['38 pumps instead of 40', '', 'falls', 'It costs less, and two beds stay without a pump. Less isn’t always better.'],
      ['Delivery on 20 March', '', 'falls', 'The new ward opens on 5 March.'],
      ['Delivery on 26 February', '', 'holds', 'Thalia: “Earlier is fine. We have a storeroom.”'],
      ['A new contact person at the supplier', '', 'holds', 'It isn’t part of what he signed.'],
      ['Model B, “equivalent”', '', 'falls', 'The nurses have been trained on model A.']]
  });

  W.agOne = () => W.cases({
    label: 'The class Agreement, after …',
    cases: {
      game: ['the game', [
        ['c-green', 'Agreement', 'two parties, two offers, a number', 'Each change ends all yeses.']],
        'Small and clear. Every word in it comes from the game.'],
      buy: ['purchasing', [
        ['c-amber', 'Agreement', '+ ValidUntil, Approver', 'ChangeEndsYes = true or false'],
        ['c-amber', 'New questions', null, 'Who is the approver in a game? What does ValidUntil mean there?']],
        'Two fields that the game doesn’t need, and a switch. It still looks harmless.'],
      insurance: ['insurance', [
        ['c-rose', 'Agreement', '+ CoverFrom, RiskAnswers, Premium', '+ CancelMode with four values'],
        ['c-rose', 'New questions', null, 'Is a swap “canceled” in the same way as a policy that has already run for three months?']],
        'Now a change for the insurance has to be tested with the game. And no expert recognizes their own work in this class.'],
      apart: ['… or three classes', [
        ['c-green', 'Swap', 'offers, accepted, carried out'],
        ['c-green', 'PurchaseRequest', 'terms, approved, ordered'],
        ['c-green', 'Policy', 'risk, cover, premium'],
        ['c-violet', 'What they share', null, 'five questions, on paper']],
        'A few lines look alike. Each class can change when its own experts change their mind.']
    }
  });

  W.agBelongs = () => W.sides({
    start: 'Seven programs. Does “what exactly did they say yes to?” matter in them?',
    all: 'Look for two things: somebody says yes, and somebody else can still change what the yes was about.',
    sides: [['yes', 'It belongs here', 'it belongs here'], ['small', 'One check is enough', 'one check is enough'], ['no', 'Something else', 'something else']],
    items: [
      ['A band books a hall for a concert', 'fee, date, equipment, and four weeks of mails', 'yes', 'Two sides, several rounds, and expensive misunderstandings.'],
      ['A web shop with fixed prices', 'the price changes at midnight', 'small', 'Only one thing can change. Send the price that the customer saw, and compare it.'],
      ['The movement of 3,000 arrows in a game', 'new positions for every picture', 'no', 'Nobody agrees to anything. The program has to be fast, and there is hardly a business rule in it.'],
      ['A patient confirms an operation', 'the surgeon, the date or the method may change', 'yes', 'The patient agreed to one certain plan. Ask the clinic which changes need a new conversation.'],
      ['A list of birthdays', '', 'no', 'A form over a table.'],
      ['Two nurses swap their shifts', 'the head nurse has to agree', 'yes', 'Three yeses, and the plan can change in between.'],
      ['New terms of use for an app', 'users tap “I agree”', 'small', 'Keep the number of the text with each yes. Nobody negotiates here.']]
  });

  DDD.registerPattern({
    id: 'agreements', section: 'whole', kind: 'lesson', category: 'From the pieces to the picture', minutes: 40,
    name: 'Agreements between parties',
    tagline: 'A swap in a game, an order for a clinic, a house: somebody says yes to something that somebody else can still change.',
    lesson: {
      why: `<p>In an online game, two players swap things. Daphne gives a rare sword, and Nikos gives 500 gold. Daphne taps “Accept”. In the last second Nikos turns 500 into 50, and accepts as well. The sword is gone.</p>
<p>This isn’t an invented danger. On 30 December 2003, the makers of the game RuneScape warned their players about it: at the last moment, somebody changes 4 million coins into 400K.</p>
<p>No object made a mistake. The offer belonged to Nikos, so he was allowed to change it. Daphne really had accepted. <b>What was missing is a thing that nobody had named.</b> And the same thing is missing in programs for purchasing, houses and insurance. This lesson finds it in the game, takes it to an office, and shows what you may carry from one to the other, and what you had better leave behind.</p>`,
      before: ['invariants', 'aggregate-size', 'concurrency'],
      concepts: [
        {
          title: 'What exactly did she say yes to?',
          picture: '<p>You sign a letter, and somebody else puts it into the envelope. Your signature is real. Is it still <b>your</b> letter if a page was exchanged in between?</p>',
          guide: {
            see: 'The same swap in three programs. They differ in one thing: what they remember of Daphne’s tap.',
            play: ['Follow <b>A yes</b> to the end. Which object could have prevented it?', 'Follow <b>A yes, and a warning</b>. Who is responsible now?', 'Follow <b>A yes to these offers</b>. What happens to her yes when the offer changes?'],
            keep: 'A yes without the thing it belongs to is only a tick in a box.'
          },
          see: { widget: 'agYes' },
          name: `<p>Don’t begin with the code. Ask the game designer: “What does a player accept?” The first answer is “the swap”. Ask again with the case of Daphne, and you get the sentence that was missing: <b>“They accept these two offers, exactly as they are on the screen.”</b></p>
<p>Now the rule can be written down: <em>a swap is only carried out if both players have accepted the same offers.</em> It is an <a href="#/tactical/invariants">invariant</a>, and it belongs to neither of the two players. So it needs an object of its own, the <code>Swap</code>, which holds both offers and both yeses. This is an <dfn>aggregate</dfn>, and one sentence of the designer has drawn its border.</p>
<p>Real games found different answers. RuneScape marks changed offers in red and asks both players again in a second window. In EVE Online, since December 2019, the money in an offer can go up and never down. The second one is a different <b>rule</b>, and not better code for the same rule.</p>`
        },
        {
          title: 'The yes that was already on its way',
          picture: '<p>You shout “I’ll take it!” through a noisy market. While you shout, the seller turns the price tag around. What have you bought?</p>',
          guide: {
            see: 'The program now deletes every yes when an offer changes. It is still not enough.',
            play: ['Follow <b>“I accept”</b>. At which moment is there nothing to delete?', 'Follow <b>“I accept number 3”</b>. Who notices the mistake now?'],
            keep: 'The message must say what the person has <b>seen</b>. The program can’t guess it.'
          },
          see: { widget: 'agLate' },
          name: `<p>Give the offers a number that grows with every change: a <dfn>revision</dfn>. An acceptance names the revision that it belongs to. With one number, the late tap, the open browser tab and the mail from last week are all solved in the same way.</p>
<p>Many databases also use a number for <a href="#/technical/concurrency">optimistic concurrency</a>. Isn’t that the same one? No, and mixing them up is a very quiet mistake. The number of the database grows with <b>every save</b>, also when Nikos accepts. If Daphne’s yes had to match it, his yes would make hers invalid. The revision grows only when the <b>offers</b> change. The first number is technical. The second one is a word that you can explain to a player.</p>`
        },
        {
          title: 'Agreed is not yet done',
          picture: '<p>At the notary, everybody has signed. The keys are still in the seller’s pocket, and the money is still in the bank.</p>',
          guide: {
            see: 'Daphne offers the same sword to two people. Three programs hold it at three different moments.',
            play: ['Follow <b>Never</b>. Both swaps are correct. Then who is wrong?', 'Compare the other two. What does each one cost, and whom does it annoy?'],
            keep: 'The swap knows what was agreed. Only the inventory knows if the sword is still there.'
          },
          see: { widget: 'agHold' },
          name: `<p>There are two rules here, and they live in two places. “Only what both have accepted” belongs to the <code>Swap</code>. “A sword has one owner” belongs to the <b>inventory</b>. If you put both inventories into the swap, every fight and every purchase of these two players has to wait for it.</p>
<p>So the swap says what is agreed, and each inventory <b>holds</b> its part, or refuses. If one of them refuses, the other one lets go. This is a small <a href="#/technical/process-manager">process</a> with its own states: agreed, held, carried out, not possible. In a small game with one database, you may also save all three in one transaction. It is an exception, so write down the reason.</p>
<p>Should the sword be held early or late? <b>That isn’t a technical question.</b> One way blocks the sword, and the other way disappoints Lina. Ask the designer whom the game would rather annoy.</p>
<p>And notice the word. In a fight, a sword means damage and reach. In a swap, it means: who owns it, and may it be given away at all? One sword, two <a href="#/strategic/bounded-contexts">bounded contexts</a>. The swap doesn’t need to know how sharp it is.</p>`
        },
        {
          title: 'The same question in an office',
          picture: '<p>A doctor who knows a disease from children recognizes it in an adult. The question is the same, and the dose isn’t.</p>',
          seeText: `<p>A clinic needs 40 infusion pumps. Thalia from purchasing gets a quote for 480 € each. Orion, the director, signs it on Monday. On Wednesday the supplier sends a new quote for 520 €. In the program it still says “approved”, and on Thursday the order goes out.</p>
<p>You know this story. So you ask Thalia the question from the game: “What exactly did Orion say yes to?” Her answer is a different one:</p>`,
          guide: {
            see: 'Seven changes after the signature. The rules are those of this invented clinic.',
            play: ['Decide for each change, and then read what Thalia says.', 'Which of them would you have got wrong without her?'],
            keep: 'You brought the question from the game. You could not have brought the answer.'
          },
          see: { widget: 'agCovers' },
          name: `<p>For this rule, a number isn’t the best solution. The approval keeps the <b>terms</b> themselves, and they can say whether they cover the new ones:</p>
${code(`
public sealed record Terms(string Model, int Quantity, decimal UnitPrice, DateOnly Delivery)
{
    // Thalia: "For less money, or earlier, nobody has to sign again."
    public bool Cover(Terms other) =>
        other.Model == Model && other.Quantity == Quantity
        && other.UnitPrice <= UnitPrice && other.Delivery <= Delivery;
}

public sealed class PurchaseRequest(Terms terms)
{
    private Terms? _approved;

    public Terms Terms { get; private set; } = terms;
    public bool IsApproved => _approved is not null && _approved.Cover(Terms);

    public void Revise(Terms terms) => Terms = terms;

    public void Approve(Terms seen)
    {
        if (seen != Terms) throw new InvalidOperationException("The quote has changed, please look again.");
        _approved = seen;
    }
}`)}
<p>Purchasing programs know this question well. In Microsoft Dynamics 365, for example, a company can set which changes to an approved order need a new approval.</p>
<p>The law knows it, too. The UN convention on contracts for the international sale of goods says in Article 19: whoever answers an offer with “yes, but” has refused it and made a new offer. If the difference isn’t essential, the contract can still come about. Price, quantity and time of delivery count among the essential ones. <b>People had thought about your problem long before there were programs.</b> Ask for their words before you invent your own.</p>`
        },
        {
          title: 'What travels, and what stays at home',
          picture: '<p>Whoever has learned to drive in one country can drive in the next one, too. They take their attention with them, and not the traffic signs.</p>',
          seeText: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Who says yes, and to what?</th><th>What is different from the game</th></tr></thead><tbody>
<tr><th>Swap in a game</th><td data-label="Who says yes, and to what?">two players, to two offers</td><td data-label="What is different from the game">it takes seconds, and every change ends the yes</td></tr>
<tr><th>Order for a clinic</th><td data-label="Who says yes, and to what?">the director to the terms, the supplier to the order</td><td data-label="What is different from the game">two yeses to different things, and small changes are allowed</td></tr>
<tr><th>Sale of a house</th><td data-label="Who says yes, and to what?">seller and buyer, to all the terms in writing</td><td data-label="What is different from the game">the law sets the form. In England and Wales, if two copies are exchanged, each must contain all the agreed terms</td></tr>
<tr><th>Insurance of a business</th><td data-label="Who says yes, and to what?">the insurer, to a risk that somebody else has described</td><td data-label="What is different from the game">the description must be fair. In the United Kingdom, that is a legal duty before the contract</td></tr>
</tbody></table></div>
<p>Four times the same shape. A good developer now has an idea: <b>one class <code>Agreement</code> for all of them.</b></p>`,
          guide: {
            see: 'The common class, and what happens to it with each new use.',
            play: ['Go through the first three from left to right. When would you have stopped?', 'Choose the last one. What is really shared?'],
            keep: 'The same shape is a reason to ask the same questions. It is no reason to write the same class.'
          },
          see: { widget: 'agOne' },
          name: `<p>These five questions travel:</p>
<ol><li><b>To what exactly</b> does somebody say yes, and how do we show that they have seen it?</li>
<li><b>Which changes</b> end the yes?</li>
<li><b>Who</b> must say yes, and does everybody say yes to the same thing?</li>
<li><b>Until when</b> is an offer valid, and who holds what in the meantime?</li>
<li><b>What if</b> it is agreed and then turns out to be impossible, or somebody wants to get out?</li></ol>
<p>The answers stay at home, and the classes with them. This isn’t against the principle of not repeating yourself. That principle is about one piece of <b>knowledge</b> in two places, and here are four pieces of knowledge that look alike.</p>
<p>The thought is older than this lesson. In 1997, Martin Fowler collected models that return in many businesses, the <dfn>analysis patterns</dfn>, and he added a warning: patterns are a starting point, not a destination. Evans gives them a chapter in his book on DDD. The class of applications in this lesson, and the five questions, are our own summary.</p>`
        },
        {
          title: 'Does your program belong here?',
          picture: '<p>A key that fits many doors is useful. Before you try it, make sure that there is a door.</p>',
          guide: {
            see: 'Seven programs.',
            play: ['For each one ask: “Who says yes? And who can still change something afterwards?”', 'If only one simple thing can change, don’t build an aggregate for it.'],
            keep: 'Yes, and still changeable: if one of the two is missing, look for another key.'
          },
          see: { widget: 'agBelongs' },
          name: `<p>And the rest of the game? DDD doesn’t help equally everywhere. It pays off <b>around</b> the game: swaps, purchases, guilds, tournaments. There you find rules, words and quarrels. It also helps to speak the language of the designers about turns and stuns, even without a single aggregate.</p>
<p>Inside the engine, where thousands of things move in every picture, the difficulty is a different one. Many engines use an <b>Entity Component System</b> there. Be careful with the word: in Unity’s version, an entity is only an id, without code and without data of its own. An <a href="#/tactical/entities">entity in DDD</a> is nearly the opposite: it knows its rules. Two good ideas, one name, and two different worlds.</p>
<p>For a small game that one person writes on a weekend, DDD would mostly be a cost. The lesson <a href="#/why/when-ddd">When to use DDD</a> has the details.</p>`
        }
      ],
      critical: `<p>Wherever a second person has to release something, there is an agreement in this sense: a payment, a change to a protection setting, a list of commands for a satellite. The dangerous case is always the same. The second person has checked revision 3, somebody corrects “only a small thing”, and revision 4 goes out with the old signature. So <b>an approval names what was approved</b>, and the program refuses to use it for anything else.</p>
<p><b>The limit:</b> the program can show which revision was on the screen. It can’t show that the person read it, understood it, or was free to say no. It also doesn’t prove who tapped. For that you need secure sign-in, and for some documents a legal signature. And whether an agreement is legally valid is a question for lawyers and not for an aggregate.</p>`,
      dev: [
        'Look for fields such as <code>IsApproved</code>, <code>IsAccepted</code> or <code>IsConfirmed</code>. For each one ask: approved <b>what</b>?',
        'Let the screen send back what the person has seen: a revision, or the terms themselves.',
        'Raise the revision only when the terms change. Leave the version for saving to the database.',
        'Separate “agreed” from “carried out”. Between them, something can go wrong.',
        'If you want to share a class between two domains, first show it to both experts. If one of them has to ask what a field is for, don’t share it.'
      ],
      code: `public sealed record Offer(string? Item, int Gold);

// It exists because of one sentence of the game designer: "They accept these two offers, exactly as they are on the screen."
public sealed class Swap
{
    private readonly Dictionary<string, Offer> _offers;
    private readonly HashSet<string> _accepted = [];

    public Swap(string one, string other)
    {
        if (one == other) throw new ArgumentException("A swap needs two players.");
        _offers = new() { [one] = new Offer(null, 0), [other] = new Offer(null, 0) };
    }

    public int Revision { get; private set; } = 1;
    public bool IsAgreed => _accepted.Count == _offers.Count;

    public Offer OfferOf(string player) => _offers[player];

    public void Change(string player, Offer offer)
    {
        MustBeOpenFor(player);
        if (offer.Gold < 0) throw new ArgumentOutOfRangeException(nameof(offer), "Gold can't be negative.");
        if (_offers[player] == offer) return;       // nothing has changed, so every yes stays
        _offers[player] = offer;
        Revision++;
        _accepted.Clear();                          // each yes belonged to the old offers
    }

    public void Accept(string player, int seenRevision)
    {
        MustBeOpenFor(player);
        if (seenRevision != Revision) throw new InvalidOperationException("The offers have changed, please look again.");
        _accepted.Add(player);
    }

    private void MustBeOpenFor(string player)
    {
        if (!_offers.ContainsKey(player)) throw new ArgumentException($"{player} is not part of this swap.");
        if (IsAgreed) throw new InvalidOperationException("Both have accepted. This swap is settled.");
    }
}`,
      codeNote: 'What is missing on purpose: holding the sword and the gold, handing them over, and leaving the swap. And one question for the designer is hidden in here: this class allows a swap in which one side gives nothing. Is that a present, or a mistake?',
      myths: [
        ['“We have a confirmation dialog, so we are safe.”', 'A dialog asks the person again. It helps only if the program knows <b>which</b> terms the dialog has shown.'],
        ['“The database has a version column, so this is solved.”', 'It finds two saves at the same moment. It doesn’t know what a person had on the screen, and it also counts changes that don’t matter to them.'],
        ['“DDD isn’t for games.”', 'Not for the engine. For the swap of a rare sword, it is as useful as for a purchase.'],
        ['“Four agreements, so one base class.”', 'They share a shape. Different experts change them for different reasons.'],
        ['“Every change should end the approval, just to be safe.”', 'Then the director signs six times for one order. After the third time, he no longer reads it. Ask which changes count.']
      ],
      keep: [
        'A yes belongs to certain terms. If the terms change, ask if the yes still counts.',
        'The rule belongs to the agreement, and to none of the parties.',
        'What the person has seen must travel with their yes.',
        'Agreed and carried out are two states, with two different owners.',
        'Take the questions with you to the next domain. Leave the classes behind.'
      ],
      next: 'messy-system'
    },
    quiz: [
      { q: 'Daphne accepts 500 gold, and Nikos changes it to 50. Which sentence was missing in the model?', options: ['A player may change an offer only once in each swap', 'A player accepts two offers, exactly as shown', 'A sword costs at least 500 gold in every swap', 'A player with gold must accept first'], answer: 1, explain: 'The other rules would be possible in some game. But they don’t say what her yes belonged to.' },
      { q: 'The program deletes every yes when an offer changes. Why is that not enough?', options: ['A yes can arrive just after the change', 'Deleting takes too long', 'Players may delete it themselves', 'The offers are saved in two tables'], answer: 0, explain: 'At the moment of the change there was nothing to delete. Only the number on her screen shows which offers she meant.' },
      { q: 'Why is the version column of the database a poor revision?', options: ['It starts at zero and not at one', 'Players can’t read numbers', 'It also grows when only a yes is saved', 'It belongs to the inventory'], answer: 2, explain: 'Then the yes of one player makes the yes of the other one invalid, although no offer has changed.' },
      { q: 'Both swaps with the same sword are agreed. Where does the rule live that stops the second one?', options: ['In the swap window of the second player', 'In the class Swap, with a list of all other swaps', 'In a base class for all agreements', 'In the inventory that holds the sword'], answer: 3, explain: 'A swap knows only its own two offers. Who has the sword is known by the inventory.' },
      { q: 'Orion approved 480 €. The new quote says 470 €. Does he have to sign again?', options: ['Yes, every change ends an approval', 'No, a cheaper price never matters to anybody', 'Ask those who know the rules of the clinic', 'Yes, because the number of the quote is new'], answer: 2, explain: 'In our clinic he doesn’t. In another one, a much cheaper price could be a warning sign. It is their rule.' },
      { q: 'Four programs have an offer, changes and a yes. What do you share?', options: ['The questions that you ask', 'A base class with the common fields', 'A database table for all approvals', 'The rule which changes count'], answer: 0, explain: 'The shape is the same, and the answers are not. A common class would have to know all four domains.' },
      { q: 'In which program does this lesson help you least?', options: ['Two nurses swap their shifts for a weekend', 'Calculating the flight of 3,000 arrows', 'A band agrees on a fee with a concert hall', 'A supplier changes a quote after the approval'], answer: 1, explain: 'Nobody says yes there, and nobody negotiates. The difficulty is speed.' }
    ]
  });
})();
