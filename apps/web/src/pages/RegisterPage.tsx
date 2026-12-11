import { Alert, Title } from '@mantine/core';
import { Document, RegisterForm } from '@medplum/react';
import type { JSX } from 'react';
import { useNavigate } from 'react-router';

/**
 * Participant self-registration (workflow step 1). Needs MEDPLUM_PROJECT_ID and a Project with open patient
 * registration and a default patient AccessPolicy ("Medplum Project setup" item). Step S (consent) and the study ID
 * come with their own items.
 */
export function RegisterPage(): JSX.Element {
  const navigate = useNavigate();
  const projectId = import.meta.env.MEDPLUM_PROJECT_ID;

  if (!projectId) {
    return (
      <Document width={560}>
        <Alert color="yellow" title="Registration is not configured">
          Set MEDPLUM_PROJECT_ID in apps/web/.env (see docs/development-guide.md).
        </Alert>
      </Document>
    );
  }

  return (
    <RegisterForm
      type="patient"
      projectId={projectId}
      clientId={import.meta.env.MEDPLUM_CLIENT_ID || undefined}
      recaptchaSiteKey={import.meta.env.RECAPTCHA_SITE_KEY || undefined}
      onSuccess={() => void navigate('/')}
      onSignIn={() => void navigate('/signin')}
    >
      <Title order={2}>Join Coromec</Title>
    </RegisterForm>
  );
}
