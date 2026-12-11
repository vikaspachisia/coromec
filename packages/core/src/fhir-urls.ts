/**
 * Canonical URLs and identifier systems for every FHIR resource Coromec defines.
 * Keep them here so Questionnaires, Bots and apps never spell a URL by hand.
 */

/** Base for Coromec's canonical resources (Questionnaire, ValueSet, CodeSystem, StructureDefinition). */
export const CANONICAL_BASE = 'https://coromec.org/fhir';

/** Identifier system for the participant's de-identified study ID (workflow step 1). */
export const STUDY_ID_SYSTEM = `${CANONICAL_BASE}/sid/study-id`;

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Canonical URL of a Coromec Questionnaire, for example `questionnaireUrl('daily-symptoms')`. */
export function questionnaireUrl(name: string): string {
  if (!SLUG.test(name)) {
    throw new Error(`Questionnaire name must be lowercase-hyphenated, got "${name}"`);
  }
  return `${CANONICAL_BASE}/Questionnaire/${name}`;
}
