/* PeraSure Dev Mode — scenarios: every way into every app page, drawn as UX steps (checked by tools/check-scenarios.mjs).
   window.DM_SCENARIOS = {
     groups:    [ { id, name: { zh, en } } ],
     scenarios: [ { id, group, title: { zh, en }, who: { zh, en }, goal: { zh, en },
                    steps: [ { id,                 unique inside the scenario
                               page,               a page id of devmode/data/pages.js
                               state,              that page's state `en` name; none = the default state (the first)
                               from,               id of an EARLIER step in this scenario; none = the step before it
                               action: { zh, en }, what the user does to get here (every step but the first)
                               notes: [ { kind: 'question' | 'dev', text: { zh, en } } ] } ] } ],
     unreachable: [ { page, state?, why: { zh, en } } ]   page states no user can reach on their own; state none = the default state
   }
   The first step of a scenario is its entry (no action). Two steps with the same `from` are a fork.
   Steps only reference pages and states that exist in pages.js: a new state goes into pages.js first. */
window.DM_SCENARIOS = { groups: [], scenarios: [], unreachable: [] };
