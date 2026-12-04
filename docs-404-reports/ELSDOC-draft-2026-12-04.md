# ELSDOC draft — Fix broken links found by the 404 check (2026-12-04)

*Draft only. Not created in Jira.*

## Outcome

Every internal link and anchor on docs.tuxcare.com resolves to a real page and a real
heading. No reader following a link from the ePortal, ePortal API or TuxCare CLN pages
lands on the 404 page or on the top of a page instead of the section they asked for.

## Problem

The scheduled link audit of the built site (`gh-pages` `e20f95a`, built from `master`
`bfbcef4`) found 2 internal links pointing at a page that does not exist and 2 links
pointing at anchors that do not exist.

| File | Line | Current | Fix |
| --- | --- | --- | --- |
| `docs/eportal/README.md` | 1890 | `[Nagios](/kc-agent-monitoring/#nagios-plugin)` | Target page is missing — see note below |
| `docs/eportal/README.md` | 1891 | `[Zabbix](/kc-agent-monitoring/#zabbix-template)` | Target page is missing — see note below |
| `docs/eportal-api/README.md` | 177 | `[inactive server cleanup](#clean-inactive-servers)` | `[inactive server cleanup](/eportal/#clean-inactive-servers)` |
| `docs/tuxcare-cln/README.md` | 85 | `[Servers \| Selected product](/tuxcare-cln/#servers-2)` | `[Servers \| Selected product](/tuxcare-cln/#servers-1)` |

Notes on each:

- `/kc-agent-monitoring/` does not exist anywhere under `docs/` and has no entry in
  `docs/.vuepress/routes.json`, so both links render the 404 page. The only Nagios and
  Zabbix material in the repository is the surrounding section in `docs/eportal/README.md`
  itself. **The correct destination is not known from the repository** — it has to be
  confirmed by the product owner before the fix is written: either the page is restored,
  the links point at an existing KernelCare page, or the two links are dropped and the
  section keeps only the API/`check_kcare` instructions it already carries.
- `#clean-inactive-servers` is a heading on `/eportal/`
  (`docs/eportal/README.md:1081`, `### Clean inactive servers`), not on `/eportal-api/`.
  Written without the page prefix it resolves against `/eportal-api/`, where no such
  heading exists.
- `/tuxcare-cln/` has two `### Servers` headings, so VuePress generates the ids
  `servers` (Dashboard → All Servers) and `servers-1` (Extended Support Services →
  Servers). `servers-2` is never generated. The link text says "Servers | Selected
  product", which is the Extended Support Services section, so `servers-1` is the target.

## Scope

- The four links in the table above.
- Confirm with the product owner what `/kc-agent-monitoring/` should point at, then apply
  that decision in `docs/eportal/README.md`.

## Out of scope

- External links. The audit could not verify them this run: the runner's network policy
  refused the connection to nearly every external host, so all 1331 external links came
  back unverified rather than checked. Product-side feeds
  (`security.tuxcare.com` OVAL/CSAF/GPG, `tuxcare.com`) were not reached and are not
  claimed to be either healthy or broken here.
- Restructuring the Nagios & Zabbix section beyond fixing the links.
- Renaming headings on `/tuxcare-cln/` to give them stable, non-numbered ids.

## Acceptance

- `yarn docs:build` succeeds.
- Re-running the 404 check against the new build reports 0 broken internal links and
  0 missing anchors.
- On the built site, `/eportal-api/` → "inactive server cleanup" opens
  `/eportal/#clean-inactive-servers` and scrolls to "Clean inactive servers".
- On the built site, `/tuxcare-cln/` → "Servers | Selected product" scrolls to the
  Extended Support Services "Servers" section.
- The two links in the "Nagios & Zabbix support" section either resolve to an existing
  page or are removed, per the product owner's answer.
