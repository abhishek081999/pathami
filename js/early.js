// Runs before the first paint, so a saved dark theme does not flash white.
try { var s = JSON.parse(localStorage.getItem('pathami.v1')); if (s && s.set) document.documentElement.dataset.theme = s.set.theme; } catch (e) { /* first visit */ }
