// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Oroshi-zz
/* ================================================================
   FORGE 90 — progression ladders (bodyweight step progressions)

   A ladder is one movement trained through ten steps, from very easy to very hard.
   You stay on a step until you meet its progression standard, then move up. That
   is a different model from the weekly variation rotation, so ladder slots skip
   the rotation entirely: a session always serves the step you are on now.

   Each step has three standards (beginner, intermediate, progression), each a
   number of sets of a number of reps (or seconds, for holds). They start empty
   and are filled in by the user on the Ladders page, so the app ships no one
   else's numbers. The current step per ladder is a dated history, so earlier
   sessions keep showing the step they were done on.
   ================================================================ */
const LADDER_LEVELS = ['beginner', 'intermediate', 'progression'];
const LADDER_STEPS = 10;
const LADDERS = {
  lad_push: { label: 'Push-up ladder', short: 'Push-ups', group: 'Chest', primary: ['chest'], secondary: ['frontDelt', 'triceps'], equip: 'Bodyweight + wall, bench or a low ledge',
    steps: ['Wall Push-Up', 'Incline Push-Up', 'Kneeling Push-Up', 'Half Push-Up', 'Full Push-Up', 'Close Push-Up', 'Uneven Push-Up', 'Half One-Arm Push-Up', 'Lever Push-Up', 'One-Arm Push-Up'] },
  lad_squat: { label: 'Squat ladder', short: 'Squats', group: 'Quads', primary: ['quads'], secondary: ['glutes', 'hamstrings', 'adductors'], equip: 'Bodyweight + something to hold or step on',
    steps: ['Shoulderstand Squat', 'Jackknife Squat', 'Supported Squat', 'Half Squat', 'Full Squat', 'Close Squat', 'Uneven Squat', 'Half One-Leg Squat', 'Assisted One-Leg Squat', 'One-Leg Squat'] },
  lad_pull: { label: 'Pull-up ladder', short: 'Pull-ups', group: 'Back', primary: ['lats'], secondary: ['biceps', 'upperBack', 'forearms'], equip: 'Pull-up bar, a sturdy table or door frame',
    steps: ['Vertical Pull', 'Horizontal Pull', 'Jackknife Pull-Up', 'Half Pull-Up', 'Full Pull-Up', 'Close Pull-Up', 'Uneven Pull-Up', 'Half One-Arm Pull-Up', 'Assisted One-Arm Pull-Up', 'One-Arm Pull-Up'] },
  lad_legraise: { label: 'Leg raise ladder', short: 'Leg raises', group: 'Core', primary: ['abs'], secondary: ['obliques'], equip: 'Floor or mat, then a pull-up bar',
    steps: ['Knee Tuck', 'Flat Knee Raise', 'Flat Bent Leg Raise', 'Flat Frog Raise', 'Flat Straight Leg Raise', 'Hanging Knee Raise', 'Hanging Bent Leg Raise', 'Hanging Frog Raise', 'Partial Straight Leg Raise', 'Hanging Straight Leg Raise'] },
  lad_bridge: { label: 'Bridge ladder', short: 'Bridges', group: 'Glutes', primary: ['lowerBack', 'glutes'], secondary: ['hamstrings'], equip: 'Floor or mat, a bench, then a wall',
    steps: ['Short Bridge', 'Straight Bridge', 'Angled Bridge', 'Head Bridge', 'Half Bridge', 'Full Bridge', 'Wall Walking Bridge (Down)', 'Wall Walking Bridge (Up)', 'Closing Bridge', 'Stand-to-Stand Bridge'] },
  lad_hspu: { label: 'Handstand push-up ladder', short: 'Handstand push-ups', group: 'Shoulders', primary: ['frontDelt'], secondary: ['sideDelt', 'triceps', 'traps'], equip: 'Wall and floor space',
    steps: ['Wall Headstand', 'Crow Stand', 'Wall Handstand', 'Half Handstand Push-Up', 'Handstand Push-Up', 'Close Handstand Push-Up', 'Uneven Handstand Push-Up', 'Half One-Arm Handstand Push-Up', 'Lever Handstand Push-Up', 'One-Arm Handstand Push-Up'],
    holds: [1, 2, 3] }
};
/* Muscles per step, where a step works the body differently from its ladder's default: a plank
   brings the core in, one-limb steps add the obliques, hanging steps add the grip and lats, and the
   handstand ladder moves from neck and shoulder holds to pressing. [primary, secondary] by step. */
const LADDER_MUSCLES = {
  lad_push: { 1: [['chest'], ['frontDelt', 'triceps']], 2: [['chest'], ['frontDelt', 'triceps']], 3: [['chest'], ['frontDelt', 'triceps', 'abs']],
    4: [['chest'], ['frontDelt', 'triceps', 'abs']], 5: [['chest'], ['frontDelt', 'triceps', 'abs']], 6: [['chest', 'triceps'], ['frontDelt', 'abs']],
    7: [['chest', 'triceps'], ['frontDelt', 'abs', 'obliques']], 8: [['chest', 'triceps'], ['frontDelt', 'abs', 'obliques']],
    9: [['chest', 'triceps'], ['frontDelt', 'abs', 'obliques']], 10: [['chest', 'triceps'], ['frontDelt', 'abs', 'obliques']] },
  lad_squat: { 1: [['quads', 'glutes'], ['hamstrings', 'abs']], 2: [['quads', 'glutes'], ['hamstrings']], 3: [['quads', 'glutes'], ['hamstrings']],
    4: [['quads'], ['glutes', 'hamstrings']], 5: [['quads', 'glutes'], ['hamstrings', 'adductors', 'calves']], 6: [['quads', 'glutes'], ['hamstrings', 'calves']],
    7: [['quads', 'glutes'], ['hamstrings', 'adductors', 'calves']], 8: [['quads', 'glutes'], ['hamstrings', 'adductors', 'calves', 'abs']],
    9: [['quads', 'glutes'], ['hamstrings', 'adductors', 'calves', 'abs']], 10: [['quads', 'glutes'], ['hamstrings', 'adductors', 'calves', 'abs']] },
  lad_pull: { 1: [['lats', 'biceps'], ['upperBack', 'forearms']], 2: [['upperBack', 'lats'], ['biceps', 'rearDelt', 'forearms']],
    3: [['lats'], ['biceps', 'upperBack', 'forearms']], 4: [['lats'], ['biceps', 'upperBack', 'forearms']], 5: [['lats'], ['biceps', 'upperBack', 'forearms']],
    6: [['lats', 'biceps'], ['upperBack', 'forearms']], 7: [['lats', 'biceps'], ['upperBack', 'forearms', 'obliques']],
    8: [['lats', 'biceps'], ['upperBack', 'forearms', 'obliques']], 9: [['lats', 'biceps'], ['upperBack', 'forearms', 'obliques']],
    10: [['lats', 'biceps'], ['upperBack', 'forearms', 'obliques', 'abs']] },
  lad_legraise: { 1: [['abs'], []], 2: [['abs'], ['obliques']], 3: [['abs'], ['obliques']], 4: [['abs'], ['obliques', 'quads']], 5: [['abs'], ['obliques', 'quads']],
    6: [['abs'], ['obliques', 'forearms', 'lats']], 7: [['abs'], ['obliques', 'forearms', 'lats']], 8: [['abs'], ['obliques', 'forearms', 'lats', 'quads']],
    9: [['abs'], ['obliques', 'forearms', 'lats', 'quads']], 10: [['abs'], ['obliques', 'forearms', 'lats', 'quads']] },
  lad_bridge: { 1: [['glutes', 'hamstrings'], ['lowerBack']], 2: [['hamstrings', 'glutes'], ['lowerBack', 'triceps']], 3: [['glutes', 'lowerBack'], ['hamstrings', 'triceps']],
    4: [['lowerBack', 'glutes'], ['hamstrings', 'traps']], 5: [['lowerBack', 'glutes'], ['hamstrings', 'quads']],
    6: [['lowerBack', 'glutes'], ['hamstrings', 'quads', 'triceps', 'frontDelt']], 7: [['lowerBack', 'glutes'], ['hamstrings', 'quads', 'triceps', 'frontDelt']],
    8: [['lowerBack', 'glutes'], ['hamstrings', 'quads', 'triceps', 'frontDelt']], 9: [['lowerBack', 'glutes', 'quads'], ['hamstrings', 'abs']],
    10: [['lowerBack', 'glutes', 'quads'], ['hamstrings', 'abs', 'calves']] },
  lad_hspu: { 1: [['traps', 'frontDelt'], ['abs', 'upperBack']], 2: [['frontDelt', 'triceps'], ['abs', 'forearms', 'chest']], 3: [['frontDelt', 'traps'], ['triceps', 'abs', 'forearms']],
    4: [['frontDelt', 'triceps'], ['sideDelt', 'traps']], 5: [['frontDelt', 'triceps'], ['sideDelt', 'traps', 'upperBack']], 6: [['frontDelt', 'triceps'], ['sideDelt', 'traps']],
    7: [['frontDelt', 'triceps'], ['sideDelt', 'traps', 'obliques']], 8: [['frontDelt', 'triceps'], ['sideDelt', 'traps', 'obliques', 'abs']],
    9: [['frontDelt', 'triceps'], ['sideDelt', 'traps', 'obliques', 'abs']], 10: [['frontDelt', 'triceps'], ['sideDelt', 'traps', 'obliques', 'abs']] }
};
Object.entries(LADDERS).forEach(([slot, L]) => {
  const ids = L.steps.map((name, k) => {
    const id = slot + '_' + (k + 1);
    const mus = (LADDER_MUSCLES[slot] || {})[k + 1] || [L.primary, L.secondary];
    E(id, name, L.group, L.equip, mus[0].slice(), mus[1].slice(), true, [], [], '');
    Object.assign(EX[id], { bw: true, ladder: slot, step: k + 1, hold: (L.holds || []).includes(k + 1) });
    return id;
  });
  SLOTS[slot] = { label: L.label, group: L.group, vars: ids, ladder: true };
});

/* Three sessions in a rolling order across your training days, two ladders each, so every
   movement is trained once per three sessions whatever your number of training days is. */
TEMPLATES.LA = { name: 'Ladders A — Push-ups & leg raises', short: 'Ladders A', kind: 'push', phase: 6, icon: 'upper', ladder: true,
  focus: 'Your current push-up and leg raise steps.',
  rows: [['lad_push', 'L', 2, '10', 120, 0], ['lad_legraise', 'L', 2, '10', 90, 0]] };
TEMPLATES.LB = { name: 'Ladders B — Pull-ups & squats', short: 'Ladders B', kind: 'pull', phase: 6, icon: 'pull', ladder: true,
  focus: 'Your current pull-up and squat steps.',
  rows: [['lad_pull', 'L', 2, '10', 120, 0], ['lad_squat', 'L', 2, '10', 120, 0]] };
TEMPLATES.LC = { name: 'Ladders C — Handstands & bridges', short: 'Ladders C', kind: 'legs', phase: 6, icon: 'lower', ladder: true,
  focus: 'Your current handstand push-up and bridge steps.',
  rows: [['lad_hspu', 'L', 2, '10', 120, 0], ['lad_bridge', 'L', 2, '10', 90, 0]] };
const LADDER_PHASE = { key: 'ladder', n: 6, name: 'Ladders', seq: ['LA', 'LB', 'LC'], templates: ['LA', 'LB', 'LC'], cls: 'p2', dot: 'push',
  summary: 'Six bodyweight ladders. Each session trains your current step on two of them; you move up a step once you meet its progression standard.',
  legs: 'Every movement 1 of every 3 sessions' };

/* ---------- state ---------- */
const ladderOn = () => !!(typeof S !== 'undefined' && S && S.settings && S.settings.program === 'ladders');
const isLadderSlot = slot => !!(SLOTS[slot] && SLOTS[slot].ladder);
const ladderStepId = (slot, n) => slot + '_' + n;
/* S.ladder[slot] is a list of [fromDate, step], oldest first. */
function ladderStep(slot, date) {
  let n = 1; ((S.ladder || {})[slot] || []).forEach(([d, s]) => { if (!date || d <= date) n = s; });
  return Math.max(1, Math.min(LADDER_STEPS, +n || 1));
}
function setLadderStep(slot, n, from) {
  S.ladder = S.ladder || {};
  const h = (S.ladder[slot] || []).filter(([d]) => d < from);
  const before = h.length ? h[h.length - 1][1] : 1;
  if (+n !== before) h.push([from, +n]);
  if (h.length) S.ladder[slot] = h; else delete S.ladder[slot];
}
/* Standards as [[sets, reps] ×3]; only levels with both numbers count. Levels must be filled from
   the bottom up, so a gap ends the list. */
function ladderStd(exId) {
  const raw = (S.ladderStd || {})[exId] || []; const out = [];
  for (let l = 0; l < LADDER_LEVELS.length; l++) { const x = raw[l]; if (!x || !(+x[0] > 0) || !(+x[1] > 0)) break; out.push([+x[0], +x[1]]); }
  return out;
}
const stdTxt = (std, ex) => `${std[0]} × ${std[1]}${ex && ex.hold ? ' s' : ''}`;
/* How many standards a session met: a level counts when enough sets reached its reps. */
function ladderLevel(exId, sets) {
  const std = ladderStd(exId); let met = 0;
  for (let l = 0; l < std.length; l++) { const [ns, nr] = std[l]; if ((sets || []).filter(s => s && +s.r >= nr).length >= ns) met = l + 1; else break; }
  return met;
}
/* What to aim for today: the first standard the last session did not meet. */
function ladderTarget(exId, beforeDate) {
  const std = ladderStd(exId); if (!std.length) return null;
  const last = lastPerformance(exId, beforeDate); const met = last ? ladderLevel(exId, last.sets) : 0;
  const s = std[Math.min(met, std.length - 1)];
  return { sets: s[0], reps: String(s[1]) + (EX[exId] && EX[exId].hold ? ' s' : ''), met, of: std.length };
}
function ladderSuggestion(exId, beforeDate) {
  const ex = EX[exId]; const std = ladderStd(exId); const last = lastPerformance(exId, beforeDate);
  if (!std.length) return { text: `No standards for ${ex.name} yet. Add them on the Ladders page.`, last };
  if (!last) return { text: `First session on step ${ex.step}. Aim for the beginner standard, ${stdTxt(std[0], ex)}, with clean form.`, last };
  const met = ladderLevel(exId, last.sets);
  if (met >= LADDER_LEVELS.length) {
    const nx = EX[ladderStepId(ex.ladder, ex.step + 1)];
    if (!nx) return { text: 'You met the progression standard on the last step. Keep owning it.', last };
    return { text: `You met the progression standard last time. Ready for step ${ex.step + 1}: ${nx.name}.`, last, step: { slot: ex.ladder, n: ex.step + 1 } };
  }
  if (met >= std.length) return { text: `You met every standard entered so far. Add the next one on the Ladders page.`, last };
  return { text: `${met ? `Last time you met the ${LADDER_LEVELS[met - 1]} standard.` : 'Not at the beginner standard yet.'} Next: ${LADDER_LEVELS[met]}, ${stdTxt(std[met], ex)}.`, last };
}
/* How many set boxes to offer when logging: enough for the hardest standard on the step, so you
   can log the sets you actually did even when today's target asks for fewer. */
const ladderLogSets = (exId, sets) => Math.max(sets || 1, ...ladderStd(exId).map(s => s[0]));
const ladderUnit = exId => EX[exId] && EX[exId].hold ? 's' : 'reps';
/* A ladder row in a session: the step you are on that day, with sets and reps from its next standard. */
function ladderRow(inst, row, i, daySw) {
  const [slot, , sets, , rest, , note] = row;
  const date = inst.d || planWeekStart(inst.wk || 1);
  const n = ladderStep(slot, date); const planned = EX[ladderStepId(slot, n)];
  const ex = daySw[i] && EX[daySw[i]] ? EX[daySw[i]] : planned;
  const tg = ladderTarget(ex.id, date);
  return { i, slot, ex, planned, daySwap: ex !== planned, progSwap: null, type: 'L', styled: false,
    sets: tg ? tg.sets : sets, reps: tg ? tg.reps : (ex.hold ? 'max s' : 'max'), rest, note: note || '', rir: '—', vi: n - 1, nv: LADDER_STEPS, ladder: true };
}
