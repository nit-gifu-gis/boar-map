import assert from 'node:assert/strict';
import test from 'node:test';

import {
  clearListReturnState,
  consumeReturnToListOrigin,
  isEditingFromList,
  markEditingFromList,
  prepareReturnToList,
} from '../src/utils/listReturn.ts';

const createMockWindow = () => {
  const store = new Map<string, string>();
  return {
    sessionStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    },
  };
};

test('listReturn lifecycle handles search and recent origins cleanly', () => {
  const originalWindow = globalThis.window;
  Object.defineProperty(globalThis, 'window', {
    value: createMockWindow(),
    configurable: true,
    writable: true,
  });

  try {
    assert.equal(isEditingFromList(), false);
    assert.equal(prepareReturnToList(), false);
    assert.equal(consumeReturnToListOrigin(), null);

    markEditingFromList('search');
    assert.equal(isEditingFromList(), true);
    assert.equal(consumeReturnToListOrigin(), null);

    assert.equal(prepareReturnToList(), true);
    assert.equal(isEditingFromList(), false);
    assert.equal(consumeReturnToListOrigin(), 'search');
    assert.equal(consumeReturnToListOrigin(), null);

    markEditingFromList('recent');
    assert.equal(prepareReturnToList(), true);
    assert.equal(consumeReturnToListOrigin(), 'recent');

    markEditingFromList('search');
    clearListReturnState();
    assert.equal(isEditingFromList(), false);
    assert.equal(prepareReturnToList(), false);
  } finally {
    Object.defineProperty(globalThis, 'window', {
      value: originalWindow,
      configurable: true,
      writable: true,
    });
  }
});

test('listReturn maintains compatibility with legacy 1/2 flags', () => {
  const originalWindow = globalThis.window;
  const mockWindow = createMockWindow();
  Object.defineProperty(globalThis, 'window', {
    value: mockWindow,
    configurable: true,
    writable: true,
  });

  try {
    mockWindow.sessionStorage.setItem('fromList', '1');
    assert.equal(isEditingFromList(), true);
    assert.equal(prepareReturnToList(), true);
    assert.equal(consumeReturnToListOrigin(), 'search');

    mockWindow.sessionStorage.setItem('fromList', '2');
    assert.equal(consumeReturnToListOrigin(), 'search');
  } finally {
    Object.defineProperty(globalThis, 'window', {
      value: originalWindow,
      configurable: true,
      writable: true,
    });
  }
});
