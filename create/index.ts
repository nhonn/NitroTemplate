#!/usr/bin/env bun
// Creates a new app from NitroTemplate, like `react-native init`.
//
//   bun create nitro-template MyApp --id com.acme.myapp     (once published to npm)
//   bun create/index.ts MyApp --id com.acme.myapp           (from a clone of the template)
//
// Clones the template, applies `scripts/rename.ts`, starts a fresh git history,
// installs dependencies and makes the first commit. Missing values are prompted for.
import { existsSync, readdirSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const defaultTemplate = 'https://github.com/nhonn/NitroTemplate.git'

const usage = `Usage: bun create nitro-template <Name> [options]

Options:
  --id <com.acme.myapp>        Bundle ID / application ID (lowercase reverse-DNS)
  --display-name <"My App">    Name under the app icon (defaults to <Name>)
  --team <ABCDE12345>          Apple development team ID
  --directory <path>           Where to create the app (defaults to the kebab-case name)
  --template <git url | path>  Template repository (default: ${defaultTemplate})
  --branch <ref>               Template branch or tag
  --github [<owner/>repo]      Create a private GitHub repository with gh and push
  --public                     With --github: make the repository public
  --skip-install               Don't run bun install
  --skip-git                   Don't initialize git
  -h, --help                   Show this help`

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    id: { type: 'string' },
    'display-name': { type: 'string' },
    team: { type: 'string' },
    directory: { type: 'string' },
    template: { type: 'string', default: defaultTemplate },
    branch: { type: 'string' },
    github: { type: 'string' },
    public: { type: 'boolean', default: false },
    'skip-install': { type: 'boolean', default: false },
    'skip-git': { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
  strict: true,
})

if (values.help) {
  console.log(usage)
  process.exit(0)
}

function fail(message: string): never {
  console.error(`\x1b[31m${message}\x1b[0m`)
  process.exit(1)
}

const interactive = process.stdin.isTTY === true

function ask(option: string, question: string, fallback?: string): string {
  if (!interactive) fail(`Missing ${option}.\n\n${usage}`)
  const answer = prompt(fallback === undefined ? question : `${question} (${fallback})`)?.trim()
  return answer || fallback || ask(option, question, fallback)
}

function run(command: string[], cwd: string, options: { quiet?: boolean } = {}) {
  const result = Bun.spawnSync(command, {
    cwd,
    stdin: 'inherit',
    stdout: options.quiet ? 'pipe' : 'inherit',
    stderr: options.quiet ? 'pipe' : 'inherit',
  })
  return result.exitCode === 0
}

// Same rules as scripts/rename.ts, checked up front so nothing is cloned for a typo.
const namePattern = /^[A-Za-z][A-Za-z0-9]*$/
const idPattern = /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/
const teamPattern = /^[A-Z0-9]{10}$/

if (positionals.length > 1) fail(`Expected one app name, got: ${positionals.join(' ')}\n\n${usage}`)
const name = positionals[0] ?? ask('<Name>', 'App name, e.g. MyApp:')
if (!namePattern.test(name)) fail(`App name must match [A-Za-z][A-Za-z0-9]*: ${name}`)

const kebab = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const id = values.id ?? ask('--id', 'Bundle ID:', `com.example.${name.toLowerCase()}`)
if (!idPattern.test(id)) fail(`Bundle ID must be a lowercase reverse-DNS identifier valid on Android: ${id}`)

const displayName = values['display-name'] ?? (positionals[0] ? name : ask('--display-name', 'Display name:', name))
const team = values.team
if (team !== undefined && !teamPattern.test(team)) fail(`--team must be a 10-character Apple team ID: ${team}`)

const directory = resolve(values.directory ?? kebab)
if (existsSync(directory) && readdirSync(directory).length > 0) fail(`${directory} already exists and is not empty.`)

if (!Bun.which('git')) fail('git is required.')
if (values.github !== undefined && !Bun.which('gh')) fail('--github needs the GitHub CLI (gh).')

// 1. Template
console.log(`\nCreating ${name} in ${directory}\n`)
const template = existsSync(values.template) ? resolve(values.template) : values.template
const clone = ['git', 'clone', '--depth', '1', ...(values.branch ? ['--branch', values.branch] : [])]
// A local path is cloned through file:// so --depth applies and untracked files are left behind.
if (!run([...clone, existsSync(template) ? `file://${template}` : template, directory], process.cwd()))
  fail(`Could not clone the template ${template}.`)

// The generator and the template's own history and changelog don't belong in the new app.
await rm(join(directory, '.git'), { recursive: true, force: true })
await rm(join(directory, 'create'), { recursive: true, force: true })
await Bun.write(join(directory, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n')
const readmePath = join(directory, 'README.md')
if (existsSync(readmePath)) {
  const readme = await Bun.file(readmePath).text()
  await Bun.write(readmePath, readme.replace(/^# .*$/m, `# ${displayName}`))
}

// 2. Rename
const rename = ['bun', 'scripts/rename.ts', '--name', name, '--id', id, '--display-name', displayName]
if (team) rename.push('--team', team)
if (!run(rename, directory)) fail('Renaming failed; the partially created app is left in place.')

// 3. Git (before install, so the install's prepare script points core.hooksPath at .githooks)
const git = !values['skip-git']
if (git) run(['git', 'init', '--quiet', '--initial-branch', 'main'], directory)

// 4. Dependencies
// Retried once: postinstall downloads (e.g. @bugsnag/cli's binary) are occasionally flaky.
const installed = !values['skip-install'] && (run(['bun', 'install'], directory) || run(['bun', 'install'], directory))
if (!values['skip-install'] && !installed) console.warn('\nbun install failed; run it again in the app directory.')

// 5. First commit. The template already passes the pre-commit checks, so they are skipped here.
let committed = false
if (git) {
  run(['git', 'add', '--all'], directory)
  committed = run(['git', 'commit', '--quiet', '--no-verify', '-m', `Initial commit from NitroTemplate`], directory, {
    quiet: true,
  })
  if (!committed) console.warn('\nCould not make the first commit (is git user.name/user.email set?). Commit manually.')
}

// 6. GitHub
if (values.github !== undefined) {
  if (!committed) fail('Skipping GitHub: there is no commit to push.')
  const repo = values.github || kebab
  const visibility = values.public ? '--public' : '--private'
  if (!run(['gh', 'repo', 'create', repo, visibility, '--source', '.', '--remote', 'origin', '--push'], directory))
    console.warn(`\nCould not create the GitHub repository ${repo}. Create it manually and push.`)
}

const relative = values.directory ?? kebab
console.log(`
\x1b[32mCreated ${displayName}\x1b[0m (${id}) in ${directory}

Next:
  cd ${relative}${installed ? '' : '\n  bun install'}
  bun run ios        # or: bun run android
${team ? '' : '\nSet your Apple team later with: bun run rename --name ' + name + ' --id ' + id + ' --team ABCDE12345\n'}
API keys go in src/config.ts; see README for purchases, error reporting and analytics.`)
