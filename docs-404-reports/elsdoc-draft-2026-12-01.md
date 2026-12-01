# ELSDOC draft — Fix 5 links on docs.tuxcare.com that lead to a 404

*Draft only. Not created in Jira.*

## Outcome

Every link listed below opens the page or the section it names. No reader of
`/live-patching-services/`, `/eportal/`, `/eportal-api/` or `/tuxcare-cln/`
lands on the 404 page or on the top of a page instead of the section the link
promised.

## Problem

The scheduled 404 check of 2026-12-01 (190 pages, built site of commit `d1eb9bd`)
found 3 internal links pointing at pages that do not exist and 2 anchors that do
not exist on the page they point to. Three of them were introduced by linking to
a page path that the docs have never had (`/how-to/`, `/kc-agent-monitoring/`);
neither is covered by `routes.json`, so the reader gets the 404 page.

| # | File / line | Current link | Why it fails | Fix |
| --- | --- | --- | --- | --- |
| 1 | `docs/live-patching-services/README.md:1034` | `/how-to/#how-to-update-microcode-without-reboot-with-vendor-provided-package` | `/how-to/` is not a page in `docs/` and is not in `routes.json`. The section it wants is on the very same page, two lines below the link. | `#how-to-update-microcode-without-reboot-with-vendor-provided-package` |
| 2 | `docs/eportal/README.md:1890` | `/kc-agent-monitoring/#nagios-plugin` | `/kc-agent-monitoring/` is not a page in `docs/` and is not in `routes.json`. No `#nagios-plugin` anchor exists anywhere on the site. | **Needs a decision** — see Open question |
| 3 | `docs/eportal/README.md:1891` | `/kc-agent-monitoring/#zabbix-template` | Same page, same reason; no `#zabbix-template` anchor exists anywhere on the site. | **Needs a decision** — see Open question |
| 4 | `docs/eportal-api/README.md:177` | `#clean-inactive-servers` | The heading "Clean inactive servers" is on the ePortal page (`docs/eportal/README.md:1081`), not on the ePortal API page, so the fragment resolves against the wrong page and does nothing. | `/eportal/#clean-inactive-servers` |
| 5 | `docs/tuxcare-cln/README.md:85` | `/tuxcare-cln/#servers-2` | The built page has `#servers`, `#servers-1` and `#servers-by-product`. There is no `#servers-2`, so the link lands at the top of the page. | **Needs a decision** — see Open question |

### Open question (please answer before the PR)

- **#2 / #3 — Nagios and Zabbix.** The ePortal section "Nagios & Zabbix support"
  links to a KernelCare agent monitoring page that these docs do not contain.
  Where should those two links go: a page to be written here, a page on another
  TuxCare docs property, or should the links be dropped and the section rely on
  the API example it already shows?
- **#5 — CLN "Manage servers".** Should "Manage servers" on *Server License Types*
  point to **Servers** under Extended Support Services (`#servers-1`) or to
  **Servers by product** (`#servers-by-product`)? The sibling link in the same
  list ("Manage activation keys") points at the non-per-product
  `#activation-keys`, which suggests `#servers-1`, but the link text says
  "Selected product", which suggests `#servers-by-product`.

## Scope

- Fix links #1 and #4, whose correct targets are verified against the built site.
- Fix links #2, #3 and #5 once the questions above are answered.
- Re-run the 404 check on the branch and confirm the count of broken internal
  links and broken anchors drops to 0.

## Out of scope

- External links. The checker found no external 404, but only 11 of 330 external
  URLs were reachable from the CI runner (the rest are blocked by its egress
  policy), so external links are neither confirmed good nor known bad in this run.
- The 63 `security.tuxcare.com` OVAL/CSAF/VEX URLs. If one of them turns out to be
  missing, that is a feed on the product side, not a docs typo, and belongs in a
  separate ticket.
- Any restructuring of the ePortal, ePortal API or CLN pages beyond the link targets.

## Acceptance

- `docs/live-patching-services/README.md:1034` links to the microcode section on
  the same page and the section opens.
- `docs/eportal-api/README.md:177` links to `/eportal/#clean-inactive-servers`
  and that section opens.
- The two Nagios/Zabbix links in `docs/eportal/README.md` either resolve to an
  existing page and anchor, or are removed as agreed.
- The CLN "Manage servers" link resolves to an anchor that exists on
  `/tuxcare-cln/`.
- A fresh run of the docs-404-check skill on the branch reports
  `broken 0, broken_anchor 0, missing_scheme 0`.
