import { STUDY_ID_SYSTEM } from '@coromec/core';
import type { BotEvent, MedplumClient } from '@medplum/core';
import type { Resource } from '@medplum/fhirtypes';

/**
 * Smoke-test Bot: proves the build and deploy pipeline end to end. Delete it once a real Bot is deployed.
 *
 * It reports only the resource type and whether a study ID is present. Bots must never log or return PHI.
 */
export async function handler(_medplum: MedplumClient, event: BotEvent<Resource>): Promise<HelloResult> {
  const input = event.input;
  const hasStudyId =
    input.resourceType === 'Patient' && (input.identifier ?? []).some((id) => id.system === STUDY_ID_SYSTEM);
  return { ok: true, resourceType: input.resourceType, hasStudyId };
}

export interface HelloResult {
  ok: true;
  resourceType: string;
  hasStudyId: boolean;
}
