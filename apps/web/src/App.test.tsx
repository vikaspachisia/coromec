import { MockClient } from '@medplum/mock';
import { screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { App } from './App';
import { renderWithProviders } from './test/render';

describe('App', () => {
  afterEach(() => vi.unstubAllEnvs());

  test('shows the landing page when signed out', async () => {
    const medplum = new MockClient();
    medplum.setProfile(undefined);
    renderWithProviders(<App />, medplum);
    expect(await screen.findByRole('link', { name: 'Join the registry' })).toBeInTheDocument();
  });

  test('shows the home page when signed in', async () => {
    renderWithProviders(<App />, new MockClient());
    expect(await screen.findByRole('heading', { name: 'Today' })).toBeInTheDocument();
  });

  test('explains when registration is not configured', async () => {
    vi.stubEnv('MEDPLUM_PROJECT_ID', '');
    const medplum = new MockClient();
    medplum.setProfile(undefined);
    renderWithProviders(<App />, medplum, '/register');
    expect(await screen.findByText('Registration is not configured')).toBeInTheDocument();
  });
});
