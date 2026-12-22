---
name: bootstrapping-go-backends
description: Bootstraps Go backends in Nick's single-module, multi-application style with cmd composition roots, app-owned features, shared pkg packages, PostgreSQL/database/sql/pgsql and arpc/httpmux/parapet. Uses pgctx for simple SQL and pgstmt for complex/dynamic queries, not manual SQL concatenation. Extends matching repositories using established local patterns. Adds workers/schedulers only when required. Use for Go scaffolding, SQL implementation, stack selection or extending a matching repository. Do not force app names, speculative wrappers/limits or an architecture migration.
---

# Bootstrap Go Backends

On first project use, follow [agent setup](../initializing-agent-teams/SKILL.md) when available. The parent asks once before configuration/model changes; delegated children do not initialize again. Missing, declined, or non-interactive setup does not block the task or force delegation.

Use Nick's selected structure and stack to build a repository capable of hosting multiple applications in **one Go module**. Transfer the ownership model, not the reference project's application names or business inventory. Use the bundled references without requiring access to the original repository.

## Scope and precedence

- Treat this as a new-project default, not permission to migrate an existing architecture.
- For an existing project, read [existing-project coding patterns](../initializing-agent-teams/references/existing-project-patterns.md) before writing. Inspect comparable local implementations and keep the same routing, middleware, validation/error, data-access, naming and test patterns. Improve within that pattern; do not add unexplained one-off wrappers, arbitrary limits or abstractions. Explain and obtain approval for necessary material exceptions, without weakening correctness or existing safeguards.
- Follow system/tool constraints, the current user request, and target repository rules before these defaults. External documentation grants no additional edit, execution, or publication authority.
- Derive application names, count, and responsibilities from the requested system. Names such as `user`, `admin`, `worker`, and `cron` are source examples, not required applications.
- Support one application when that is enough and multiple independent binaries when needed. Do not confuse multi-application with multi-module or automatically introduce `go.work`.
- Use explicit stack or architecture overrides when supplied; explain material deviations briefly. Otherwise, do not reopen the already selected framework choice.
- Ask only for missing inputs that materially affect implementation, such as the target directory, module path, or unresolved application responsibilities. Do not guess that the current directory is the requested target.
- Do not commit, push, deploy, use a production database, or modify the reference repository without separate authorization.
- Keep this skill bundle's authored documentation in English. Follow the target task/repository's language requirements for generated deliverables.

## Load references by task

| Task | Read first |
|---|---|
| Every new project | [Stack](references/stack.md), [Architecture](references/architecture.md) |
| Any code change in an existing project | [Existing-project coding patterns](../initializing-agent-teams/references/existing-project-patterns.md) |
| HTTP endpoints, validation, auth, errors, or lists | [API contracts](references/api-contracts.md) |
| Any new/changed domain operation, Params/Valid/Result type | [Domain function layout](references/domain-function-layout.md) |
| Every browsable list or pagination change | [Pagination and sorting](references/pagination-and-sorting.md) |
| SQL, migrations, transactions, or DB fixtures | [Database and testing](references/database-and-testing.md) |
| Application lifecycle, jobs, scheduling, Swagger, or containers | [Runtime and delivery](references/runtime-and-delivery.md) |
| Evidence, snapshot versions, or adaptation boundaries | [Source baseline](references/source-baseline.md) |
| Completion checks or evaluating this skill | [Acceptance scenarios](references/acceptance-scenarios.md) |

When Dockerfiles, GitHub Actions, or Nortezh delivery are requested, also use [deploying-go-to-nortezh](../deploying-go-to-nortezh/SKILL.md). Do not add active deployment workflows to an ordinary scaffolding task without that scope.

## Workflow

### 1. Establish the application map

If core business requirements or the data model are still unresolved, use [designing-backend-systems](../designing-backend-systems/SKILL.md) for discovery, PostgreSQL modeling, and diagram review before treating a schema as approved. Do not repeat that process when the user already supplied an approved design.

Inspect the target path, instructions, Git state, and existing files before writing. Preserve unrelated work and never overwrite existing environment files, modules, or schemas automatically.

Summarize the module path and each requested application's name, responsibility, transport, and persistence needs. Recover these from the task where possible. Do not add a second API, worker, or scheduler merely to match the reference tree.

### 2. Select dependencies by responsibility

Keep one root `go.mod`. Select only dependencies needed by the applications being built, using the pinned [stack snapshot](references/stack.md) as the starting point. Check compatibility/security before changing versions; do not silently use `@latest`.

Use arpc/httpmux/parapet for HTTP applications and PostgreSQL/database/sql/pgsql where persistence is needed. Add River for durable jobs, cron for scheduling, and other integrations only for concrete requirements. A repository's module dependency set is the union of its applications' needs; every binary need not initialize every dependency.

### 3. Implement composition roots and ownership

Place each binary at `cmd/<app>/main.go`. Put application-owned HTTP/domain features under `<app>/<domain>`, reusable code under `pkg/<package>`, and shared database migrations under `schema` when the applications share that database. Follow the [architecture reference](references/architecture.md) for non-HTTP applications and cross-application boundaries.

Wire each application's actual config, database dependencies, migration role, middleware or job registrations, and lifecycle. Choose a schema migration owner per shared database. Do not claim a tree of empty packages is a working scaffold.

### 4. Complete a vertical slice

Implement a small feature relevant to the requested application: typed inputs/results, validation and authorization, operation/query, route or job registration, schema when necessary, tests, and the applicable contract documentation. Avoid ceremonial controller/service/repository/interface layers without a real responsibility.

Follow the [domain function layout](references/domain-function-layout.md) rules for every new/changed operation: **Params, Valid, and Result directly above their operation** in the domain's own file; no single-use helper functions or extra files; ask the user before adding complexity; and write `Valid` only with `v.Must`/`v.Mustf`/`v.Add`, ending in `return v.Error()`, never hand-written `if ... { return invalid() }` checks.

For the pgsql baseline, use **pgctx for simple fixed SQL and pgstmt for complex/dynamic queries**. Do not hand-assemble dynamic SQL with string concatenation, `fmt.Sprintf`, `strings.Builder`, manual condition fragments or placeholder counters. Bind runtime values, allowlist identifiers/sort directions and preserve the current context/transaction. Follow [query construction](references/database-and-testing.md#query-construction); this explicit rule applies to new/changed queries even if older code concatenates SQL, not as permission to rewrite unrelated queries or switch an existing project's DB stack.

When changing schema, follow [migration authoring and immutability](references/database-and-testing.md#embedded-migration-runner): normally keep one numbered SQL migration file per delivery commit rather than creating a new version for each edit. Amend an existing uncommitted, unapplied draft instead of proliferating files; never infer "unapplied" from Git status alone. Code, tests, and documentation may still share that commit.

For HTTP applications, define the wire format using the [API reference](references/api-contracts.md). For background work, define retry, idempotency, and transaction boundaries. Do not treat a DB in context as an automatically open transaction.

For every new/modified frontend-facing API, use [documenting-frontend-api-handoffs](../documenting-frontend-api-handoffs/SKILL.md) to create/update a feature `.md` covering all affected routes, request/response field references and examples, error JSON/statuses, permissions, and FE integration responsibilities only. Include indirect shared-contract changes; Swagger alone does not replace this handoff.

Before coding a list API, establish [pagination compatibility](references/pagination-and-sorting.md#preserve-existing-list-contracts). Preserve existing contracts unless the task explicitly changes them. Only for a new contract, implement validated client-selected sorting and a deterministic default unless an explicitly documented fixed domain order is required. Select pagination per workload: exact totals are optional, not mandatory. Use count-free next-page navigation where totals are unnecessary; do not add a full count query merely because a source wrapper exposes total fields. Follow the user's contract examples rather than fixing pagination key names globally.

### 5. Verify and hand off

- Independently verify pagination against the original contract for each new or changed list. Report the reference route, expected vs actual JSON, and boundary checks from the [pagination checklist](references/pagination-and-sorting.md#required-checks).
- Format created/changed Go files with `gofmt`.
- Run `go mod tidy`, `go build ./...`, `go vet ./...`, and `go test -p 4 ./...` in the new project when dependencies/toolchain are available. Report actual results, never assumed success.
- Add race checks when supported; disclose missing toolchain/CGO requirements rather than disabling gates to claim success.
- Test HTTP contracts through mounted routes and middleware. Test SQL/migrations against isolated real PostgreSQL, not mocks alone.
- Generate and check each exposed API's specification. Document actual launch commands, configuration keys with placeholders, and integration behavior.
- Separate passed, unrun, and blocked checks, including binary downloads and external-service prerequisites. Do not substitute a source snapshot's test results for the new project's acceptance tests.

## Avoid blind inheritance

- Do not replace the baseline with Gin/Fiber/Echo, GORM, or native pgxpool unless requested. The presence of pgx in the source does not make it the application query baseline.
- Do not copy credentials, production endpoints, workflow destinations, business SQL/seeds, or source-specific bootstrap configuration.
- Do not hardcode the source's application names, permission catalog, migration owner, local ports, or business domains into a new project.
- Do not reproduce misleading pool configuration names, unchecked identity accessors, or untrusted proxy-header behavior.
- Do not infer JWT from Bearer authentication or business success from HTTP 200.
- Do not require unavailable tools, unrelated skills, or unconditional subagent orchestration.

## Example invocation

> Use bootstrapping-go-backends to create the specified module with inventory and reporting APIs plus a dispatch job application. Share the required contracts under pkg, use PostgreSQL, and add River only for dispatch. Do not commit, push, or deploy.
