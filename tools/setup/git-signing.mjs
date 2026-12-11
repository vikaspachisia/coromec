#!/usr/bin/env node
// Sets up SSH commit signing for this repository, so every commit shows as "Verified" on GitHub.
// Run it once per machine from VS Code (Terminal > Run Task > "Setup: git commit signing"),
// or: npm run setup:signing      check only: npm run setup:signing -- --check
//
// What it does (settings are local to this repository; other repositories are not touched):
//   1. makes sure git has your name and email
//   2. creates ~/.ssh/coromec_signing_ed25519 (or reuses it)
//   3. sets gpg.format=ssh, user.signingkey, commit.gpgsign, tag.gpgsign, gpg.ssh.allowedSignersFile
//   4. adds your public key to .github/allowed_signers (commit that change in a PR)
//   5. signs and verifies a throwaway commit object (no branch changes)
//   6. adds the key to your GitHub account as a *signing* key, using the gh CLI if available
//
// Options: --check (report only, change nothing), --no-github (skip step 6).
// Environment: COROMEC_SIGNING_KEY overrides the key path.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, hostname, platform } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline/promises';

const args = new Set(process.argv.slice(2));
const CHECK = args.has('--check');
const NO_GITHUB = args.has('--no-github');
const KEY = (process.env.COROMEC_SIGNING_KEY ?? join(homedir(), '.ssh', 'coromec_signing_ed25519')).replaceAll(
  '\\',
  '/'
);
const ALLOWED_SIGNERS = '.github/allowed_signers';

// On Windows, use the OpenSSH that ships with Windows: its ssh-agent is a Windows service that also works
// from VS Code's commit button. Git for Windows' own ssh-keygen cannot reach that agent.
const WIN_OPENSSH = 'C:/Windows/System32/OpenSSH';
const useWinOpenSsh = platform() === 'win32' && existsSync(`${WIN_OPENSSH}/ssh-keygen.exe`);
const SSH_KEYGEN = useWinOpenSsh ? `${WIN_OPENSSH}/ssh-keygen.exe` : 'ssh-keygen';
const SSH_ADD = useWinOpenSsh ? `${WIN_OPENSSH}/ssh-add.exe` : 'ssh-add';

const ok = (msg) => console.log(`  [ok] ${msg}`);
const warn = (msg) => console.log(`  [!!] ${msg}`);
const step = (msg) => console.log(`\n${msg}`);

function run(cmd, cmdArgs, opts = {}) {
  return spawnSync(cmd, cmdArgs, { encoding: 'utf8', ...opts });
}
function git(...gitArgs) {
  const r = run('git', gitArgs);
  return r.status === 0 ? r.stdout.trim() : '';
}
function setLocal(key, value) {
  execFileSync('git', ['config', '--local', key, value]);
}

const rl = createInterface({ input: process.stdin, output: process.stdout });
async function ask(question) {
  return (await rl.question(`  ${question}: `)).trim();
}
async function confirm(question, byDefault = true) {
  const a = (await rl.question(`  ${question} (${byDefault ? 'Y/n' : 'y/N'}): `)).trim().toLowerCase();
  return a ? a.startsWith('y') : byDefault;
}

/** 0 = agent with keys, 1 = agent without keys, 2 = no agent reachable. */
function agentState() {
  const r = run(SSH_ADD, ['-l']);
  return r.error ? 2 : (r.status ?? 2);
}
function publicKey() {
  // "ssh-ed25519 AAAA... comment" -> "ssh-ed25519 AAAA..."
  return readFileSync(`${KEY}.pub`, 'utf8').trim().split(/\s+/).slice(0, 2).join(' ');
}
function keyInAgent() {
  const r = run(SSH_ADD, ['-L']);
  return r.status === 0 && r.stdout.includes(publicKey().split(' ')[1]);
}
function allowedSignersHasKey() {
  return existsSync(ALLOWED_SIGNERS) && readFileSync(ALLOWED_SIGNERS, 'utf8').includes(publicKey().split(' ')[1]);
}

/** Signs a throwaway commit object (not on any branch) and verifies it against .github/allowed_signers. */
function testSignature() {
  const tree = git('rev-parse', 'HEAD^{tree}') || git('hash-object', '-t', 'tree', '--stdin', '-w');
  const sign = run('git', ['commit-tree', '-S', tree, '-m', 'coromec signing check'], {
    stdio: ['inherit', 'pipe', 'pipe'],
  });
  if (sign.status !== 0) return { signed: false, detail: sign.stderr.trim() };
  const verify = run('git', ['verify-commit', sign.stdout.trim()]);
  return { signed: true, verified: verify.status === 0, detail: (verify.stderr || verify.stdout).trim() };
}

function gh(...ghArgs) {
  return run('gh', ghArgs);
}
function githubSigningKeys() {
  const r = gh('api', 'user/ssh_signing_keys', '--jq', '.[].key');
  if (r.error) return { available: false };
  if (r.status !== 0) return { available: true, allowed: false };
  return { available: true, allowed: true, keys: r.stdout };
}

async function main() {
  const root = git('rev-parse', '--show-toplevel');
  if (!root) throw new Error('Run this inside the coromec repository.');
  process.chdir(root);
  console.log(`Git commit signing for ${root}${CHECK ? ' (check only)' : ''}`);
  let problems = 0;
  const problem = (msg) => {
    warn(msg);
    problems++;
  };

  // 1. Identity
  step('1. Git identity');
  let name = git('config', 'user.name');
  let email = git('config', 'user.email');
  if ((!name || !email) && !CHECK) {
    name ||= await ask('Your name for commits');
    email ||= await ask('Your email for commits (must be a verified email on your GitHub account)');
    if (!name || !email) throw new Error('A name and an email are required.');
    setLocal('user.name', name);
    setLocal('user.email', email);
  }
  if (name && email) ok(`${name} <${email}>`);
  else problem('user.name or user.email is not set');

  // 2. Key
  step('2. Signing key');
  if (!existsSync(KEY)) {
    if (CHECK) {
      problem(`no key at ${KEY}`);
    } else {
      mkdirSync(dirname(KEY), { recursive: true });
      const agent = agentState() !== 2;
      let passphrase = false;
      if (agent) {
        passphrase = await confirm('Protect the key with a passphrase? The ssh-agent will remember it', true);
      } else {
        warn('No ssh-agent is running, so the key is created without a passphrase (VS Code cannot ask for one).');
        warn(
          useWinOpenSsh
            ? 'To use a passphrase later, run as administrator: Get-Service ssh-agent | Set-Service -StartupType Automatic -PassThru | Start-Service'
            : 'To use a passphrase later, start ssh-agent in your login shell and re-run this task.'
        );
      }
      const keygen = run(
        SSH_KEYGEN,
        ['-t', 'ed25519', '-C', `${email} coromec signing`, '-f', KEY, ...(passphrase ? [] : ['-N', ''])],
        { stdio: 'inherit' }
      );
      if (keygen.status !== 0) throw new Error('ssh-keygen failed.');
      ok(`created ${KEY}`);
    }
  } else ok(`using ${KEY}`);

  if (existsSync(KEY) && !CHECK && agentState() !== 2 && !keyInAgent()) {
    if (await confirm('Add the key to ssh-agent now?', true)) run(SSH_ADD, [KEY], { stdio: 'inherit' });
  }

  // 3. Git settings
  step('3. Git settings (this repository only)');
  if (existsSync(KEY)) {
    // With the key in ssh-agent, git signs through the agent (public key path). Otherwise it uses the key file.
    const signingKey = keyInAgent() ? `${KEY}.pub` : KEY;
    const wanted = {
      'gpg.format': 'ssh',
      'user.signingkey': signingKey,
      'commit.gpgsign': 'true',
      'tag.gpgsign': 'true',
      'gpg.ssh.allowedSignersFile': ALLOWED_SIGNERS,
      ...(useWinOpenSsh ? { 'gpg.ssh.program': SSH_KEYGEN } : {}),
    };
    for (const [key, value] of Object.entries(wanted)) {
      const current = git('config', key);
      if (current === value || (key === 'user.signingkey' && current.replace(/\.pub$/, '') === KEY))
        ok(`${key} = ${current}`);
      else if (CHECK) problem(`${key} is "${current}", expected "${value}"`);
      else {
        setLocal(key, value);
        ok(`${key} = ${value}`);
      }
    }
  }

  // 4. Allowed signers
  step(`4. ${ALLOWED_SIGNERS}`);
  if (existsSync(`${KEY}.pub`)) {
    if (allowedSignersHasKey()) ok('your key is listed');
    else if (CHECK) problem('your key is not listed');
    else {
      if (!existsSync(ALLOWED_SIGNERS)) writeFileSync(ALLOWED_SIGNERS, '');
      const text = readFileSync(ALLOWED_SIGNERS, 'utf8');
      appendFileSync(
        ALLOWED_SIGNERS,
        `${text && !text.endsWith('\n') ? '\n' : ''}${email} namespaces="git" ${publicKey()}\n`
      );
      ok('added your key. Commit this change in your next PR.');
    }
  }

  // 5. Test
  step('5. Test signature');
  if (existsSync(KEY)) {
    const t = testSignature();
    if (t.signed && t.verified) ok('signed and verified a test commit');
    else problem(`signing check failed: ${t.detail}`);
  }

  // 6. GitHub
  step('6. GitHub signing key');
  if (NO_GITHUB) ok('skipped (--no-github)');
  else if (existsSync(`${KEY}.pub`)) {
    let gk = githubSigningKeys();
    if (gk.available && !gk.allowed && !CHECK) {
      console.log('  The gh CLI needs the admin:ssh_signing_key permission to add the key for you.');
      if (await confirm('Grant it now? (opens a browser sign-in)', true)) {
        run('gh', ['auth', 'refresh', '-h', 'github.com', '-s', 'admin:ssh_signing_key'], { stdio: 'inherit' });
        gk = githubSigningKeys();
      }
    }
    const body = publicKey().split(' ')[1];
    if (gk.allowed && gk.keys.includes(body)) ok('the key is on your GitHub account as a signing key');
    else if (gk.allowed && !CHECK) {
      const add = gh('ssh-key', 'add', `${KEY}.pub`, '--type', 'signing', '--title', `coromec signing (${hostname()})`);
      if (add.status === 0) ok('added the key to your GitHub account as a signing key');
      else problem(`gh ssh-key add failed: ${add.stderr.trim()}`);
    } else {
      // Not confirmed on GitHub: without it every commit shows "Unverified" and main rejects it.
      problem('Could not confirm the key is on your GitHub account. Add it as a *Signing Key*:');
      console.log('       https://github.com/settings/ssh/new  (Key type: Signing Key)');
      console.log(`       ${publicKey()}`);
      console.log('       or: gh auth refresh -h github.com -s admin:ssh_signing_key, then re-run this task.');
    }
    console.log(
      `  Commits show as Verified only if ${email || 'your commit email'} is a verified email on your GitHub account.`
    );
  }

  console.log(problems ? `\n${problems} problem(s) found.` : '\nCommit signing is set up.');
  return problems ? 1 : 0;
}

main()
  .then((code) => {
    rl.close();
    process.exitCode = code;
  })
  .catch((err) => {
    rl.close();
    console.error(`\nError: ${err.message}`);
    process.exitCode = 1;
  });
