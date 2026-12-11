import type { Questionnaire } from '@medplum/fhirtypes';

/**
 * Every Coromec Questionnaire, one per workflow step (S, 2–9). Each lives in its own file in this folder and is
 * added here. The publish script (project item "Questionnaires as code") uploads exactly this list.
 */
export const questionnaires: Questionnaire[] = [];
