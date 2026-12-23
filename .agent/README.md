# .agent/

Everything an agent needs to work in this repo: working rules, persistent memory, and reusable skills.

## Folder layout

* **rules.md** — working rules to follow. Read before making any changes.
* **specs/** — persistent memory: feature requirements, architecture, and product design.
* **skills/** — specialized workflows. One folder per skill, each with a `SKILL.md`.

## Specs

The specs folder is the harness's persistent memory: the source of truth for feature requirements, architecture, and product design. Conversation context is ephemeral — anything that must survive a session belongs in a spec here.

* **active**: Features currently in development. One spec per feature, named `kebab-case.md`.
* **archive**: Completed specs for historical reference.
* **architecture**: System-wide technical specs (API schema, DB design).

### Memory workflow

1. **Read before you work**: check `architecture/` and `active/` for relevant context before making changes.
2. **Update as you go**: record decisions (with rationale), progress, and open questions in the active spec — never rely on conversation memory alone.
3. **Archive when done**: when a feature is implemented, move its spec from `active/` to `archive/` and mark it implemented with a date. `archive/` is the record of what the project has shipped.

## Skills

* **caveman** (`skills/caveman/`) — terse caveman voice: answer first, fluff gone, every technical fact kept. Activated by "caveman mode", "be brief", or "less tokens"; stays on until "stop caveman" or "normal mode".