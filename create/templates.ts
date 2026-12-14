// Templates offered by the wizard. Add an entry to offer another repository.
//
// A template is any git repository. To tailor how it is created, add `create-template.json`
// at its root (see TemplateManifest in index.ts and this repository's own file). Without one,
// the repository is copied as is, `package.json` "name" is set and dependencies are installed.

export interface Template {
  /** Short key for `--template <id>`. */
  id: string
  /** Shown in the picker. */
  label: string
  hint?: string
  /** `owner/repo` on GitHub, a git URL or a local path. */
  repo: string
  /** Branch or tag; the default branch when omitted. */
  branch?: string
}

export const templates: Template[] = [
  {
    id: 'nitro',
    label: 'NitroUI app',
    hint: 'tabs, Liquid Glass, RevenueCat, Bugsnag, Firebase Analytics',
    repo: 'nhonn/NitroTemplate',
  },
]
