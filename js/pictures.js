/* The lesson in one picture: a small drawing at the top of lessons that have no figure of their own, shown by js/lesson.js.
   { id: { title, w, h, svg, caption } }. A picture shows the main idea before the first word of theory, so its labels use everyday words. */
window.DDD = window.DDD || {};
(function () {
  const { T, box, arrow, path } = DDD.fig;
  const B = (x, y, w, h, c, t, s, o) => box('', x, y, w, h, c, t, s, o);
  const frame = (x, y, w, h, c, t) => B(x, y, w, h, c, '', null, { dash: 1 }) + T(x + w / 2, y + 22, t, { cls: 'fbold' });
  const small = (x, y, t, a) => T(x, y, t, { cls: 'fsm', a });
  const line = (x1, y1, x2, y2, dash) => `<line class="fa${dash ? ' fdash' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const cross = (x, y) => T(x, y + 6, '\u2717', { cls: 'fbold' });
  const pic = (h, title, svg, caption) => ({ w: 480, h, title, svg, caption });

  DDD.pictures = {
    /* ---- Why DDD ---- */
    'not-a-luxury': pic(210, 'The question is answered in any case',
      B(14, 80, 120, 50, 'c-amber', '“balance”', 'what is it?') + arrow(134, 92, 186, 56) + arrow(134, 118, 186, 154) +
      B(190, 26, 130, 54, 'c-green', 'Somebody asks', 'one hour') + B(190, 130, 130, 54, 'c-rose', 'Nobody asks', 'the code decides') +
      arrow(320, 53, 360, 53) + arrow(320, 157, 360, 157) + B(364, 26, 102, 54, 'c-green', 'a meaning', 'checked') + B(364, 130, 102, 54, 'c-rose', 'a guess', 'unnoticed'),
      'Both ways lead to a program with a meaning. Only one of them has been checked.'),
    'ood-and-ddd': pic(230, 'Two questions about one class',
      B(14, 26, 150, 60, 'c-violet', 'DDD asks', 'the right thing?') + B(14, 140, 150, 60, 'c-blue', 'OOD asks', 'built well?') + B(296, 76, 170, 76, 'c-green', 'Account', 'right, and well built') +
      arrow(164, 56, 292, 100) + arrow(164, 170, 292, 128),
      'You can answer either question with yes and the other one with no. A good class needs two times yes.'),
    'three-designs': pic(250, 'Meaning, rules, and what is around them',
      frame(14, 14, 214, 140, 'c-violet', 'Payments') + frame(252, 14, 214, 140, 'c-violet', 'Accounting') +
      B(44, 52, 154, 54, 'c-green', 'Account', 'never below zero') + B(282, 52, 154, 54, 'c-green', 'Entry', 'both sides are equal') + small(121, 136, 'a meaning ends here') + small(359, 136, 'another one begins') +
      B(14, 184, 452, 50, 'c-blue', 'Storage, messages, screens, tests') + line(121, 154, 121, 184) + line(359, 154, 359, 184),
      'Violet is strategic: borders of meaning. Green is tactical: rules and who keeps them. Blue is technical: what makes it run.'),
    'model-driven-design': pic(230, 'Two models, or one',
      B(14, 26, 130, 50, 'c-rose', 'The diagram', 'what we talk about') + B(336, 26, 130, 50, 'c-rose', 'The code', 'what runs') + line(144, 51, 218, 51, 1) + cross(240, 51) + line(262, 51, 336, 51, 1) +
      line(14, 104, 466, 104, 1) + B(170, 136, 140, 60, 'c-green', 'One model', 'the same words') + B(14, 141, 100, 50, 'c-neutral', 'Experts') + B(366, 141, 100, 50, 'c-neutral', 'Code') + arrow(118, 166, 166, 166, { both: 1 }) + arrow(314, 166, 362, 166, { both: 1 }),
      'Above, the two drift apart and nobody notices. Below, what you learn on one side reaches the other.'),
    'when-ddd': pic(240, 'What a change costs, as the rules grow',
      arrow(50, 200, 460, 200) + arrow(50, 200, 50, 20) + small(400, 222, 'number of rules') + small(56, 28, 'cost of a change', 'start') +
      '<path class="fa" d="M50,190 C200,184 320,150 380,34" fill="none"/><path class="fa fdash" d="M50,140 C200,130 340,122 450,108" fill="none"/>' +
      T(392, 44, 'simple style', { a: 'start', cls: 'fbold' }) + T(376, 134, 'domain model', { a: 'start', cls: 'fbold' }) + small(120, 218, 'a contact list') + small(300, 218, 'a bank'),
      'A sketch and not a measurement. For few rules, the simple style is the better choice.'),

    /* ---- Strategic design ---- */
    'ubiquitous-language': pic(200, 'With translators, and without',
      B(14, 24, 120, 50, 'c-green', '“reject”', 'the engineer') + arrow(134, 49, 176, 49) + B(180, 24, 120, 50, 'c-amber', '“remove”', 'the analyst') + arrow(300, 49, 342, 49) + B(346, 24, 120, 50, 'c-rose', 'Delete()', 'the code') +
      line(14, 100, 466, 100, 1) + B(14, 124, 120, 50, 'c-green', '“reject”', 'the engineer') + arrow(134, 149, 342, 149, { label: 'the same word' }) + B(346, 124, 120, 50, 'c-green', 'Reject()', 'the code'),
      'A rejected cause must stay on record. In the first row, this was lost on the way.'),
    subdomains: pic(210, 'Where your best work goes',
      B(14, 20, 220, 170, 'c-green', 'Core', 'why people choose you') + B(250, 20, 120, 170, 'c-blue', 'Supporting', 'needed, and simple') + B(386, 20, 80, 170, 'c-neutral', 'Generic', 'buy it'),
      'The width is the attention that a part deserves. It isn’t the amount of code.'),
    'context-ownership': pic(200, 'One owner, and safe copies',
      B(14, 56, 190, 78, 'c-green', 'Diagnostics', 'decides: the cause is FV-104') + B(276, 56, 190, 78, 'c-blue', 'Compliance', 'has a copy to read') + arrow(204, 80, 272, 80, { label: 'tells', ly: 72 }) +
      '<path class="fa fdash" d="M276,116 L204,116" fill="none"/>' + cross(240, 116) + small(240, 146, 'corrects it'),
      'If the copy is wrong, Compliance asks the owner. It doesn’t repair the fact itself.'),
    'schema-or-context': pic(230, 'A shelf for tables, and a border of meaning',
      frame(14, 14, 200, 200, 'c-neutral', 'Schema') + B(44, 52, 140, 36, 'c-blue', 'table') + B(44, 98, 140, 36, 'c-blue', 'table') + B(44, 144, 140, 36, 'c-blue', 'table') + small(114, 202, 'sorts names') +
      frame(266, 14, 200, 200, 'c-violet', 'Bounded context') + B(290, 52, 152, 30, 'c-amber', 'words') + B(290, 88, 152, 30, 'c-green', 'rules') + B(290, 124, 152, 30, 'c-green', 'people who decide') + B(290, 160, 152, 30, 'c-blue', 'code, some tables') + small(366, 207, 'keeps a meaning'),
      'Tables appear on both sides. That is why the two are so easily confused.'),

    /* ---- Tactical design ---- */
    'value-objects': pic(180, 'A number learns what it means',
      B(14, 54, 150, 68, 'c-rose', '87', 'percent? points?') + arrow(164, 88, 246, 88, { label: 'gets a name' }) + B(250, 34, 216, 108, 'c-green', 'ConfidenceScore: 87%', 'always from 0 to 100'),
      'A number accepts everything. A type with a name refuses what makes no sense.'),
    entities: pic(200, 'Everything changes, and one thing stays',
      B(14, 30, 134, 64, 'c-blue', 'in building A', 'old seal') + B(173, 30, 134, 64, 'c-blue', 'in building A', 'new seal') + B(332, 30, 134, 64, 'c-blue', 'in building B', 'new seal, new color') +
      arrow(148, 62, 170, 62) + arrow(307, 62, 329, 62) + B(14, 130, 452, 44, 'c-green', 'the same pump, with the same number') + line(81, 94, 81, 130, 1) + line(240, 94, 240, 130, 1) + line(399, 94, 399, 130, 1),
      'The green line is the identity. The question of this lesson: what exactly does it follow?'),
    invariants: pic(230, 'Four doors, one rule',
      ['Pay', 'Lower the credit', 'Charge a fee', 'Nightly import'].map((t, i) => B(14, 16 + i * 50, 140, 38, 'c-neutral', t) + arrow(154, 35 + i * 50, 236, 82 + i * 20)).join('') +
      B(240, 46, 226, 132, 'c-blue', '') + T(353, 72, 'Account', { cls: 'fbold' }) + B(262, 88, 182, 64, 'c-green', 'the rule', 'stay within the credit'),
      'If each door checks for itself, one will forget it. If the account checks, no door can.'),
    'aggregate-roots': pic(230, 'One entrance for the whole group',
      B(190, 14, 276, 200, 'c-blue', '', null, { dash: 1 }) + T(262, 198, 'one aggregate', { cls: 'fbold' }) + B(214, 92, 90, 54, 'c-green', 'Case', 'the root') + B(352, 46, 94, 40, 'c-neutral', 'Hypothesis') + B(352, 100, 94, 40, 'c-neutral', 'Evidence') + B(352, 154, 94, 40, 'c-neutral', 'Verdict') +
      arrow(304, 110, 348, 68) + arrow(304, 119, 348, 119) + arrow(304, 128, 348, 172) + B(14, 92, 110, 54, 'c-amber', 'Everybody', 'screens, imports') + arrow(124, 119, 210, 119) +
      '<path class="fa fdash" d="M69,92 C80,20 250,20 346,58" fill="none"/>' + cross(103, 51),
      'The way over the wall is shorter. It also goes past every rule.'),
    'domain-events': pic(220, 'Say it once, and let others listen',
      B(14, 82, 110, 54, 'c-green', 'Case', 'closes') + arrow(124, 109, 166, 109) + B(170, 82, 136, 54, 'c-amber', '“Case closed”', 'it has happened') +
      B(356, 20, 110, 44, 'c-blue', 'Audit trail') + B(356, 88, 110, 44, 'c-blue', 'Deadline') + B(356, 156, 110, 44, 'c-blue', 'Message') + arrow(306, 98, 352, 44) + arrow(306, 109, 352, 109) + arrow(306, 120, 352, 176),
      'The case doesn’t know who is on the right. A fourth listener changes nothing on the left.'),
    factories: pic(200, 'Half finished, or whole',
      B(14, 22, 120, 54, 'c-rose', 'empty', 'unit 0, year 1') + arrow(134, 49, 176, 49) + B(180, 22, 120, 54, 'c-rose', 'half filled', 'anybody can use it') + arrow(300, 49, 342, 49) + B(346, 22, 120, 54, 'c-neutral', 'ready', 'perhaps') +
      line(14, 100, 466, 100, 1) + B(14, 124, 120, 54, 'c-blue', 'all it needs') + arrow(134, 151, 342, 151, { label: 'one step, or a clear no' }) + B(346, 124, 120, 54, 'c-green', 'ready', 'always'),
      'In the second row, there is no moment in which something half finished exists.'),
    repositories: pic(200, 'Ask for a case, get the whole case',
      B(14, 70, 100, 54, 'c-amber', 'Use case') + arrow(114, 86, 186, 86, { label: 'case 12?' }) + '<path class="fa" d="M190,110 L118,110" fill="none" marker-end="url(#@ah)"/>' + small(152, 128, 'all of it') +
      B(190, 60, 120, 74, 'c-green', 'Repository', 'a shelf of cases') + line(330, 14, 330, 186, 1) + [0, 1, 2].map(i => B(362, 28 + i * 52, 104, 40, 'c-blue', 'table')).join('') + arrow(310, 97, 358, 97),
      'Behind the dashed line are tables. The use case never sees them.'),

    /* ---- Seeing the whole ---- */
    'design-smells': pic(236, 'Three complaints, one illness',
      B(14, 20, 140, 54, 'c-rose', 'rigid', 'takes three weeks') + B(170, 20, 140, 54, 'c-rose', 'fragile', 'breaks elsewhere') + B(326, 20, 140, 54, 'c-rose', 'opaque', 'nobody gets it') +
      arrow(220, 150, 96, 80) + arrow(240, 150, 240, 80) + arrow(260, 150, 384, 80) + B(120, 154, 240, 60, 'c-violet', 'one class, two meanings', 'the cause, seldom visible'),
      'You notice what is above. The cure begins below.'),
    agreements: pic(206, 'A yes belongs to something',
      B(14, 24, 130, 54, 'c-violet', 'Daphne', 'says yes') + arrow(144, 51, 186, 51) + B(190, 24, 130, 54, 'c-green', 'Offers no. 3', 'sword for 500') +
      B(364, 128, 102, 54, 'c-amber', 'Nikos', 'types 50') + arrow(364, 155, 324, 155) + B(190, 128, 130, 54, 'c-rose', 'Offers no. 4', 'sword for 50') + arrow(255, 78, 255, 124) + arrow(104, 78, 186, 142, { dash: 1 }) + cross(140, 106),
      'Her yes was for number 3. It doesn’t move on to number 4 by itself.'),
    'messy-system': pic(250, 'One word, five people',
      B(170, 98, 140, 54, 'c-amber', '“employee”', '84 columns') + B(14, 14, 140, 50, 'c-green', 'Eleni', 'has a contract') + B(326, 14, 140, 50, 'c-green', 'Markos', 'must be paid') + B(14, 100, 130, 50, 'c-green', 'Despina', 'can sail') + B(336, 100, 130, 50, 'c-green', 'Stavros', 'is a member') + B(170, 186, 140, 50, 'c-green', 'Katerina', 'was on board') +
      arrow(124, 66, 184, 96) + arrow(356, 66, 296, 96) + arrow(144, 125, 168, 125) + arrow(336, 125, 312, 125) + arrow(240, 186, 240, 154),
      'Each of them is right. Where are the borders?'),
    'vague-request': pic(196, 'What was said, and what is behind it',
      B(14, 20, 200, 60, 'c-amber', '“Seats, microservices!”', 'two sentences') + B(266, 20, 200, 60, 'c-rose', 'A drawing at once', 'the wrong system') + arrow(214, 50, 262, 50, { dash: 1 }) +
      arrow(114, 80, 114, 120) + B(14, 124, 200, 60, 'c-violet', '“Tell me about August.”', '31 guests in the wind') + arrow(214, 154, 262, 154) + B(266, 124, 200, 60, 'c-green', 'One honest page', 'with what is still open'),
      'The short way is above. The lesson takes the other one.'),
    'own-system': pic(196, 'Nine questions, one page',
      ['Purpose', 'Pain', 'Words', 'Core', 'Borders', 'People', 'Rules', 'Time', 'First step'].map((t, i) => B(14 + (i % 3) * 156, 14 + Math.floor(i / 3) * 58, 140, 44, i < 2 ? 'c-amber' : i < 6 ? 'c-violet' : i < 8 ? 'c-green' : 'c-blue', `${i + 1} ${t}`)).join(''),
      'First the reason, then the borders, then the rules, and at the end one small step.'),

    /* ---- Technical design ---- */
    'application-services': pic(170, 'Four steps, and no rule of its own',
      [['Load', 'the case'], ['Ask', 'it decides'], ['Save', 'all or nothing'], ['Tell', 'the others']].map(([t, s], i) => B(14 + i * 118, 50, 98, 60, i === 1 ? 'c-green' : 'c-blue', t, s) + (i < 3 ? arrow(112 + i * 118, 80, 130 + i * 118, 80) : '')).join(''),
      'Only in the green step, a rule of the business is decided, and not by this class.'),
    concurrency: pic(230, 'Two people, one case',
      T(60, 52, 'Ioanna', { cls: 'fbold' }) + T(60, 172, 'Petros', { cls: 'fbold' }) + B(110, 26, 100, 44, 'c-neutral', 'reads', 'version 4') + arrow(210, 48, 246, 48) + B(250, 26, 100, 44, 'c-green', 'saves', 'now version 5') +
      B(110, 146, 100, 44, 'c-neutral', 'reads', 'version 4') + arrow(210, 168, 362, 168) + B(366, 146, 100, 44, 'c-rose', 'saves', '4 is too old') + arrow(110, 108, 466, 108) + small(446, 100, 'time'),
      'Without the number, Petros would overwrite something that he has never seen.'),
    'read-models': pic(220, 'To change, or only to look',
      B(14, 26, 110, 54, 'c-amber', 'Change', '“close it”') + arrow(124, 53, 186, 53) + B(190, 26, 120, 54, 'c-green', 'Model', 'checks the rules') + arrow(310, 53, 366, 86) +
      B(14, 140, 110, 54, 'c-amber', 'Look', '“show the list”') + B(190, 140, 120, 54, 'c-blue', 'Simple list', 'for one screen') + arrow(186, 167, 128, 167) + arrow(366, 134, 314, 162) + B(370, 74, 96, 72, 'c-neutral', 'Data'),
      'Looking breaks no rule, so it doesn’t have to pass by the guard.'),
    'integration-events': pic(200, 'Inside freely, outside with a contract',
      frame(14, 14, 290, 170, 'c-violet', 'Diagnostics') + B(34, 74, 116, 54, 'c-green', 'our own event', 'may change') + arrow(150, 101, 186, 101) + B(190, 74, 96, 54, 'c-amber', 'translate') + arrow(286, 101, 352, 101) + B(356, 74, 110, 54, 'c-blue', 'message', 'a promise') + small(411, 150, 'to Compliance'),
      'Rename what you like on the left. The message on the right stays as it was agreed.'),
    outbox: pic(200, 'Saved together, sent later',
      frame(14, 14, 230, 170, 'c-green', 'one save: both or neither') + B(34, 52, 190, 46, 'c-neutral', 'the closed case') + B(34, 118, 190, 46, 'c-amber', 'a letter in the outbox') + arrow(224, 141, 352, 141, { label: 'tries until it works', lx: 300, ly: 130 }) + B(356, 114, 110, 54, 'c-blue', 'Compliance'),
      'If the power fails in between, the letter still lies in the outbox.'),
    inbox: pic(210, 'The same message, twice',
      B(14, 26, 116, 50, 'c-amber', 'message 71') + B(14, 130, 116, 50, 'c-amber', 'message 71', 'again') + arrow(130, 51, 176, 88) + arrow(130, 155, 176, 118) + B(180, 72, 120, 62, 'c-violet', 'Do I know it?', 'the inbox') +
      arrow(300, 88, 346, 51) + arrow(300, 118, 346, 155) + B(350, 26, 116, 50, 'c-green', 'no: handle it') + B(350, 130, 116, 50, 'c-neutral', 'yes: all right', 'nothing happens'),
      'The sender may repeat itself as often as it likes.'),
    'eventual-consistency': pic(190, 'For a moment, both are right',
      T(72, 50, 'Diagnostics', { cls: 'fbold' }) + T(72, 130, 'Start page', { cls: 'fbold' }) + B(130, 26, 110, 40, 'c-blue', 'open') + B(240, 26, 226, 40, 'c-green', 'closed') + B(130, 106, 170, 40, 'c-blue', 'open') + B(300, 106, 166, 40, 'c-green', 'closed') +
      line(240, 66, 240, 166, 1) + line(300, 66, 300, 106, 1) + line(300, 146, 300, 166, 1) + small(270, 180, 'how long?') + arrow(330, 176, 466, 176) + small(446, 168, 'time'),
      'The gap between the two dashed lines is a decision of the business.'),
    'event-sourcing': pic(210, 'What happened, and how things are',
      ['opened', 'pump suspected', 'pump rejected', 'closed: FV-104'].map((t, i) => B(14, 14 + i * 47, 180, 38, 'c-amber', t)).join('') + arrow(194, 104, 302, 104, { label: 'add up' }) + B(306, 70, 160, 68, 'c-green', 'closed, FV-104', 'how things are now'),
      'From the left you can calculate the right. The other way is impossible.'),
    'modular-monolith': pic(270, 'Two switches, four systems',
      T(210, 24, 'one program', { cls: 'fbold' }) + T(382, 24, 'many programs', { cls: 'fbold' }) + T(62, 86, 'no borders', { cls: 'fbold' }) + T(62, 196, 'clear borders', { cls: 'fbold' }) +
      B(130, 40, 160, 92, 'c-rose', 'a mess') + B(302, 40, 160, 92, 'c-rose', 'the same mess', 'with a network') + B(130, 150, 160, 92, 'c-green', 'modular monolith') + B(302, 150, 160, 92, 'c-blue', 'services', 'if you need them'),
      'Moving to the right doesn’t bring you down. The borders are a decision of their own.'),
    'context-to-service': pic(200, 'One part moves out',
      frame(14, 14, 250, 170, 'c-neutral', 'one program') + B(34, 52, 100, 50, 'c-violet', 'Plant') + B(144, 52, 100, 50, 'c-violet', 'Alarms') + B(34, 116, 100, 50, 'c-violet', 'Diagnostics') + B(144, 116, 100, 50, 'c-neutral', '', null, { dash: 1 }) +
      arrow(244, 141, 342, 141, { label: 'for a reason', lx: 306, ly: 130 }) + B(346, 112, 120, 58, 'c-violet', 'Compliance', 'on its own'),
      'The border was there before the move. Only what is delivered together has changed.'),
    'stay-or-split': pic(210, 'First the pain, then the price',
      B(14, 70, 120, 60, 'c-amber', 'What hurts?', 'name it') + arrow(134, 100, 170, 100) + B(174, 70, 134, 60, 'c-blue', 'Cheapest cure', 'try this first') + arrow(308, 88, 350, 54) + arrow(308, 112, 350, 150) +
      B(354, 22, 112, 60, 'c-green', 'It is gone', 'stay') + B(354, 126, 112, 60, 'c-violet', 'It still hurts', 'consider a split'),
      'If you end at the green box, that is a success and not a missed chance.')
  };
})();
