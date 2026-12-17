/* Tune → Pages → Latest changes: the app pages changed most recently, newest first — Tune shows the first 5 (owner, 2026-12-16).
   When you change an app page, put it at the top here in the same commit (and drop what falls past 5).
   page: an id from devmode/data/pages.js · state: the en name of one of its states (optional) · date: 'YYYY-MM-DD' · note: a few words on what changed */
window.APP_LATEST = [
  { page: 'choose', date: '2026-12-17', note: 'A welcome envelope on top; the Plus vs Express comparison' },
  { page: 'bill-upload', date: '2026-12-16', note: 'No kind chosen: a red line under What kind of bill, not a banner' },
  { page: 'plus-upload', state: 'After bills were sent back', date: '2026-12-16', note: 'A checklist row per kind, what to check, why bills were sent back' },
  { page: 'bills', state: 'Express · Plus pitch (no bills yet)', date: '2026-12-16', note: 'Bills sent back: Upload a bill opens the Plus bills page' },
  { page: 'home', state: 'Plus · bills sent back', date: '2026-12-16', note: 'Express card and a one-time strip to Bills' },
];
