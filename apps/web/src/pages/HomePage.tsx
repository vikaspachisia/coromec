import { Button, Stack, Text, Title } from '@mantine/core';
import { Document, useMedplum } from '@medplum/react';
import type { JSX } from 'react';
import { useNavigate } from 'react-router';

/** Placeholder for the "Today" screen (daily check-in), built in phase 5. */
export function HomePage(): JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();

  return (
    <Document width={560}>
      <Stack gap="md">
        <Title order={2}>Today</Title>
        <Text>You are signed in. Your check-ins will appear here.</Text>
        <Button
          variant="default"
          onClick={() => {
            medplum.signOut().catch(console.error);
            void navigate('/');
          }}
        >
          Sign out
        </Button>
      </Stack>
    </Document>
  );
}
