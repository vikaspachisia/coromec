import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { Document } from '@medplum/react';
import type { JSX } from 'react';
import { Link } from 'react-router';

export function LandingPage(): JSX.Element {
  return (
    <Document width={560}>
      <Stack align="center" gap="md">
        <Title order={1}>Coromec</Title>
        <Text ta="center">
          A COVID-19 registry. Join with a de-identified study ID, answer a short baseline, then check in daily during
          your follow-up.
        </Text>
        <Group>
          <Button component={Link} to="/register">
            Join the registry
          </Button>
          <Button component={Link} to="/signin" variant="default">
            Sign in
          </Button>
        </Group>
      </Stack>
    </Document>
  );
}
