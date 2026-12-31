import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isJibieDisposal,
  normalizeIndividualId,
  validateIndividualId,
} from '../src/utils/jibieId.ts';

test('isJibieDisposal recognizes both current and legacy jibie labels', () => {
  assert.equal(isJibieDisposal('ジビエ業者渡し'), true);
  assert.equal(isJibieDisposal('利活用（ジビエ利用）'), true);
  assert.equal(isJibieDisposal('埋却'), false);
  assert.equal(isJibieDisposal(undefined), false);
});

test('normalizeIndividualId formats half-width, full-width, and hyphenless IDs consistently', () => {
  assert.equal(normalizeIndividualId(''), '');
  assert.equal(normalizeIndividualId('   '), '');
  assert.equal(normalizeIndividualId('A126001'), 'A126-001');
  assert.equal(normalizeIndividualId('a126-001'), 'A126-001');
  assert.equal(normalizeIndividualId('Ｂ１２６００１'), 'B126-001');
  assert.equal(normalizeIndividualId('mhg125－003'), 'MHG125-003');
});

test('validateIndividualId allows empty values for auto-assignment and rejects malformed input', () => {
  assert.equal(validateIndividualId(''), null);
  assert.equal(validateIndividualId('  '), null);
  assert.equal(validateIndividualId('A126-001'), null);
  assert.equal(validateIndividualId('B126001'), null);
  assert.equal(validateIndividualId('Ｂ１２６－００１'), null);

  assert.notEqual(validateIndividualId('123456'), null);
  assert.notEqual(validateIndividualId('A12'), null);
  assert.notEqual(validateIndividualId('A126-01'), null);
  assert.notEqual(validateIndividualId('A126@001'), null);
});
