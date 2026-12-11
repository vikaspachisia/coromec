// Bundles each Bot in src/ into dist/<name>.js for Medplum's VM-context Bot runtime (self-hosted).
// Adapted from Medplum's medplum-demo-bots example. Packages in @medplum/bot-layer are provided by the
// runtime, so they stay external; everything else (including @coromec/core) is bundled.
import botLayer from '@medplum/bot-layer/package.json' with { type: 'json' };
import esbuild from 'esbuild';
import fastGlob from 'fast-glob';

const entryPoints = fastGlob.sync('./src/**/*.ts').filter((file) => !file.endsWith('.test.ts'));

await esbuild.build({
  entryPoints,
  bundle: true,
  outdir: './dist',
  platform: 'node',
  format: 'cjs',
  target: 'es2022',
  external: [...Object.keys(botLayer.dependencies), '@aws-sdk/client-*'],
  tsconfig: 'tsconfig.json',
  footer: { js: 'Object.assign(exports, module.exports);' }, // required by VM-context Bots
  logLevel: 'info',
});
