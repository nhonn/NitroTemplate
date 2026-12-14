#!/usr/bin/env bun
// Interactive generator for apps made from a template repository.
//
//   bun create nitro-template                  (once published to npm)
//   cd create && bun install && bun index.ts   (from a clone of NitroTemplate)
//
// Every question can also be answered with an option (see --help); --yes takes the defaults.
import * as p from '@clack/prompts'
import { existsSync, readdirSync } from 'node:fs'
import { mkdir, rm } from 'node:fs/promises'
import { basename, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { templates, type Template } from './templates'

/** `create-template.json` at a template's root. Every field is optional. */
interface TemplateManifest {
  /** Shown in messages and the first commit. */
  name?: string
  /** Extra values to ask for, used as {placeholders} below. */
  fields?: FieldKey[]
  /** Paths deleted from the new app (the manifest itself always is). */
  remove?: string[]
  /** Files written with the given content ({placeholders} applied). */
  write?: Record<string, string>
  /** Regex replacements (multiline flag) in files ({placeholders} applied to the replacement). */
  replace?: { file: string; pattern: string; replacement: string }[]
  /** Command that renames the app. An argument whose placeholder is empty is dropped with the --flag before it. */
  rename?: string[]
  /** Install command. Defaults to the package manager of the template's lockfile. */
  install?: string[]
  /** Commands shown as next steps. */
  next?: string[]
  /** Closing hint. */
  notes?: string
}

type FieldKey = 'id' | 'displayName' | 'team'

const usage = `Usage: bun create nitro-template [Name] [options]

Runs an interactive wizard; options answer its questions up front.

Options:
  -t, --template <id | owner/repo | url | path>   Template (${templates.map((t) => t.id).join(', ')} or any git repository)
  --branch <ref>                                  Template branch or tag
  --directory <path>                              Where to create the app (default: kebab-case name)
  --id <com.acme.myapp>                           Bundle ID / application ID
  --display-name <"My App">                       Name under the app icon
  --team <ABCDE12345>                             Apple development team ID
  --github [<owner/>repo]                         Create a GitHub repository with gh and push
  --public                                        With --github: public instead of private
  --skip-install                                  Don't install dependencies
  --skip-git                                      Don't initialize git
  -y, --yes                                       Don't ask; use options and defaults
  --list                                          List the templates
  -h, --help                                      Show this help`

const { values: flags, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    template: { type: 'string', short: 't' },
    branch: { type: 'string' },
    directory: { type: 'string' },
    id: { type: 'string' },
    'display-name': { type: 'string' },
    team: { type: 'string' },
    github: { type: 'string' },
    public: { type: 'boolean', default: false },
    'skip-install': { type: 'boolean', default: false },
    'skip-git': { type: 'boolean', default: false },
    yes: { type: 'boolean', short: 'y', default: false },
    list: { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
  strict: true,
})

if (flags.help) {
  console.log(usage)
  process.exit(0)
}
if (flags.list) {
  for (const t of templates) console.log(`${t.id.padEnd(12)} ${t.label} (${t.repo})${t.hint ? ` - ${t.hint}` : ''}`)
  process.exit(0)
}

const interactive = !flags.yes && process.stdin.isTTY === true && !p.isCI()

// ---------------------------------------------------------------------------------------------
// Helpers

/** The directory this run created, removed again when the run is cancelled or fails. */
let created: string | undefined

async function cleanup() {
  if (created) await rm(created, { recursive: true, force: true })
}

function fail(message: string): never {
  if (interactive) p.cancel(message)
  else console.error(`\x1b[31m${message}\x1b[0m`)
  process.exit(1)
}

async function abort(message: string): Promise<never> {
  await cleanup()
  fail(message)
}

/** Unwraps a prompt answer, ending the run when the user pressed Ctrl+C or Esc. */
async function answer<T>(value: T): Promise<Exclude<T, symbol>> {
  if (p.isCancel(value)) await abort('Cancelled.')
  return value as Exclude<T, symbol>
}

/** Asks for a value unless it was given as an option. Non-interactive runs take the default or stop. */
async function ask(options: {
  flag: string
  given: string | undefined
  message: string
  fallback?: string
  optional?: boolean
  validate: (value: string) => string | undefined
}): Promise<string> {
  const { flag, given, message, fallback, optional, validate } = options
  if (given !== undefined) {
    const error = validate(given)
    if (error) await abort(`${flag}: ${error}`)
    return given
  }
  if (!interactive) {
    if (fallback !== undefined || optional) return fallback ?? ''
    return abort(`Missing ${flag}.\n\n${usage}`)
  }
  const value = await answer(
    await p.text({
      message,
      placeholder: fallback ?? (optional ? 'leave empty to skip' : undefined),
      defaultValue: fallback,
      validate: (value) => {
        if (!value) return fallback !== undefined || optional ? undefined : 'Required.'
        return validate(value)
      },
    }),
  )
  return value || fallback || ''
}

async function exec(command: string[], cwd: string) {
  try {
    const child = Bun.spawn(command, { cwd, stdin: 'ignore', stdout: 'pipe', stderr: 'pipe' })
    const [out, err, code] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ])
    return { ok: code === 0, output: `${out}${err}`.trim() }
  } catch (error) {
    return { ok: false, output: String(error) }
  }
}

function tail(output: string, lines = 15) {
  return output.split('\n').slice(-lines).join('\n')
}

function warn(message: string) {
  if (interactive) p.log.warn(message)
  else console.warn(message)
}

/** Runs one step under a spinner. A failed step either stops the run or is reported and skipped. */
async function step(
  title: string,
  run: () => Promise<{ ok: boolean; output?: string }>,
  onError: 'abort' | 'warn',
  done = title,
): Promise<boolean> {
  const spinner = p.spinner()
  if (interactive) spinner.start(title)
  else console.log(`${title}...`)
  const result = await run()
  if (result.ok) {
    if (interactive) spinner.stop(done)
    return true
  }
  if (interactive) spinner.error(`${title} failed`)
  else console.error(`${title} failed`)
  if (result.output) {
    if (interactive) p.log.message(tail(result.output))
    else console.error(tail(result.output))
  }
  if (onError === 'abort') await abort(`${title} failed.`)
  return false
}

const kebabCase = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

/** Accepts a template id, `owner/repo[#ref]`, `github:owner/repo`, a git URL or a local path. */
function resolveTemplate(input: string): { label: string; url: string; branch?: string } {
  const known = templates.find((t) => t.id === input)
  const [location = input, ref] = (known?.repo ?? input).split('#')
  const branch = ref || known?.branch
  const label = known?.label ?? basename(location.replace(/\/+$/, '')).replace(/\.git$/, '')
  if (existsSync(location)) return { label, url: `file://${resolve(location)}`, branch }
  const github = location.replace(/^github:/, '').match(/^([\w.-]+)\/([\w.-]+?)(?:\.git)?$/)
  if (github) return { label, url: `https://github.com/${github[1]}/${github[2]}.git`, branch }
  return { label, url: location, branch }
}

const fields: Record<
  FieldKey,
  {
    flag: string
    message: string
    fallback: (name: string) => string | undefined
    optional?: boolean
    validate: (value: string) => string | undefined
  }
> = {
  id: {
    flag: '--id',
    message: 'Bundle ID (iOS) and application ID (Android)',
    fallback: (name) => `com.example.${name.toLowerCase()}`,
    validate: (value) =>
      /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/.test(value)
        ? undefined
        : 'Use a lowercase reverse-DNS identifier, e.g. com.acme.myapp',
  },
  displayName: {
    flag: '--display-name',
    message: 'Display name (under the app icon)',
    fallback: (name) => name,
    validate: (value) => (value.trim() ? undefined : 'Required.'),
  },
  team: {
    flag: '--team',
    message: 'Apple development team ID',
    fallback: () => undefined,
    optional: true,
    validate: (value) => (/^[A-Z0-9]{10}$/.test(value) ? undefined : 'A team ID is 10 uppercase letters or digits.'),
  },
}

function fill(text: string, values: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)
}

/** Fills placeholders; an argument that comes out empty is dropped together with the --flag before it. */
function fillCommand(command: string[], values: Record<string, string>) {
  const result: string[] = []
  for (const arg of command) {
    const filled = fill(arg, values)
    if (/\{\w+\}/.test(arg) && filled === '') {
      if (result.at(-1)?.startsWith('-')) result.pop()
      continue
    }
    result.push(filled)
  }
  return result
}

function detectInstall(directory: string): string[] | undefined {
  if (!existsSync(join(directory, 'package.json'))) return undefined
  if (existsSync(join(directory, 'pnpm-lock.yaml'))) return ['pnpm', 'install']
  if (existsSync(join(directory, 'yarn.lock'))) return ['yarn', 'install']
  if (existsSync(join(directory, 'package-lock.json'))) return ['npm', 'install']
  return ['bun', 'install']
}

// ---------------------------------------------------------------------------------------------
// Questions

if (positionals.length > 1) fail(`Expected one app name, got: ${positionals.join(' ')}`)
if (!Bun.which('git')) fail('git is required.')

if (interactive) p.intro(' create-nitro-template ')

// 1. Template
let templateInput = flags.template
if (templateInput === undefined) {
  const first = templates[0] ?? fail('No templates configured; pass --template.')
  if (!interactive) templateInput = first.id
  else {
    const choice = await answer(
      await p.select<Template | 'other'>({
        message: 'Template',
        options: [
          ...templates.map((t) => ({ value: t, label: t.label, hint: t.hint })),
          { value: 'other' as const, label: 'Other…', hint: 'git URL, owner/repo or local path' },
        ],
      }),
    )
    templateInput =
      choice === 'other'
        ? await answer(
            await p.text({
              message: 'Template repository',
              placeholder: 'owner/repo, https://…/repo.git or ./path',
              validate: (value) => (value ? undefined : 'Required.'),
            }),
          )
        : choice.id
  }
}
const template = resolveTemplate(templateInput)
if (flags.branch) template.branch = flags.branch

// 2. Name and directory
const name = await ask({
  flag: '<Name>',
  given: positionals[0],
  message: 'App name',
  validate: (value) =>
    /^[A-Za-z][A-Za-z0-9]*$/.test(value) ? undefined : 'Letters and digits, starting with a letter, e.g. MyApp',
})
const directory = resolve(
  await ask({
    flag: '--directory',
    given: flags.directory,
    message: 'Directory',
    fallback: `./${kebabCase(name)}`,
    validate: (value) => {
      const path = resolve(value)
      return existsSync(path) && readdirSync(path).length > 0 ? `${path} already exists and is not empty.` : undefined
    },
  }),
)

// 3. Download now, so the template's manifest can decide the remaining questions.
await mkdir(directory, { recursive: true })
created = directory
process.on('SIGINT', () => void cleanup().then(() => process.exit(130)))

const clone = ['git', 'clone', '--quiet', '--depth', '1', ...(template.branch ? ['--branch', template.branch] : [])]
await step(
  `Downloading ${template.label}`,
  () => exec([...clone, template.url, directory], process.cwd()),
  'abort',
  `Downloaded ${template.label}`,
)

const manifestPath = join(directory, 'create-template.json')
let manifest: TemplateManifest = {}
if (existsSync(manifestPath)) {
  try {
    manifest = await Bun.file(manifestPath).json()
  } catch (error) {
    await abort(`create-template.json in the template is not valid JSON: ${error}`)
  }
}
const templateName = manifest.name ?? template.label

// 4. Values the template asks for
const values: Record<string, string> = { name, kebabName: kebabCase(name) }
const given: Record<FieldKey, string | undefined> = {
  id: flags.id,
  displayName: flags['display-name'],
  team: flags.team,
}
for (const key of manifest.fields ?? []) {
  const field = fields[key] ?? (await abort(`create-template.json: unknown field "${key}".`))
  values[key] = await ask({ ...field, given: given[key], fallback: field.fallback(name) })
}

// 5. Setup choices
const installCommand = manifest.install ?? detectInstall(directory)
const install =
  installCommand !== undefined &&
  !flags['skip-install'] &&
  (!interactive || (await answer(await p.confirm({ message: `Install dependencies? (${installCommand.join(' ')})` }))))

const git = !flags['skip-git'] && (!interactive || (await answer(await p.confirm({ message: 'Initialize git?' }))))

let github: { repo: string; visibility: 'private' | 'public' } | undefined
if (git && flags.github !== undefined) {
  github = { repo: flags.github || values.kebabName!, visibility: flags.public ? 'public' : 'private' }
} else if (git && interactive && Bun.which('gh')) {
  if (await answer(await p.confirm({ message: 'Create a GitHub repository and push?', initialValue: false }))) {
    const repo = await answer(
      await p.text({
        message: 'Repository ([owner/]name)',
        placeholder: values.kebabName,
        defaultValue: values.kebabName,
      }),
    )
    const visibility = await answer(
      await p.select<'private' | 'public'>({
        message: 'Visibility',
        options: [
          { value: 'private', label: 'Private' },
          { value: 'public', label: 'Public' },
        ],
      }),
    )
    github = { repo, visibility }
  }
}
if (github && !Bun.which('gh')) await abort('Creating a GitHub repository needs the GitHub CLI (gh).')

// 6. Summary
if (interactive) {
  const rows: [string, string | undefined][] = [
    ['Template', template.label],
    ['App name', name],
    ['Bundle ID', values.id],
    ['Display name', values.displayName],
    ['Apple team', manifest.fields?.includes('team') ? values.team || 'not set' : undefined],
    ['Directory', relative(process.cwd(), directory)],
    ['Install', install ? 'yes' : 'no'],
    ['Git', git ? 'yes' : 'no'],
    ['GitHub', github ? `${github.repo} (${github.visibility})` : undefined],
  ]
  p.note(
    rows
      .filter((row): row is [string, string] => row[1] !== undefined)
      .map(([label, value]) => `${label.padEnd(14)}${value}`)
      .join('\n'),
    'Summary',
  )
  if (!(await answer(await p.confirm({ message: 'Create the app?' })))) await abort('Cancelled.')
}

// ---------------------------------------------------------------------------------------------
// Create

await step(
  'Applying the template',
  async () => {
    await rm(join(directory, '.git'), { recursive: true, force: true })
    for (const path of [...(manifest.remove ?? []), 'create-template.json'])
      await rm(join(directory, path), { recursive: true, force: true })
    for (const [file, content] of Object.entries(manifest.write ?? {}))
      await Bun.write(join(directory, file), fill(content, values))
    for (const { file, pattern, replacement } of manifest.replace ?? []) {
      const path = join(directory, file)
      if (!existsSync(path)) continue
      const text = await Bun.file(path).text()
      await Bun.write(
        path,
        text.replace(new RegExp(pattern, 'm'), () => fill(replacement, values)),
      )
    }
    if (manifest.rename) return exec(fillCommand(manifest.rename, values), directory)
    // No rename command: set the package name, the one convention every JavaScript template shares.
    const packagePath = join(directory, 'package.json')
    if (existsSync(packagePath)) {
      const text = await Bun.file(packagePath).text()
      await Bun.write(packagePath, text.replace(/"name":\s*"[^"]*"/, `"name": "${values.kebabName}"`))
    }
    return { ok: true }
  },
  'abort',
  `Applied ${templateName}`,
)
created = undefined // The app is kept from here on, even if a later step fails.

// Git before installing, so install scripts that configure git (NitroTemplate's hooks) find the repository.
if (git)
  await step('Initializing git', () => exec(['git', 'init', '--quiet', '--initial-branch', 'main'], directory), 'warn')

let installed = false
if (install && installCommand) {
  installed = await step(
    'Installing dependencies',
    // Retried once: postinstall downloads (e.g. @bugsnag/cli's binary) are occasionally flaky.
    async () => {
      const first = await exec(installCommand, directory)
      return first.ok ? first : exec(installCommand, directory)
    },
    'warn',
    'Installed dependencies',
  )
}

let committed = false
if (git) {
  committed = await step(
    'Creating the first commit',
    async () => {
      const add = await exec(['git', 'add', '--all'], directory)
      if (!add.ok) return add
      // The template already passes its own pre-commit checks.
      const commit = await exec(
        ['git', 'commit', '--quiet', '--no-verify', '-m', `Initial commit from ${templateName}`],
        directory,
      )
      if (!commit.ok) commit.output += '\n\nSet git user.name and user.email, then commit manually.'
      return commit
    },
    'warn',
    'Created the first commit',
  )
}

if (github) {
  if (!committed) warn('Skipped GitHub: there is no commit to push.')
  else {
    const { repo, visibility } = github
    await step(
      `Creating ${repo} on GitHub`,
      () =>
        exec(
          ['gh', 'repo', 'create', repo, `--${visibility}`, '--source', '.', '--remote', 'origin', '--push'],
          directory,
        ),
      'warn',
      `Created ${repo} on GitHub`,
    )
  }
}

// ---------------------------------------------------------------------------------------------
// Done

const cd = relative(process.cwd(), directory)
const next = [
  ...(cd === '' ? [] : [`cd ${cd.includes(' ') ? `"${cd}"` : cd}`]),
  ...(!installed && installCommand ? [installCommand.join(' ')] : []),
  ...(manifest.next ?? []),
]
const title = `Created ${values.displayName ?? name}`
if (interactive) {
  p.note(next.join('\n'), 'Next steps')
  p.outro(manifest.notes ? `${title}. ${manifest.notes}` : title)
} else {
  console.log(`\n${title} in ${directory}\n\nNext:\n${next.map((line) => `  ${line}`).join('\n')}`)
  if (manifest.notes) console.log(`\n${manifest.notes}`)
}
