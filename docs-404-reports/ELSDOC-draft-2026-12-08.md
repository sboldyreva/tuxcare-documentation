# ELSDOC draft — Fix broken links and anchors found by the docs 404 check (2026-12-08)

*Draft only — not created in Jira.*

## Outcome

No link on docs.tuxcare.com leads to the 404 page or to a missing anchor. The ePortal
Nagios/Zabbix references resolve to a real page or are removed, and the two in-page anchors
point at the headings they describe.

## Problem

The scheduled 404 check over the built site (`gh-pages`, 190 pages) found four links that fail
for readers. Each was verified by hand against the build and the source.

| File / line | Current | Problem | Fix |
| --- | --- | --- | --- |
| `docs/eportal/README.md:1890` | `[Nagios](/kc-agent-monitoring/#nagios-plugin)` | `/kc-agent-monitoring/` is not in the build and has no entry in `docs/.vuepress/routes.json` — the link opens the 404 page | Target page does not exist anywhere in the docs. Needs a decision from the owner: restore the KernelCare agent monitoring page, repoint both links at an existing page, or drop the links and keep the plain text. |
| `docs/eportal/README.md:1891` | `[Zabbix](/kc-agent-monitoring/#zabbix-template)` | same | same |
| `docs/eportal-api/README.md:177` | `[inactive server cleanup](#clean-inactive-servers)` | no `#clean-inactive-servers` heading on `/eportal-api/`; the anchor is dropped and the reader stays put | `#clean-inactive-servers` -> `#bulk-unregister-hosts` (heading `## Bulk unregister hosts`, line 179, which documents `DELETE /admin/api/servers?checkin_age=` — deleting servers by check-in age) |
| `docs/tuxcare-cln/README.md:85` | `[Servers \| Selected product](/tuxcare-cln/#servers-2)` | the page has two `### Servers` headings, so VuePress generates `#servers` and `#servers-1`; `#servers-2` does not exist | `#servers-2` -> `#servers-1` (the `### Servers` heading under *Extended Support Services*, line 163) |

## Scope

- `docs/eportal/README.md` — the two Nagios/Zabbix links, once the owner says what they should
  point to.
- `docs/eportal-api/README.md` — one anchor.
- `docs/tuxcare-cln/README.md` — one anchor.

## Out of scope

- External links. The check could not verify them this run: the scheduled session's network
  policy allows only `tuxcare.com`, so every other host is refused at the proxy. The 19
  `tuxcare.com` CVE-tracker RSS links were re-checked one by one and all returned 200.
  `security.tuxcare.com` (VEX / CSAF / OVAL) was not reachable and its state is unknown.
- Any rewrite of the "Nagios & Zabbix support" section beyond making the links work.
- Adding redirects to `routes.json` instead of fixing the source links.

## Acceptance

- `docs/eportal/README.md` contains no link to `/kc-agent-monitoring/`; whatever replaces it
  resolves on the built site.
- `/eportal-api/` — the "inactive server cleanup" link scrolls to **Bulk unregister hosts**.
- `/tuxcare-cln/` — the "Manage servers" link scrolls to the Extended Support Services
  **Servers** section.
- A re-run of the docs 404 check reports `broken 0` and `broken_anchor 0`.
