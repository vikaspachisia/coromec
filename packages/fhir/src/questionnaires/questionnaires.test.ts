import { CANONICAL_BASE } from '@coromec/core';
import { describe, expect, test } from 'vitest';
import { questionnaires } from '.';

// Guards that hold for every Questionnaire, so each new form is checked as soon as it is added to the list.
describe('questionnaires', () => {
  test('canonical URLs are unique', () => {
    const urls = questionnaires.map((q) => q.url);
    expect(new Set(urls).size).toBe(urls.length);
  });

  test.each(questionnaires.map((q) => [q.url ?? '(no url)', q] as const))('%s is publishable', (_url, q) => {
    expect(q.url?.startsWith(`${CANONICAL_BASE}/Questionnaire/`)).toBe(true);
    expect(q.version).toBeTruthy();
    expect(q.status).toBeDefined();
  });
});
