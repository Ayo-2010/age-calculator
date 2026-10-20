(function () {
  'use strict';

  var birthEl = document.getElementById('birth');
  var compareEl = document.getElementById('compare');
  var todayBtn = document.getElementById('todayBtn');
  var calcBtn = document.getElementById('calcBtn');
  var resultEl = document.getElementById('result');
  var errorEl = document.getElementById('error');

  var els = {
    years: document.getElementById('ageYears'),
    months: document.getElementById('ageMonths'),
    days: document.getElementById('ageDays'),
    totalDays: document.getElementById('totalDays'),
    totalWeeks: document.getElementById('totalWeeks'),
    totalMonths: document.getElementById('totalMonths'),
    totalHours: document.getElementById('totalHours'),
    weekday: document.getElementById('weekday'),
    nextBirthday: document.getElementById('nextBirthday'),
    milestone: document.getElementById('milestone')
  };

  var MILESTONES = [18, 21, 30, 40, 50, 60, 70, 75, 80, 90, 100];

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function todayString() {
    var t = new Date();
    return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
  }

  function parseInput(value) {
    if (!value) return null;
    var parts = String(value).split('-');
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    var dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function daysBetween(a, b) {
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function addMonths(date, n) {
    var y = date.getFullYear();
    var m = date.getMonth() + n;
    var day = date.getDate();
    var last = new Date(y, m + 1, 0).getDate();
    return new Date(y, m, Math.min(day, last));
  }

  function addYears(date, n) {
    var y = date.getFullYear() + n;
    var m = date.getMonth();
    var day = date.getDate();
    var last = new Date(y, m + 1, 0).getDate();
    return new Date(y, m, Math.min(day, last));
  }

  function monthDiff(from, to) {
    var months = 0;
    var cursor = from;
    var guard = 0;
    while (guard < 6000) {
      var next = addMonths(cursor, 1);
      if (next.getTime() > to.getTime()) break;
      cursor = next;
      months += 1;
      guard += 1;
    }
    return { months: months, cursor: cursor };
  }

  function birthdayInYear(birth, year) {
    var m = birth.getMonth();
    var d = birth.getDate();
    if (m === 1 && d === 29) {
      var probe = new Date(year, 1, 29);
      if (probe.getMonth() !== 1) return new Date(year, 2, 1);
    }
    return new Date(year, m, d);
  }

  function nextBirthday(birth, from) {
    var cand = birthdayInYear(birth, from.getFullYear());
    if (cand.getTime() < from.getTime()) {
      cand = birthdayInYear(birth, from.getFullYear() + 1);
    }
    return cand;
  }

  function formatDate(date) {
    return date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function num(value) {
    return Number(value).toLocaleString('en-US');
  }

  function plural(count) {
    return count === 1 ? '' : 's';
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    resultEl.hidden = true;
  }

  function calculate() {
    if (!birthEl.value) {
      showError('Please enter a birth date first.');
      return;
    }

    var birth = parseInput(birthEl.value);
    if (!birth) {
      showError('That birth date is not a real calendar date.');
      return;
    }

    if (compareEl.value && !parseInput(compareEl.value)) {
      showError('That compare date is not a real calendar date.');
      return;
    }

    var targetRaw = parseInput(compareEl.value) || new Date();
    var target = new Date(targetRaw.getFullYear(), targetRaw.getMonth(), targetRaw.getDate());

    if (birth.getTime() > target.getTime()) {
      showError('The birth date is in the future. Pick a date on or before ' + formatDate(target) + '.');
      return;
    }

    var totalDays = daysBetween(birth, target);
    var md = monthDiff(birth, target);
    var years = Math.floor(md.months / 12);
    var months = md.months % 12;
    var days = daysBetween(md.cursor, target);

    els.years.textContent = num(years);
    els.months.textContent = num(months);
    els.days.textContent = num(days);
    els.totalDays.textContent = num(totalDays);
    els.totalWeeks.textContent = num(Math.floor(totalDays / 7));
    els.totalMonths.textContent = num(md.months);
    els.totalHours.textContent = num(totalDays * 24);
    els.weekday.textContent = birth.toLocaleDateString('en-GB', { weekday: 'long' });

    var nb = nextBirthday(birth, target);
    var nbDays = daysBetween(target, nb);
    if (nbDays === 0) {
      els.nextBirthday.textContent = 'Today. Happy birthday!';
    } else {
      els.nextBirthday.textContent = formatDate(nb) + ' · in ' + num(nbDays) + ' day' + plural(nbDays);
    }

    var milestoneText = '';
    for (var i = 0; i < MILESTONES.length; i++) {
      var age = MILESTONES[i];
      var date = addYears(birth, age);
      if (date.getTime() > target.getTime()) {
        var mDays = daysBetween(target, date);
        milestoneText = age + ' in ' + num(mDays) + ' day' + plural(mDays) + ' · ' + formatDate(date);
        break;
      }
    }
    els.milestone.textContent = milestoneText || 'Every milestone reached. Enjoy the day.';

    errorEl.hidden = true;
    resultEl.hidden = false;
  }

  calcBtn.addEventListener('click', calculate);

  todayBtn.addEventListener('click', function () {
    compareEl.value = todayString();
    if (birthEl.value) calculate();
  });

  [birthEl, compareEl].forEach(function (el) {
    el.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        calculate();
      }
    });
    el.addEventListener('change', function () {
      if (birthEl.value) calculate();
    });
  });

  compareEl.value = todayString();
})();
