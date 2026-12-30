import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGES, translate, allKeys } from '../js/i18n.js';
import { SERVICE_ITEMS } from '../js/sample-data.js';

// If I add a text in English and forget PT or FR, this test catches it.
test('every language has the same keys as English', () => {
  const english = allKeys('en').sort();
  for (const lang of Object.keys(LANGUAGES)) {
    assert.deepEqual(allKeys(lang).sort(), english, `missing or extra keys in "${lang}"`);
  }
});

test('every service item has a name in every language', () => {
  for (const lang of Object.keys(LANGUAGES)) {
    for (const item of SERVICE_ITEMS) {
      assert.notEqual(translate(lang, `item.${item.id}`), `item.${item.id}`, `${item.id} has no name in "${lang}"`);
    }
  }
});

test('placeholders are the same in every language', () => {
  const names = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  for (const key of allKeys('en')) {
    const english = names(translate('en', key));
    assert.equal(names(translate('pt', key)), english, `pt "${key}"`);
    assert.equal(names(translate('fr', key)), english, `fr "${key}"`);
  }
});

test('fills placeholders', () => {
  assert.equal(translate('pt', 'left.days', { n: 12 }), 'em 12 dias');
  assert.equal(translate('fr', 'left.daysLate', { n: 5 }), '5 jours de retard');
});

test('falls back to English, then to the key itself', () => {
  assert.equal(translate('de', 'status.ok'), 'OK');
  assert.equal(translate('pt', 'does.not.exist'), 'does.not.exist');
});
