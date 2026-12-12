import type { Metadata } from 'next';
import {
  AiChat02Icon,
  BookOpen01Icon,
  CheckmarkCircle02Icon,
  CommandLineIcon,
  ComputerTerminal01Icon,
  FileSearchIcon,
  FlashIcon,
  GithubIcon,
  Package01Icon,
  Rocket01Icon,
  Search01Icon,
  Settings02Icon,
  Shield01Icon,
  Undo02Icon,
  VisualStudioCodeIcon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons';
import { DocSection, DocTable, PageHeader, Toc } from '@/components/page-parts';
import { CodeBlock, TerminalReport, TuiPreview } from '@/components/code';
import { IconTile } from '@/components/icon';
import { siteText } from '../../site-text';
import { RUN_CMD, VSCODE_ID } from '@/lib/site';
import { BASE, DOCS_UPDATED, FIRST_RELEASE, PERSON_ID, SOFTWARE_ID, breadcrumbs, graph, pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

export const metadata: Metadata = pageMeta({
  path: '/docs',
  card: 'docs',
  title: 'envpreflight docs: checks, commands, config and CI',
  description:
    'How envpreflight works: every check, command and flag, the config file, fixes and undo, monorepos, exit codes for CI, the VS Code extension and the MCP server.',
});

const TOC = [
  { id: 'quick-start', label: 'Quick start' },
  { id: 'how', label: 'How it works' },
  { id: 'checks', label: 'Checks' },
  { id: 'ui', label: 'Interactive UI' },
  { id: 'cli', label: 'Commands and flags' },
  { id: 'config', label: 'Config file' },
  { id: 'fix', label: 'Fixes and undo' },
  { id: 'workspaces', label: 'Monorepos' },
  { id: 'ci', label: 'Exit codes and CI' },
  { id: 'vscode', label: 'VS Code' },
  { id: 'mcp', label: 'MCP server' },
  { id: 'privacy', label: 'Privacy' },
];

const STEPS = [
  { n: 1, icon: Search01Icon },
  { n: 2, icon: FlashIcon },
  { n: 3, icon: Wrench01Icon },
];

const c = (s: string) => <code>{s}</code>;

export default function DocsPage() {
  return (
    <>
      <PageHeader icon={BookOpen01Icon} eyebrow="Docs" title="Everything envpreflight does, and how.">
        One command reads your repo, checks your machine and tells you what to fix. This page covers every check, flag and surface.
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 pt-8 sm:px-6 sm:pt-14 lg:grid-cols-[200px_1fr] lg:gap-12">
        <Toc items={TOC} />
        <div className="min-w-0">
          <DocSection id="quick-start" icon={Rocket01Icon} title="Quick start">
            <p>Run it from any project root. No install and no config file needed.</p>
            <CodeBlock code={`${RUN_CMD}\n\n# or install once and run \`envpreflight\` anywhere\nnpm install -g @envpreflight/cli`} />
            <p>The CLI runs on Node.js. The project you check can be Node, Python, Go, Rust or a mix.</p>
          </DocSection>

          <DocSection id="how" icon={FlashIcon} title={siteText('how.title')}>
            <p>{siteText('how.intro')}</p>
            <ol className="grid gap-3 sm:grid-cols-3 [&>*]:min-w-0">
              {STEPS.map((s) => (
                <li key={s.n} className="rounded-2xl border border-border bg-card p-5">
                  <IconTile icon={s.icon} size="md" />
                  <div className="mt-4 font-mono text-xs">0{s.n}</div>
                  <h3 className="t-h3 mt-1">{siteText(`how.${s.n}.title`)}</h3>
                  <p className="t-body mt-1">{siteText(`how.${s.n}.body`)}</p>
                </li>
              ))}
            </ol>
            <p>Here is a real report shape. Each failure has a fix line under it.</p>
            <TerminalReport />
          </DocSection>

          <DocSection id="checks" icon={FileSearchIcon} title="Checks">
            <p>Only the checks your manifests justify run. A repo with no Python file never gets a Python check.</p>
            <DocTable
              head={['Area', 'Reads', 'Suggested fix']}
              rows={[
                ['Tool versions', <>{c('.tool-versions')}, {c('mise.toml')}</>, c('mise install')],
                ['Node.js', <>{c('.nvmrc')}, {c('package.json')} engines, {c('.tool-versions')}, {c('mise.toml')}</>, c('nvm install <ver> && nvm use <ver>')],
                ['Python', <>{c('pyproject.toml')}, {c('.python-version')}, {c('.tool-versions')}, {c('mise.toml')}</>, c('pyenv install <ver> && pyenv local <ver>')],
                ['Go', <>{c('go.mod')}, {c('.tool-versions')}, {c('mise.toml')}</>, c('brew install go@<ver>')],
                ['Rust', <>{c('rust-toolchain.toml')}, {c('rust-toolchain')}, {c('.tool-versions')}, {c('mise.toml')}</>, c('rustup toolchain install <ver>')],
                ['Services', 'Postgres 5432, Redis 6379, MySQL 3306, MongoDB 27017', <>{c('docker compose up -d <svc>')} or {c('brew services start <svc>')}</>],
                ['Docker', <>Daemon up, {c('docker-compose.yml')} services running</>, <>{c('open -a Docker')}, {c('docker compose up -d')}</>],
                ['Environment', <>Keys in {c('.env.example')} missing from {c('.env')}</>, <>{c('cp .env.example .env')} or the missing key names</>],
                ['Ports', <>Ports from {c('.env.example')}, compose and config</>, <>{c('kill <pid>')} or {c('Stop-Process -Id <pid>')} on Windows</>],
              ]}
            />
          </DocSection>

          <DocSection id="ui" icon={ComputerTerminal01Icon} title="Interactive UI">
            <p>
              <span className="mr-2 inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent-brand">Next release</span>
              {c('envpreflight ui')} opens a full-screen view inside your terminal. Move through every check, read what it expected and what it found, and run fixes one at a time.
            </p>
            <TuiPreview />
            <DocTable
              head={['Key', 'What it does']}
              rows={[
                [c('↑ ↓'), <>Move between checks (or {c('k')} {c('j')})</>],
                [c('enter'), 'Show or hide the details of the selected check'],
                [c('f'), 'Run the fix for the selected check. It asks y/n first, and a process kill gets an extra warning'],
                [c('i'), 'Show only failures and warnings'],
                [c('r'), 'Run every check again'],
                [c('?'), 'Show all keys'],
                [c('q'), 'Quit with the usual exit code'],
              ]}
            />
            <p>
              Fixes run in your terminal so you see their output, then the checks run again. They are logged like {c('--fix')}, so {c('envpreflight undo')} still works. In CI, pipes or git hooks there is no terminal, so {c('ui')} prints the normal report instead of waiting for keys.
            </p>
          </DocSection>

          <DocSection id="cli" icon={CommandLineIcon} title="Commands and flags">
            <DocTable
              head={['Command', 'What it does']}
              rows={[
                [c('envpreflight [options]'), 'Run the checks on the current folder (the default command)'],
                [c('envpreflight ui'), 'Open the interactive terminal UI (next release)'],
                [c('envpreflight init [--force]'), <>Write a {c('.envpreflightrc.json')} config file</>],
                [c('envpreflight undo'), <>Revert the reversible changes from the last {c('--fix')} run</>],
              ]}
            />
            <DocTable
              head={['Flag', 'What it does']}
              rows={[
                [c('--format <type>'), <>{c('terminal')} (default), {c('json')} or {c('github')} (annotations and a step summary)</>],
                [c('--json'), <>Same as {c('--format json')}</>],
                [c('--only <ids>'), <>Run only these check ids or categories, e.g. {c('--only runtime,services')}</>],
                [c('--skip <ids>'), 'Skip these check ids or categories'],
                [c('--fix'), 'Show suggested fixes and run the ones you confirm'],
                [c('--dry-run'), <>Print the fix plan without running it (with {c('--fix')})</>],
                [c('-y, --yes'), <>Confirm safe fixes without asking (with {c('--fix')})</>],
                [c('--workspace <dir>'), 'Check one workspace folder'],
                [c('--no-workspaces'), 'Scan the repo root only'],
                [c('-q, --quiet'), 'Show failures and warnings only'],
                [c('--cwd <path>'), 'Check another folder'],
                [c('-i, --interactive'), <>Same as {c('envpreflight ui')} (next release)</>],
                [c('--version'), 'Print the version'],
              ]}
            />
            <p>
              Colours follow {c('NO_COLOR')}. Output symbols: {c('✓')} pass, {c('!')} warning, {c('✗')} fail, {c('-')} skipped, {c('→')} fix.
            </p>
          </DocSection>

          <DocSection id="config" icon={Settings02Icon} title="Config file">
            <p>
              You don't need one. When you do, {c('envpreflight init')} writes {c('.envpreflightrc.json')} with the ports it found. envpreflight looks for it from the current folder up to the git root.
            </p>
            <CodeBlock code={`{\n  "skip": ["docker"],\n  "only": [],\n  "workspaces": true,\n  "ports": [3000],\n  "services": []\n}`} />
            <DocTable
              head={['Key', 'Meaning']}
              rows={[
                [c('skip'), 'Check ids or categories to skip'],
                [c('only'), 'Run only these check ids or categories'],
                [c('workspaces'), <>Discover monorepo workspaces (default {c('true')})</>],
                [c('ports'), 'Ports your app needs free'],
                [c('services'), 'Services to check even if no manifest mentions them'],
              ]}
            />
          </DocSection>

          <DocSection id="fix" icon={Undo02Icon} title="Fixes and undo">
            <ul>
              <li>
                {c('--fix')} shows every fix before it runs and asks you to confirm each one.
              </li>
              <li>
                {c('--dry-run')} only prints the plan. {c('--yes')} confirms safe fixes for you.
              </li>
              <li>Killing a process always asks a human, even with {c('--yes')}. Without a terminal it is skipped.</li>
              <li>
                Reversible changes are logged under {c('.envpreflight/')}, so {c('envpreflight undo')} can put them back.
              </li>
            </ul>
          </DocSection>

          <DocSection id="workspaces" icon={Package01Icon} title="Monorepos">
            <p>
              npm and pnpm workspaces are found automatically and each package is checked on its own. Use {c('--workspace packages/api')} to check one, or {c('--no-workspaces')} to scan the root only.
            </p>
          </DocSection>

          <DocSection id="ci" icon={GithubIcon} title="Exit codes and CI">
            <DocTable
              head={['Code', 'Meaning']}
              rows={[
                [c('0'), 'Every check passed, or nothing to check'],
                [c('1'), 'A blocking failure: wrong runtime, missing service, port taken'],
                [c('2'), 'Warnings only, such as .env key drift'],
              ]}
            />
            <p>
              On GitHub Actions, use the official action. It runs the CLI with {c('--format github')}, so failures show as annotations and a step summary.
            </p>
            <CodeBlock code={`- name: Preflight the runner\n  uses: poorvith-mp/envpreflight-action@v1\n  with:\n    version: '1.1'\n    skip: 'ports,docker'`} />
          </DocSection>

          <DocSection id="vscode" icon={VisualStudioCodeIcon} title="VS Code">
            <p>{siteText('install.vscode.intro')}</p>
            <CodeBlock code={`code --install-extension ${VSCODE_ID}`} />
          </DocSection>

          <DocSection id="mcp" icon={AiChat02Icon} title="MCP server">
            <p>
              Gives Claude Code, Cursor and Windsurf the {c('envpreflight_check')} tool. Your agent gets the same result the CLI prints, so it stops guessing why the app won't start.
            </p>
            <CodeBlock code={`{\n  "mcpServers": {\n    "envpreflight": {\n      "command": "npx",\n      "args": ["-y", "@envpreflight/mcp"]\n    }\n  }\n}`} />
          </DocSection>

          <DocSection id="privacy" icon={Shield01Icon} title="Privacy">
            <ul>
              <li>
                <strong>Keys only.</strong> {c('.env')} files are read for key names. Values are never stored, printed, logged or returned over MCP.
              </li>
              <li>
                <strong>No network calls.</strong> Checks touch only your machine: local ports and local Docker.
              </li>
              <li>
                <strong>Same result everywhere.</strong> The CLI, VS Code and MCP all use one core, so a check behaves the same on every surface.
              </li>
            </ul>
            <p>
              <a href="/privacy">Read the full privacy and legal page</a>.
            </p>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 text-sm">
              <IconTile icon={CheckmarkCircle02Icon} size="md" />
              Found a check that's wrong or missing? Open an issue on GitHub with a small example repo.
            </div>
          </DocSection>
        </div>
      </div>
      <JsonLd
        data={graph(
          {
            '@type': 'TechArticle',
            '@id': `${BASE}/docs#article`,
            headline: 'envpreflight docs: checks, commands, config and CI',
            url: `${BASE}/docs`,
            image: `${BASE}/social/og/docs.png`,
            datePublished: FIRST_RELEASE,
            dateModified: DOCS_UPDATED,
            inLanguage: 'en',
            author: { '@id': PERSON_ID },
            publisher: { '@id': PERSON_ID },
            about: { '@id': SOFTWARE_ID },
          },
          breadcrumbs([{ name: 'Docs', path: '/docs' }]),
        )}
      />
    </>
  );
}
