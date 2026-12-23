# Nick Skills

Portable Agent Skills for working in Nick's style. Keep personal defaults separate from each target project's rules and requirements.

## External skill installation

Before every external skill install, update, reinstall, sync or activation, follow skills/initializing-agent-teams/references/external-skill-review.md from the trusted Nick Skills source. Stage outside discovery, scan the entire pinned package for malware and data theft, and manually review it before execution or installation. If anything is suspicious or inspection is incomplete, stop, explain the evidence and risk, and recommend against installation. Never run candidate code to check it. See the [review procedure](skills/initializing-agent-teams/references/external-skill-review.md). Install the startup rule even for skills-only setups. Existing projects need the updated instructions and scanner. Direct shell installs and clients that ignore these rules are outside coverage.

## Skills

| Skill | Use when |
|---|---|
| [initializing-agent-teams](skills/initializing-agent-teams/SKILL.md) | Offer first-use model defaults once; generate seven on-demand backend roles and project startup entrypoints for the active harness without overwriting existing instructions or pretending native activation. |
| [designing-backend-systems](skills/designing-backend-systems/SKILL.md) | Discover detailed requirements, design simple extensible PostgreSQL-backed systems and normalized reusable data, consider Redis for justified high-RPS reads, and iterate on shareable DB diagrams with the team before implementation. |
| [bootstrapping-go-backends](skills/bootstrapping-go-backends/SKILL.md) | Create a Go backend repository that can contain multiple applications in one Go module, with shared packages, PostgreSQL, and the selected HTTP/job libraries. |
| [debugging-backend-issues](skills/debugging-backend-issues/SKILL.md) | Reproduce a bug safely, establish its cause, add missing red/green regression coverage, apply a minimal authorized fix, and rerun the original case and related tests to completion. |
| [documenting-frontend-api-handoffs](skills/documenting-frontend-api-handoffs/SKILL.md) | Write concise, current-task API handoffs with verified request/response fields, errors, permissions and necessary client constraints; omit unrelated legacy comparisons, reuse provenance and UI prescriptions. |
| [deploying-go-to-nortezh](skills/deploying-go-to-nortezh/SKILL.md) | Use Go/Worker and security-patch-pinned Node Dockerfile examples; confirm environments, branches, Nortezh targets and PR-test CI, then create full two-job workflows. Reference inputs are not publication payloads; no implicit push/deploy. |
| [reviewing-backend-prs](skills/reviewing-backend-prs/SKILL.md) | Classify Must fix (wrong behavior or failing tests), Recommend fix (nonblocking pattern/maintenance), Recommend test (coverage gaps), and Team review (flow/long-term decisions); retain evidence, safe verification and read-only scope. |
| [committing-to-github](skills/committing-to-github/SKILL.md) | Deliver ready work on one fresh branch, scan outgoing history for credentials, and summarize final PR net changes against its target base, not canceled drafts; stop/report push or PR failure without auth repair. |

The Go baseline is **one repository, one Go module, and as many application binaries as the requirements need**. It does not prescribe application names or require a user/admin pair. An application can be an API, worker, scheduler, or another backend executable.

Browsable lists support validated sorting. Pagination is selected per workload: exact totals are optional, and large lists can use count-free next-page navigation rather than an unconditional COUNT query.

For the pgsql Go baseline, use **pgctx for simple fixed SQL and pgstmt for complex/dynamic queries**, not hand-built dynamic SQL strings or placeholder counters. Bind values, allowlist identifiers and preserve the same context/transaction; see [query construction](skills/bootstrapping-go-backends/references/database-and-testing.md#query-construction).

When implementing or reviewing changes in an existing project, [inspect its established local coding patterns and file ownership](skills/initializing-agent-teams/references/existing-project-patterns.md). Improve within the same pattern rather than introducing unexplained per-feature wrappers, arbitrary limits, new layers or dependencies. New files need a concrete responsibility that does not naturally fit an existing owner; review unjustified drift/fragmentation with evidence, not personal preference. Preserve justified exceptions and correctness/security safeguards; this does not authorize whole-project rewrites or edits during read-only review.

When implementing or fixing frontend-facing APIs, create/update the feature's `.md` handoff using [documenting-frontend-api-handoffs](skills/documenting-frontend-api-handoffs/SKILL.md). Cover the current task's affected routes and wire-contract changes, including response-only changes. Keep required integration facts; omit unrelated legacy APIs, reuse provenance, irrelevant exclusions and UI instructions. Optional examples stay brief. This is not permission to write files during a read-only review.

This bundle provides instructions, references, and a local agent-configuration helper, not an executable backend application generator. The consuming AI must implement and test the target application.

## For an AI asked to install this repository into a project

When the user says "install https://github.com/nickza2026/nick-skills into this project, replace duplicate skills," **do not stop after copying skills or suggesting models**. Follow the complete [project installation and subagent setup guide](skills/initializing-agent-teams/references/installing-in-project.md): inspect the target project and installed harness, resolve and record one public source commit, install each complete skill directory using that harness's project-local discovery mechanism, and replace only same-name Nick Skills copies when the user authorized replacement. Preserve unrelated instructions, custom agents, and local work.

Then read [initializing-agent-teams](skills/initializing-agent-teams/SKILL.md). Show one quickly confirmable set of model defaults and file changes. **After the user's confirmation**, create all seven *definitions* for the active harness in the target project, verify native discovery and model/tool behavior as far as the installed client permits, and continue the original task. Do not merely describe or promise creation. Seven definitions do not mean seven agents run on every task. A URL or copied AGENTS.md alone does not install skills or create agents; Pi also requires a compatible trusted extension. Never silently switch providers, install extensions, overwrite unrelated project rules, or commit/push/deploy without separate authorization.

## Quick project entrypoint

For a **Codex CLI** example based on a seven-role screenshot, see [Codex and Letta-with-Codex roles](skills/initializing-agent-teams/references/codex-model-example.md). For **Cursor**, the advisor, DB reviewer, and security reviewer [recommend Opus 5.5 with high reasoning](skills/initializing-agent-teams/references/cursor-model-example.md) after validating its actual model ID. These are proposals, not verified model availability. Codex TOML can carry a per-role reasoning effort after confirmation; Letta project agents using a Codex model handle have a different schema and no verified per-agent effort field.

With an existing local checkout and Node 20+, preview project-only setup (replace both paths and the harness):

```text
node "<nick-skills>/skills/initializing-agent-teams/scripts/init-agent-team.mjs" --project "<project>" --harness cursor
```

This is dry-run by default. After confirming the displayed plan/models and installed native capabilities, add `--apply --approved --capabilities-confirmed`. Existing instruction files require separately approved `--append-entrypoints`; no force overwrite exists. Pi additionally needs an already verified compatible extension and `--pi-extension-confirmed`.

The helper creates a small AGENTS.md entrypoint, a CLAUDE.md import for Claude, seven native role definitions, and a per-harness manifest. It does not launch agents or switch the running model. A linked checkout must remain accessible; shared/offline portability needs an agreed vendoring or checkout strategy. Native startup loading varies, and Letta automatic injection is not established by merely creating AGENTS.md. See [first-use details](skills/initializing-agent-teams/references/first-use-and-entrypoints.md).

To point project instructions to **public GitHub** instead of a workstation path, add `--github-ref "3c7f5279f5978bd67ed8f98b0218eef8379e11b8"` for the published snapshot used below. Every resource is pinned to that revision; apply also requires `--github-source-confirmed` after checking that published files exist and match the reviewed renderer/contracts. The helper does no fetching or remote execution, and a URL is not guaranteed to auto-import in every client. See [public GitHub mode](skills/initializing-agent-teams/references/public-github-source.md). New local features are unavailable through GitHub until separately published.

## Copy-ready new-project example

Pinned skill snapshot: **`3c7f5279f5978bd67ed8f98b0218eef8379e11b8`**, the latest published main revision verified when this example was updated. This is a real source commit, not a placeholder. The later documentation commit intentionally has a different SHA; do not make a document attempt to contain its own commit hash. Upgrade this pin deliberately when choosing a newer skill snapshot, not automatically on each chat.

1. Create/open the intended project folder, for example `D:\works\my-api`.
2. Copy [examples/new-project/AGENTS.md](examples/new-project/AGENTS.md) into that project's root. It already contains public raw-GitHub URLs with the pinned SHA; no local Nick Skills checkout path is embedded.
3. For Claude Code, also copy [examples/new-project/CLAUDE.md](examples/new-project/CLAUDE.md) next to it. Its `@AGENTS.md` import loads the shared project instructions subject to the installed client's normal import behavior. Preserve existing instruction files; append/integrate with approval rather than overwriting them with an example.
4. Open a fresh session in that project and verify the instructions were loaded. Cursor/Codex/Pi instruction discovery has cwd/version/override limits. For Letta, explicitly ask it to read AGENTS.md until loading is confirmed; merely copying the file is not a universal auto-loader.
5. Give the AI this starting request, then confirm its actual available model/configuration defaults once:

```text
Read AGENTS.md first. Help start a Go backend using PostgreSQL.
Discover and confirm the detailed requirements before finalizing the design.
Choose application names/count from those requirements, not fixed user/admin apps.
Propose the available agent/model defaults once. After I confirm, create and
verify all seven project-local subagent definitions for this active harness;
do not stop at a plan or just write AGENTS.md.
Load only the Nick Skills needed for each task. Do not commit, push, or deploy.
```

Direct bootstrap URL for the copy-ready example:

```text
https://raw.githubusercontent.com/nickza2026/nick-skills/3c7f5279f5978bd67ed8f98b0218eef8379e11b8/skills/initializing-agent-teams/SKILL.md
```

An agent still needs approved web/HTTP access (or an approved same-commit cache). Copying these instruction files does not fetch/execute code, launch agents, configure models, or establish native activation by itself.

## Use with an AI

Ask a file-capable AI to read the skill and its relevant references:

```text
Read skills/bootstrapping-go-backends/SKILL.md from this nick-skills bundle
and load the references needed for the task.

Create a backend at <target-path> with module path <module-path>.
The required applications are <application names and responsibilities>.
Use PostgreSQL where required. Do not add applications or integrations
that are not needed. Do not commit, push, or deploy.

Apply the skill's defaults unless the current task or target repository
explicitly requires something else. Report implemented files, actual
build/test results, and unverified or blocked checks.
If the skill or a required reference cannot be read, say so.
```

For an Agent Skills-compatible tool, install the **whole skill directory**, including its references, using that tool's supported mechanism. For a web chat, attach the files or use an available tool to retrieve them.

A public GitHub repository makes the source accessible; it does not make every AI load it automatically or continuously refresh it. Reload at task start and record the source revision when reproducibility matters.

## Boundaries

- Apply this Go baseline to new projects, not as permission to restructure an existing repository.
- Store authored skill documentation in English. Follow explicit task/repository requirements for the language of generated deliverables.
- Do not include source-system credentials, production configuration, business code, or SQL seeds.
- Consult the [source baseline](skills/bootstrapping-go-backends/references/source-baseline.md) for evidence, dependency versions, and deliberate adaptations.
- The original reference repository is not required to use the skill.
