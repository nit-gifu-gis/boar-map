import assert from 'node:assert/strict';
import test from 'node:test';

import { checkDateError, checkNumberError, compareDate } from '../src/utils/validateData.ts';

test('checkDateError rejects empty and invalid dates regardless of allowFuture', () => {
  for (const invalid of ['', '   ', 'not-a-date']) {
    assert.equal(checkDateError(invalid), '日付が入力されていません。');
    assert.equal(checkDateError(invalid, { allowFuture: true }), '日付が入力されていません。');
  }
});

test('checkDateError rejects future dates by default and allows them with allowFuture', () => {
  const futureDate = '2099-12-31';
  assert.equal(checkDateError(futureDate), '未来の日付が入力されています。');
  assert.equal(checkDateError(futureDate, { allowFuture: true }), null);
});

test('checkDateError accepts past dates', () => {
  assert.equal(checkDateError('2020-01-15'), null);
  assert.equal(checkDateError('2020-01-15', { allowFuture: true }), null);
});

test('compareDate orders calendar dates correctly', () => {
  assert.equal(compareDate('2025-05-01', '2025-05-01'), 0);
  assert.equal(compareDate('2025-05-02', '2025-05-01'), 1);
  assert.equal(compareDate('2025-04-30', '2025-05-01'), -1);
});

test('checkNumberError validates empty and non-numeric strings', () => {
  assert.equal(checkNumberError(''), '入力されていません。');
  assert.equal(checkNumberError('abc'), '数値以外が入力されています。');
  assert.equal(checkNumberError('95'), null);
});
