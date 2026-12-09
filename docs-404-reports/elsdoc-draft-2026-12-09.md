# ELSDOC draft — ePortal links to a page that does not exist (/kc-agent-monitoring/)

*Draft only. Not created in Jira.*

## Outcome

The "Nagios & Zabbix support" section of the ePortal guide no longer sends readers to the
docs 404 page.

## Problem

`docs/eportal/README.md` links twice to `/kc-agent-monitoring/`. That page is not in the built
site, is not in `docs/.vuepress/routes.json`, and no file under `docs/` contains the string
`kc-agent-monitoring` other than these two links. Both links therefore render the 404 page on
docs.tuxcare.com. The only Nagios/Zabbix content in the repository is the section that holds
the broken links, so there is no in-repo page they could have meant.

Verified against `gh-pages` @ `67b91a7` (deployed 2026-12-08) and `master` @ `e37326d`.

| File | Line | Current | Fix |
| --- | --- | --- | --- |
| docs/eportal/README.md | 1890 | `[Nagios](/kc-agent-monitoring/#nagios-plugin)` | Point at the correct page, or unlink the word "Nagios" |
| docs/eportal/README.md | 1891 | `[Zabbix](/kc-agent-monitoring/#zabbix-template)` | Point at the correct page, or unlink the word "Zabbix" |

Current text (docs/eportal/README.md:1887–1891):

```markdown
## Nagios & Zabbix support

KernelCare.ePortal since version 1.2 supports server monitoring similar to
[Nagios](/kc-agent-monitoring/#nagios-plugin)
& [Zabbix](/kc-agent-monitoring/#zabbix-template) monitoring.
```

**Open question for the product owner — needed before this can be fixed.** Was there a
`kc-agent-monitoring` page (KernelCare agent monitoring) that was dropped or never migrated to
docs.tuxcare.com? If it exists somewhere, the links should point there. If it does not, the two
links should become plain text, since the section itself already documents the Nagios and Zabbix
support and links the `check_kcare` script directly. Do not guess a target.

## Scope

- `docs/eportal/README.md`, the two links in the "Nagios & Zabbix support" section.
- If a replacement page is named by the product owner, add a `routes.json` entry only if the old
  path was ever public.

## Out of scope

- Writing a new KernelCare agent monitoring page.
- The two broken anchors found in the same run (`/eportal-api/#clean-inactive-servers`,
  `/tuxcare-cln/#servers-2`) — medium severity, tracked separately.
- The external-link hosts that this run could not reach; that is an infrastructure limit, not a
  docs defect.

## Acceptance

- No link on `/eportal/` resolves to `/kc-agent-monitoring/`.
- `grep -rn "kc-agent-monitoring" docs/` returns nothing, or returns only links to a path that
  exists in the build or in `routes.json`.
- A fresh run of the docs-404-check skill reports `broken 0`.
- The "Nagios & Zabbix support" section still reads correctly, whether the links were retargeted
  or unlinked.
