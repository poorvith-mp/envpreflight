import type { Metadata } from 'next';
import { Agreement01Icon, CommandLineIcon, Globe02Icon, Mail01Icon, Shield01Icon } from '@hugeicons/core-free-icons';
import { DocSection, DocTable, PageHeader, Toc } from '@/components/page-parts';
import { AUTHOR, REPO } from '@/lib/site';
import { BASE, PERSON_ID, SOFTWARE_ID, breadcrumbs, graph, pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

export const metadata: Metadata = pageMeta({
  path: '/privacy',
  card: 'privacy',
  title: 'Privacy and legal: envpreflight',
  description:
    'What envpreflight and this website collect (almost nothing), what they store on your device, and the MIT license and terms.',
});

const TOC = [
  { id: 'tool', label: 'The tool' },
  { id: 'website', label: 'This website' },
  { id: 'storage', label: 'On your device' },
  { id: 'license', label: 'License and terms' },
  { id: 'contact', label: 'Contact' },
];

const c = (s: string) => <code>{s}</code>;

// Keep this page true to the code: the tool's rules are in AGENTS.md (commandments 1 and 2); the website's
// behaviour is in worker/site-kit.js. Change this page in the same change as either of them.
export default function PrivacyPage() {
  return (
    <>
      <PageHeader icon={Shield01Icon} eyebrow="Privacy and legal" title="Your machine stays yours.">
        envpreflight runs on your computer and sends nothing anywhere. This page says exactly what the tool and this website touch. Last updated 12 December 2026.
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 pt-8 sm:px-6 sm:pt-14 lg:grid-cols-[200px_1fr] lg:gap-12">
        <Toc items={TOC} />
        <div className="min-w-0">
          <DocSection id="tool" icon={CommandLineIcon} title="The tool">
            <p>This covers the CLI, the VS Code extension and the MCP server. They share one core and follow the same rules.</p>
            <ul>
              <li>
                <strong>No network calls.</strong> No telemetry, no analytics, no update checks, no registry lookups. Checks only probe your own machine: local ports, local Docker and the runtimes installed on it.
              </li>
              <li>
                <strong>Keys only, never values.</strong> {c('.env')} and {c('.env.example')} are read for key names. A secret value is never stored, printed, logged, written to a report or returned over MCP.
              </li>
              <li>
                <strong>What it writes.</strong> Only what you ask for: {c('.envpreflightrc.json')} when you run {c('init')}, the fixes you confirm with {c('--fix')}, and an undo log in {c('.envpreflight/')}. A fix may copy a key from {c('.env.example')} into {c('.env')}, and only after you confirm it.
              </li>
              <li>
                <strong>No accounts.</strong> There is nothing to sign up for and no server that knows you used it.
              </li>
            </ul>
          </DocSection>

          <DocSection id="website" icon={Globe02Icon} title="This website">
            <p>The site is static pages served by Cloudflare. It has no accounts, no forms and no ads. Fonts are served from this site too, so your browser makes no requests to Google or any other font service.</p>
            <DocTable
              head={['What', 'Why', 'Personal data']}
              rows={[
                ['Cloudflare Web Analytics', 'Counts page views', 'None. It uses no cookies and no fingerprinting'],
                ['Daily crawler counts', 'Counts search and AI bots by their user agent, per day', 'None. No IP addresses are stored'],
                ['Share link counts', 'Counts clicks on short links per day', 'None. A total per link per day'],
                ['Your country', 'Set by Cloudflare on each request, used only to apply regional availability rules', 'Not stored'],
              ]}
            />
            <p>
              Cloudflare processes requests to serve the site. See <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">Cloudflare&apos;s privacy policy</a>.
            </p>
          </DocSection>

          <DocSection id="storage" title="On your device">
            <p>The site sets no cookies for visitors. It keeps a few small values in your browser&apos;s localStorage, which never leave your device:</p>
            <DocTable
              head={['Key', 'What it holds']}
              rows={[
                [c('envpreflight-theme'), 'Light or dark, only if you pick one. Otherwise the site follows your system'],
                [c('__site_seen'), 'Whether you have visited before, so a notice meant for new visitors shows once'],
                [c('__msg_<id>'), 'That you have seen or closed a site notice'],
              ]}
            />
            <p>Clearing your browser data removes all of them.</p>
          </DocSection>

          <DocSection id="license" icon={Agreement01Icon} title="License and terms">
            <ul>
              <li>
                <strong>MIT license.</strong> envpreflight is open source under the <a href={`${REPO}/blob/main/LICENSE`} target="_blank" rel="noreferrer">MIT license</a>. You can use, copy, change and share it, including in commercial work, as long as the license notice stays with it.
              </li>
              <li>
                <strong>No warranty.</strong> The software is provided as is, without warranty of any kind. You use it at your own risk, and the authors aren&apos;t liable for any damage it causes.
              </li>
              <li>
                <strong>Fixes run on your machine.</strong> A fix is a command or a file change. Read it before you confirm it. You are responsible for what you choose to run.
              </li>
              <li>
                <strong>This website.</strong> The content is for information. Commands and examples may change between versions; the README and {c('--help')} are the source of truth for your installed version.
              </li>
              <li>
                <strong>Trademarks.</strong> Docker, Node.js, Python, Go, Rust, VS Code, GitHub, Claude, Cursor and Windsurf are trademarks of their owners. envpreflight isn&apos;t affiliated with or endorsed by them.
              </li>
              <li>
                <strong>Changes.</strong> If this page changes, the date at the top changes with it and the history is public in the repo.
              </li>
            </ul>
          </DocSection>

          <DocSection id="contact" icon={Mail01Icon} title="Contact">
            <p>
              Questions about privacy or these terms: <a href={`mailto:${AUTHOR.email}`}>{AUTHOR.email}</a>. Security issues: follow <a href={`${REPO}/blob/main/SECURITY.md`} target="_blank" rel="noreferrer">SECURITY.md</a> and please don&apos;t open a public issue.
            </p>
          </DocSection>
        </div>
      </div>
      <JsonLd
        data={graph(
          {
            '@type': 'WebPage',
            '@id': `${BASE}/privacy#page`,
            name: 'Privacy and legal: envpreflight',
            url: `${BASE}/privacy`,
            about: { '@id': SOFTWARE_ID },
            author: { '@id': PERSON_ID },
          },
          breadcrumbs([{ name: 'Privacy and legal', path: '/privacy' }]),
        )}
      />
    </>
  );
}
