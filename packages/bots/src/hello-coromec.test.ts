import { STUDY_ID_SYSTEM } from '@coromec/core';
import type { Bot, Patient, Reference } from '@medplum/fhirtypes';
import { MockClient } from '@medplum/mock';
import { expect, test } from 'vitest';
import { handler } from './hello-coromec';

const medplum = new MockClient();
const bot: Reference<Bot> = { reference: 'Bot/123' };

test('recognises a participant with a study ID', async () => {
  const input: Patient = { resourceType: 'Patient', identifier: [{ system: STUDY_ID_SYSTEM, value: 'CRM-TEST-0001' }] };
  const result = await handler(medplum, { bot, input, contentType: 'application/fhir+json', secrets: {} });
  expect(result).toEqual({ ok: true, resourceType: 'Patient', hasStudyId: true });
});

test('reports a participant without a study ID', async () => {
  const input: Patient = { resourceType: 'Patient' };
  const result = await handler(medplum, { bot, input, contentType: 'application/fhir+json', secrets: {} });
  expect(result.hasStudyId).toBe(false);
});
