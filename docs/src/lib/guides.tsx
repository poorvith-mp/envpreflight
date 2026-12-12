import type { ReactNode } from 'react';
import type { IconSvgElement } from '@hugeicons/react';
import {
  CheckListIcon,
  CodeIcon,
  ContainerIcon,
  GithubIcon,
  PlugSocketIcon,
  ShieldKeyIcon,
} from '@hugeicons/core-free-icons';
import { CodeBlock } from '@/components/code';
import { RUN_CMD } from './site';

// How-to guides for the setup problems envpreflight catches. Each one answers the question first, shows the
// manual way, then the one-command way. Sample output is real output from the 1.1.0 CLI.
export type Guide = {
  slug: string;
  title: string;
  description: string;
  icon: IconSvgElement;
  published: string;
  answer: string;
  sections: { id: string; title: string; body: ReactNode }[];
  related: string[];
};

const c = (s: string) => <code>{s}</code>;

export const GUIDES: Guide[] = [
  {
    slug: 'new-repo-setup-checklist',
    title: 'Check your machine can run a repo before you start',
    description:
      'A setup checklist for a freshly cloned repository: runtime versions, databases, Docker, .env keys and ports. Check each by hand, or all of them with one command.',
    icon: CheckListIcon,
    published: '2026-12-12',
    answer:
      'Before you run a new repo, check five things: the runtime version the repo pins, the databases it expects, whether Docker is running, which .env keys are missing and whether its ports are free. Running npx @envpreflight/cli in the repo root checks all five against the repo’s own files and prints a fix for each failure.',
    sections: [
      {
        id: 'why',
        title: 'Why setups break on day one',
        body: (
          <>
            <p>
              Most first-run failures are not bugs in the code. The repo wants Node 20 and you have 22. Redis isn&apos;t running. Another project still holds port 3000. A key from {c('.env.example')} never
              made it into {c('.env')}. Each one shows up as a different stack trace, one at a time.
            </p>
            <p>The repo already says what it needs. The versions, services and keys are written in files you cloned. A check just has to read them.</p>
          </>
        ),
      },
      {
        id: 'checklist',
        title: 'The checklist',
        body: (
          <ol>
            <li>
              <strong>Runtime version.</strong> Compare {c('node -v')}, {c('python --version')}, {c('go version')} or {c('rustc --version')} with {c('.nvmrc')}, {c('package.json')} engines,{' '}
              {c('pyproject.toml')}, {c('go.mod')}, {c('rust-toolchain.toml')}, {c('.tool-versions')} or {c('mise.toml')}.
            </li>
            <li>
              <strong>Services.</strong> Is something listening on PostgreSQL (5432), Redis (6379), MySQL (3306) or MongoDB (27017) if the repo uses them?
            </li>
            <li>
              <strong>Docker.</strong> Does {c('docker info')} answer, and are the {c('docker-compose.yml')} services up?
            </li>
            <li>
              <strong>Environment keys.</strong> Does {c('.env')} have every key listed in {c('.env.example')}?
            </li>
            <li>
              <strong>Ports.</strong> Are the ports the app binds to free?
            </li>
          </ol>
        ),
      },
      {
        id: 'one-command',
        title: 'Run every check with one command',
        body: (
          <>
            <p>From the repo root, with Node.js installed:</p>
            <CodeBlock code={RUN_CMD} />
            <p>On a sample repo that pins Node 20, uses Redis through docker compose and has two keys missing, the report looks like this:</p>
            <CodeBlock
              code={`envpreflight · demo

Runtime
  ✗ Node.js         26.15.0 (.nvmrc wants 20)
    → nvm install 20 && nvm use 20

Services
  ✗ Redis           nothing listening on 6379
    → docker compose up -d redis

Environment
  ! .env            2 keys in .env.example are missing: PORT, STRIPE_SECRET_KEY
    → Add PORT, STRIPE_SECRET_KEY to .env

3 failed · 1 warning · 1 passed · 0.1s`}
            />
            <p>
              Add {c('--fix')} to run the suggested fixes one at a time. Each one is shown first and runs only after you confirm it. Nothing is sent anywhere: the check reads local files, local ports
              and the local Docker daemon.
            </p>
          </>
        ),
      },
    ],
    related: ['missing-env-keys', 'node-version-nvmrc', 'ci-environment-check'],
  },
  {
    slug: 'missing-env-keys',
    title: 'Find missing .env keys compared to .env.example',
    description:
      'How to list the keys in .env.example that are missing from your .env file, by hand with a shell command or with envpreflight, without printing any secret values.',
    icon: ShieldKeyIcon,
    published: '2026-12-12',
    answer:
      'Compare the key names, not the values. List every KEY= name in .env.example, list the ones in .env, and print the names that appear only in the example. envpreflight does this on every run and prints only key names, so no secret ever reaches your terminal, a log or an AI agent.',
    sections: [
      {
        id: 'manual',
        title: 'Compare the keys by hand',
        body: (
          <>
            <p>On macOS, Linux or Git Bash, this prints keys that are in {c('.env.example')} but not in {c('.env')}:</p>
            <CodeBlock
              code={`comm -23 \\
  <(grep -oE '^[A-Za-z_][A-Za-z0-9_]*' .env.example | sort -u) \\
  <(grep -oE '^[A-Za-z_][A-Za-z0-9_]*' .env | sort -u)`}
            />
            <p>In PowerShell:</p>
            <CodeBlock
              code={`$keys = { param($f) Get-Content $f | Where-Object { $_ -match '^[A-Za-z_]\\w*=' } | ForEach-Object { ($_ -split '=')[0] } }
Compare-Object (& $keys .env.example) (& $keys .env) | Where-Object SideIndicator -eq '<=' | Select-Object -Expand InputObject`}
            />
            <p>
              Avoid {c('diff .env.example .env')}. It prints whole lines, values included, which puts secrets in your scrollback and in anything you paste for help.
            </p>
          </>
        ),
      },
      {
        id: 'envpreflight',
        title: 'Let envpreflight do it',
        body: (
          <>
            <CodeBlock code={`${RUN_CMD} --only environment`} />
            <CodeBlock
              code={`Environment
  ! .env            2 keys in .env.example are missing: PORT, STRIPE_SECRET_KEY
    → Add PORT, STRIPE_SECRET_KEY to .env`}
            />
            <p>
              Missing keys are a warning, so the exit code is {c('2')}: CI can report the drift without failing the build. If there is no {c('.env')} at all, that is a blocking failure (exit code {c('1')})
              and the fix is {c('cp .env.example .env')}, which {c('--fix')} can run for you and {c('envpreflight undo')} can revert.
            </p>
          </>
        ),
      },
      {
        id: 'privacy',
        title: 'What it never reads',
        body: (
          <p>
            Both files are parsed for key names only. Values are not stored, printed, logged, written to a report or returned by the MCP server, and the repo has a test that fails if one ever is.
          </p>
        ),
      },
    ],
    related: ['new-repo-setup-checklist', 'ci-environment-check', 'port-already-in-use'],
  },
  {
    slug: 'port-already-in-use',
    title: 'Port already in use: find and stop the process',
    description:
      'Fix EADDRINUSE and "address already in use" errors: find which process holds a port on macOS, Linux and Windows, then stop it safely.',
    icon: PlugSocketIcon,
    published: '2026-12-12',
    answer:
      'EADDRINUSE means another process is already listening on the port your app wants. Find its process ID with lsof -i :3000 on macOS or Linux, or Get-NetTCPConnection -LocalPort 3000 on Windows, check what it is, then stop it with kill or Stop-Process, or run your app on another port.',
    sections: [
      {
        id: 'macos-linux',
        title: 'macOS and Linux',
        body: (
          <>
            <CodeBlock code={`lsof -nP -iTCP:3000 -sTCP:LISTEN\n# COMMAND   PID  USER ...\n# node    48213  you  ...\n\nkill 48213        # ask it to stop\nkill -9 48213     # only if it ignores the first one`} />
          </>
        ),
      },
      {
        id: 'windows',
        title: 'Windows (PowerShell)',
        body: (
          <>
            <CodeBlock
              code={`Get-NetTCPConnection -LocalPort 3000 -State Listen |
  Select-Object LocalAddress, OwningProcess, @{n='Name';e={(Get-Process -Id $_.OwningProcess).ProcessName}}

Stop-Process -Id 48213`}
            />
            <p>
              In Command Prompt, {c('netstat -ano | findstr :3000')} shows the process ID in the last column and {c('taskkill /PID 48213')} stops it.
            </p>
          </>
        ),
      },
      {
        id: 'envpreflight',
        title: 'Check before you start the app',
        body: (
          <>
            <p>envpreflight reads the ports your app uses from {c('.env.example')}, compose files and config, and reports who holds each one:</p>
            <CodeBlock code={`Ports\n  ✗ Port 3000       3000 in use by node (pid 37432)`} />
            <p>
              With {c('--fix')} it offers {c('kill')} on macOS and Linux or {c('Stop-Process')} on Windows. Stopping a process always asks a person first, even with {c('--yes')}, and is skipped
              when there is no terminal to ask in.
            </p>
          </>
        ),
      },
      {
        id: 'before-killing',
        title: 'Before you stop it',
        body: (
          <p>
            The process might be your own dev server from yesterday, or it might be a database or another app you still need. Check the name first. If you can&apos;t stop it, change the port your app uses
            instead, usually with a {c('PORT')} value in {c('.env')}.
          </p>
        ),
      },
    ],
    related: ['new-repo-setup-checklist', 'docker-daemon-not-running', 'missing-env-keys'],
  },
  {
    slug: 'node-version-nvmrc',
    title: 'Check your Node.js version matches .nvmrc and engines',
    description:
      'How to see which Node.js version a project expects (.nvmrc, package.json engines, .tool-versions, mise.toml) and switch to it with nvm, fnm or mise.',
    icon: CodeIcon,
    published: '2026-12-12',
    answer:
      'A project pins its Node.js version in .nvmrc, the engines field of package.json, .tool-versions or mise.toml. Compare that with node -v. If they differ, install and switch with nvm install && nvm use, fnm use or mise install. envpreflight reads all of these files and prints the exact switch command.',
    sections: [
      {
        id: 'where',
        title: 'Where the version lives',
        body: (
          <ul>
            <li>{c('.nvmrc')}: a version like {c('20')} or {c('20.11.0')}, read by nvm and fnm.</li>
            <li>
              {c('package.json')}: {c('"engines": { "node": ">=20" }')}, a range npm can warn about.
            </li>
            <li>
              {c('.tool-versions')} or {c('mise.toml')}: {c('nodejs 20.11.0')} for asdf and mise.
            </li>
          </ul>
        ),
      },
      {
        id: 'manual',
        title: 'Check and switch by hand',
        body: (
          <CodeBlock code={`node -v              # what you have\ncat .nvmrc           # what the repo wants\n\nnvm install && nvm use   # nvm reads .nvmrc\nfnm use --install-if-missing\nmise install             # .tool-versions or mise.toml`} />
        ),
      },
      {
        id: 'envpreflight',
        title: 'What envpreflight prints',
        body: (
          <>
            <CodeBlock code={`Runtime\n  ✗ Node.js         26.15.0 (.nvmrc wants 20)\n    → nvm install 20 && nvm use 20`} />
            <p>
              The same check covers Python ({c('pyproject.toml')}, {c('.python-version')}), Go ({c('go.mod')}) and Rust ({c('rust-toolchain.toml')}). A wrong runtime version is a blocking failure, so the
              exit code is {c('1')}.
            </p>
          </>
        ),
      },
    ],
    related: ['new-repo-setup-checklist', 'ci-environment-check', 'docker-daemon-not-running'],
  },
  {
    slug: 'docker-daemon-not-running',
    title: 'Cannot connect to the Docker daemon: check before you start',
    description:
      'What "Cannot connect to the Docker daemon" means, how to start Docker on macOS, Linux and Windows, and how to check docker compose services are up before you run the app.',
    icon: ContainerIcon,
    published: '2026-12-12',
    answer:
      '"Cannot connect to the Docker daemon" means the Docker engine is not running, so docker and docker compose commands have nothing to talk to. Start Docker Desktop on macOS or Windows, or run sudo systemctl start docker on Linux, then confirm with docker info before starting compose services.',
    sections: [
      {
        id: 'start',
        title: 'Start the daemon',
        body: (
          <CodeBlock code={`# macOS\nopen -a Docker\n\n# Linux\nsudo systemctl start docker\n\n# Windows: start Docker Desktop, then\ndocker info   # answers once the engine is up`} />
        ),
      },
      {
        id: 'compose',
        title: 'Then check the compose services',
        body: (
          <>
            <p>A running daemon does not mean the repo&apos;s services are up. List them and start what is missing:</p>
            <CodeBlock code={`docker compose ps\ndocker compose up -d`} />
          </>
        ),
      },
      {
        id: 'envpreflight',
        title: 'What envpreflight checks',
        body: (
          <p>
            It asks the local Docker daemon whether it answers, then compares the services in {c('docker-compose.yml')} with what is running. A stopped daemon prints{' '}
            {c('Docker daemon is stopped / not reachable')} with the start command; stopped services print {c('docker compose up -d')}. A database that compose should provide, such as Redis on 6379,
            shows up under Services with {c('docker compose up -d redis')}.
          </p>
        ),
      },
    ],
    related: ['new-repo-setup-checklist', 'port-already-in-use', 'ci-environment-check'],
  },
  {
    slug: 'ci-environment-check',
    title: 'Add an environment check to CI and git hooks',
    description:
      'Fail fast in GitHub Actions or a pre-commit hook when the runner or a laptop has the wrong runtime, a stopped service or missing .env keys. Uses envpreflight exit codes 0, 1 and 2.',
    icon: GithubIcon,
    published: '2026-12-12',
    answer:
      'Run envpreflight as the first CI step or in a git hook and let its exit code decide: 0 means every check passed, 1 means a blocking failure and 2 means warnings only. In GitHub Actions, use poorvith-mp/envpreflight-action or run the CLI with --format github to get annotations and a job summary.',
    sections: [
      {
        id: 'github-actions',
        title: 'GitHub Actions',
        body: (
          <>
            <CodeBlock
              code={`- name: Preflight the runner
  uses: poorvith-mp/envpreflight-action@v1
  with:
    version: '1.1'
    skip: 'ports,docker'`}
            />
            <p>Or call the CLI yourself:</p>
            <CodeBlock code={`- run: npx @envpreflight/cli --format github`} />
            <p>Skip checks that make no sense on a runner, such as ports or Docker, with {c('--skip')}.</p>
          </>
        ),
      },
      {
        id: 'script',
        title: 'A package.json script',
        body: (
          <>
            <CodeBlock code={`{\n  "scripts": {\n    "preflight": "envpreflight",\n    "predev": "envpreflight --quiet"\n  },\n  "devDependencies": {\n    "@envpreflight/cli": "^1.1.0"\n  }\n}`} />
            <p>
              npm runs {c('predev')} before {c('npm run dev')}, so a broken setup stops with a clear list instead of a stack trace. {c('--quiet')} prints only failures and warnings.
            </p>
          </>
        ),
      },
      {
        id: 'exit-codes',
        title: 'Exit codes',
        body: (
          <ul>
            <li>
              {c('0')}: every check passed, or the repo has no manifests to read.
            </li>
            <li>
              {c('1')}: a blocking failure, such as a wrong runtime, a missing service or a busy port.
            </li>
            <li>
              {c('2')}: warnings only, such as missing {c('.env')} keys.
            </li>
          </ul>
        ),
      },
    ],
    related: ['new-repo-setup-checklist', 'missing-env-keys', 'node-version-nvmrc'],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
