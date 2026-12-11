import { MantineProvider } from '@mantine/core';
import type { MedplumClient } from '@medplum/core';
import { MedplumProvider } from '@medplum/react';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';

/** Renders a component with the app's providers, against a Medplum MockClient. */
export function renderWithProviders(ui: ReactElement, medplum: MedplumClient, path = '/'): ReturnType<typeof render> {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <MedplumProvider medplum={medplum}>
        <MantineProvider>{ui}</MantineProvider>
      </MedplumProvider>
    </MemoryRouter>
  );
}
