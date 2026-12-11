import { Title } from '@mantine/core';
import { SignInForm } from '@medplum/react';
import type { JSX } from 'react';
import { useNavigate } from 'react-router';

export function SignInPage(): JSX.Element {
  const navigate = useNavigate();
  return (
    <SignInForm
      clientId={import.meta.env.MEDPLUM_CLIENT_ID || undefined}
      onSuccess={() => void navigate('/')}
      onRegister={() => void navigate('/register')}
    >
      <Title order={2}>Sign in to Coromec</Title>
    </SignInForm>
  );
}
