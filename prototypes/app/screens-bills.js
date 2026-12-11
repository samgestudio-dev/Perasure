/* PeraSure app — Bills: the bill manager tab and what hangs off it (spec docs/superpowers/specs/2026-12-11-bills-planner-design.md).
   The rules and sample bills are BD (bills-data.js); the PeraSure loan comes from CS.current. Pieces: shared/ps-ui/bills.js. */
(function () {
  'use strict';
  var R = window.React, PS = window.PS, APP = window.APP, BD = window.BD, CS = window.CS, h = R.createElement, T = APP.T;

  /* ---- the Bills tab ---- */
  APP.tabs.bills = function Bills() {
    APP.use();
    var head = { flat: true, title: 'Bills', right: [APP.tune()] };
    return h(PS.Screen, { colBottom: 120, className: 'app-bills', top: head }, h('p', { className: 'ps-t-body-md' }, 'Bills'));
  };
})();
