// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Oroshi-zz
/* ================================================================
   FORGE 90 — Ladders page: program switch, current step per ladder,
   and the standards for every step
   ================================================================ */
const ladderUpBtn = sug => sug && sug.step ? ` <button type="button" class="btn sm primary" data-act="lad-up" data-slot="${sug.step.slot}" data-n="${sug.step.n}">${icon('trend')}Step up</button>` : '';

function ladderBannerHTML() {
  return ladderOn()
    ? `<div class="card" style="margin-bottom:16px"><div class="row wrap" style="gap:10px"><span class="pill acc">Ladder program on</span><span class="small sub" style="flex:1">Your sessions train six bodyweight ladders instead of the Push / Pull / Legs cycle below.</span><a class="btn sm primary" href="#/ladders">${icon('trend')}Open ladders</a></div></div>`
    : `<div class="card" style="margin-bottom:16px"><div class="row wrap" style="gap:10px"><span class="small sub" style="flex:1">Training with bodyweight step progressions? Switch to the ladder program.</span><a class="btn sm" href="#/ladders">${icon('trend')}Set up ladders</a></div></div>`;
}

function viewLadders() {
  const t = todayISO(); const on = ladderOn();
  const cards = Object.entries(LADDERS).map(([slot, L]) => {
    const cur = ladderStep(slot, null); const today = ladderStep(slot, t); const cx = EX[ladderStepId(slot, cur)];
    const raw = id => (S.ladderStd || {})[id] || [];
    const rows = L.steps.map((name, k) => {
      const id = ladderStepId(slot, k + 1); const ex = EX[id]; const r = raw(id);
      const inp = (l, j) => `<input class="inp num" type="number" min="0" max="999" inputmode="numeric" style="width:58px;height:30px;padding:0 6px" value="${r[l] && r[l][j] ? esc(r[l][j]) : ''}" placeholder="${j ? (ex.hold ? 'sec' : 'reps') : 'sets'}" data-input="lad-std" data-id="${id}" data-l="${l}" data-j="${j}" aria-label="${esc(name)} ${LADDER_LEVELS[l]} ${j ? (ex.hold ? 'seconds' : 'reps') : 'sets'}">`;
      return `<tr class="${k + 1 === cur ? 'on' : ''}"><td class="muted" style="font-weight:700">${k + 1}</td><td><b>${esc(name)}</b>${ex.hold ? ' <span class="pill">hold</span>' : ''}${k + 1 === cur ? ' <span class="pill acc">current</span>' : ''}</td>
        ${LADDER_LEVELS.map((_, l) => `<td style="white-space:nowrap">${inp(l, 0)} <span class="muted">×</span> ${inp(l, 1)}</td>`).join('')}</tr>`;
    }).join('');
    const hist = ((S.ladder || {})[slot] || []).slice().reverse().slice(0, 4).map(([d, n]) => `${fmtDate(d, { month: 'short', day: 'numeric' })}: step ${n}`).join(' · ');
    const opts = L.steps.map((name, k) => `<option value="${k + 1}" ${k + 1 === cur ? 'selected' : ''}>Step ${k + 1} · ${esc(name)}</option>`).join('');
    return `<section class="card" style="margin-bottom:16px"><div class="card-h"><h2>${esc(L.label)}</h2><span class="pill">${esc(L.group)}</span><div class="spacer"></div>
        <select class="inp" style="max-width:300px" data-input="lad-step" data-slot="${slot}" aria-label="Current step for ${esc(L.short)}">${opts}</select></div>
      <div class="small sub" style="margin:-6px 0 10px">${today === cur ? `Now on <b>step ${cur}: ${esc(cx.name)}</b>` : `Step ${today} today, <b>step ${cur}: ${esc(cx.name)}</b> from tomorrow`}${hist ? ` · history: ${hist}` : ''}</div>
      <div class="scroll-x"><table class="tbl"><thead><tr><th>Step</th><th>Exercise</th>${LADDER_LEVELS.map(l => `<th>${l[0].toUpperCase() + l.slice(1)} (sets × reps)</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>`;
  }).join('');
  return `<div class="page-head"><div class="t"><h1>Progression ladders</h1><p>Six bodyweight movements, ten steps each. Stay on a step until you meet its progression standard, then move up.</p></div>
      <button class="btn ${on ? '' : 'primary'}" data-act="lad-mode">${icon(on ? 'undo' : 'trend')}${on ? 'Back to the FORGE 90 program' : 'Use the ladder program'}</button></div>
    <div class="note" style="margin-bottom:16px">${icon('info')}<span>${on ? 'The ladder program is on. ' : ''}Each session trains your current step on two ladders, in a rolling A / B / C order across your training days. Sets and reps come from the next standard you haven't met yet. Enter the standards for each step below (sets × reps, or sets × seconds for holds). They save as you type. When a session meets the progression standard, the session shows a <b>Step up</b> button, which moves you up from tomorrow. You can also pick a step yourself from the list on each ladder.</span></div>
    ${cards}`;
}

Object.assign(ACT, {
  'lad-mode': () => {
    const on = ladderOn(); S.settings.program = on ? 'forge' : 'ladders';
    if (!on && !liftingOn()) { S.settings.styles = Object.assign({}, S.settings.styles, { strength: true }); }
    const from = maxISO(todayISO(), S.settings.startDate); rescheduleWorkouts(from); saveState(); render();
    toast(on ? `Back on the FORGE 90 program from ${fmtDate(from)}` : `Ladder program on from ${fmtDate(from)}`);
  },
  'lad-up': el => {
    const slot = el.dataset.slot, n = +el.dataset.n; if (!LADDERS[slot] || !EX[ladderStepId(slot, n)]) return;
    const from = addDays(todayISO(), 1);
    if (ladderStep(slot, from) >= n) { toast(`Already on step ${ladderStep(slot, from)} from tomorrow`); return; }
    setLadderStep(slot, n, from); saveState(); render();
    toast(`${LADDERS[slot].short}: step ${n}, ${EX[ladderStepId(slot, n)].name}, from ${fmtDate(from)}`);
  }
});
document.addEventListener('change', e => {
  const el = e.target; const k = el.dataset && el.dataset.input;
  if (k === 'lad-step') {
    const slot = el.dataset.slot, n = +el.value; setLadderStep(slot, n, todayISO()); saveState(); render();
    toast(`${LADDERS[slot].short}: now on step ${n}, ${EX[ladderStepId(slot, n)].name}`);
  } else if (k === 'lad-std') {
    S.ladderStd = S.ladderStd || {}; const id = el.dataset.id, l = +el.dataset.l, j = +el.dataset.j;
    const std = S.ladderStd[id] = (S.ladderStd[id] || []).slice();
    while (std.length <= l) std.push([0, 0]);
    std[l] = std[l].slice(); std[l][j] = Math.max(0, Math.round(+el.value || 0));
    while (std.length && !std[std.length - 1][0] && !std[std.length - 1][1]) std.pop();
    if (std.length) S.ladderStd[id] = std; else delete S.ladderStd[id];
    saveState();
  }
});
