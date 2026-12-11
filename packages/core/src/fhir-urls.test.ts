import { describe, expect, test } from 'vitest';
import { CANONICAL_BASE, STUDY_ID_SYSTEM, questionnaireUrl } from './fhir-urls';

describe('fhir-urls', () => {
  test('study ID system sits under the canonical base', () => {
    expect(STUDY_ID_SYSTEM).toBe(`${CANONICAL_BASE}/sid/study-id`);
  });

  test('builds Questionnaire canonical URLs', () => {
    expect(questionnaireUrl('daily-symptoms')).toBe('https://coromec.org/fhir/Questionnaire/daily-symptoms');
  });

  test.each(['', 'Daily', 'daily_symptoms', '-daily', 'daily-', 'a/b'])('rejects "%s"', (name) => {
    expect(() => questionnaireUrl(name)).toThrow();
  });
});
