# ELSDOC draft — Fix four links that lead to the 404 page

> Draft only. Not created in Jira.

## Outcome

Every internal link on docs.tuxcare.com resolves to a real page and a real anchor. Readers of the
ePortal, ePortal API and TuxCare CLN pages no longer land on the 404 page or on the top of a page
instead of the section they clicked.

## Problem

The 404 check of the built site (`gh-pages` @ `67b91a7`, from `master` @ `e37326d`) found four
internal links that do not resolve. Two point at a page that does not exist anywhere in the
repository; two point at anchors that no longer exist because the headings were renamed or the
section moved to another page.

| File | Line | Current | Fix |
| --- | --- | --- | --- |
| `docs/eportal/README.md` | 1890 | `[Nagios](/kc-agent-monitoring/#nagios-plugin)` | Target page `/kc-agent-monitoring/` does not exist and no redirect covers it. Correct target unknown — needs a decision (see Open question). |
| `docs/eportal/README.md` | 1891 | `[Zabbix](/kc-agent-monitoring/#zabbix-template)` | Same as above. |
| `docs/eportal-api/README.md` | 177 | `[inactive server cleanup](#clean-inactive-servers)` | `/eportal/#clean-inactive-servers` — the "Clean inactive servers" section lives on the ePortal page (`docs/eportal/README.md:1081`); the anchor was verified in the built page. |
| `docs/tuxcare-cln/README.md` | 85 | `[Servers \| Selected product](/tuxcare-cln/#servers-2)` | `/tuxcare-cln/#servers-by-product` — the heading is now "Servers by product" (`docs/tuxcare-cln/README.md:189`); the page's only server anchors are `servers`, `servers-1`, `servers-by-product`. |

### Open question

`/kc-agent-monitoring/` is referenced only from these two lines. No page, no heading and no
`routes.json` entry for Nagios or Zabbix monitoring exists in the repository, so the destination
content is not merely moved — it is absent. The fix therefore needs an owner decision: either the
Nagios plugin / Zabbix template documentation is restored as a page, or the "Nagios & Zabbix support"
paragraph on the ePortal page is rewritten without the links.

## Scope

- `docs/eportal/README.md` — the two `/kc-agent-monitoring/` links (lines 1890–1891).
- `docs/eportal-api/README.md` — the `#clean-inactive-servers` link (line 177).
- `docs/tuxcare-cln/README.md` — the `#servers-2` link (line 85).

## Out of scope

- External links. The scheduled run could not verify any of the 333 external URLs on the site
  (the sandbox network policy rejected every outbound connection), so external links are untested
  and are not part of this ticket.
- Restoring or writing the Nagios plugin / Zabbix template documentation itself, if that is the
  route chosen for the first two rows.
- Any `routes.json` redirect changes.

## Acceptance

- `docs/eportal-api/README.md:177` links to `/eportal/#clean-inactive-servers` and the link opens the
  "Clean inactive servers" section.
- `docs/tuxcare-cln/README.md:85` links to `/tuxcare-cln/#servers-by-product` and the link opens the
  "Servers by product" section.
- The two `/kc-agent-monitoring/` links are resolved per the owner decision: either they point at a
  page that exists in the build, or they are removed from the paragraph.
- `yarn docs:build` succeeds and a rerun of the 404 check reports 0 broken internal links and
  0 broken anchors.
