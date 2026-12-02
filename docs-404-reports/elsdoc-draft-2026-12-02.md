# ELSDOC ticket draft — 404 links on docs.tuxcare.com (2026-12-02)

*Draft only. Not created in Jira.*

**Summary:** Fix links that lead to the 404 page on docs.tuxcare.com

## Outcome

Every link found by the 404 check on docs.tuxcare.com resolves to a real page and a real
anchor, so readers following them from Live Patching Services, ePortal, the ePortal API
reference and the TuxCare CLN guide land on the content the link text promises instead of
the 404 page.

## Problem

The weekly 404 check of the built site (`gh-pages` commit `9b473a4`, sources on `master`
commit `7cdb42b`) found three internal links pointing at pages that do not exist on the site
and are not covered by `routes.json`, plus two links pointing at anchors that do not exist on
their target page. All five were confirmed by opening the source line and the built HTML.

| File:line | Current link | Problem | Fix |
| --- | --- | --- | --- |
| `docs/live-patching-services/README.md:1034` | `/how-to/#how-to-update-microcode-without-reboot-with-vendor-provided-package` | `/how-to/` is not a page on docs.tuxcare.com and has no `routes.json` entry. The heading it points at is on this same page. | `(#how-to-update-microcode-without-reboot-with-vendor-provided-package)` |
| `docs/eportal/README.md:1890` | `/kc-agent-monitoring/#nagios-plugin` | `/kc-agent-monitoring/` is not a page on docs.tuxcare.com and has no `routes.json` entry. No page in the repository documents a Nagios plugin. | Target unknown — needs a decision (see Acceptance) |
| `docs/eportal/README.md:1891` | `/kc-agent-monitoring/#zabbix-template` | Same page missing; no page in the repository documents a Zabbix template. | Target unknown — needs a decision (see Acceptance) |
| `docs/eportal-api/README.md:177` | `#clean-inactive-servers` | Anchor does not exist on `/eportal-api/`. The section meant is `## Bulk unregister hosts` (line 179), built as `id="bulk-unregister-hosts"`. | `(#bulk-unregister-hosts)` |
| `docs/tuxcare-cln/README.md:85` | `/tuxcare-cln/#servers-2` | Anchor does not exist. The page builds `#servers`, `#servers-1` and `#servers-by-product`. The link text is "Servers \| Selected product". | `(/tuxcare-cln/#servers-by-product)` — to be confirmed |

## Scope

* Fix the two links with a verified target: `docs/live-patching-services/README.md:1034` and
  `docs/eportal-api/README.md:177`.
* Decide and fix the anchor in `docs/tuxcare-cln/README.md:85` (`#servers-by-product` vs
  `#servers-1`).
* Decide what the two Nagios/Zabbix links in `docs/eportal/README.md:1890-1891` should point
  at — an existing page, a new page describing the Nagios plugin and the Zabbix template, or
  plain text with no link — and apply that decision.
* Re-run the 404 check after the change and confirm `broken` and `broken_anchor` are 0.

## Out of scope

* External links. The 404 check could not verify them in the current environment: 314 of 328
  outbound requests were refused by the network policy, so there is no evidence either way
  about `security.tuxcare.com`, `repo.tuxcare.com`, `github.com` and the rest. Any external
  link problem is a separate ticket.
* The `/404.html` page itself and the `routes.json` redirect table.
* Rewriting or restructuring the Nagios & Zabbix section beyond fixing the links.

## Acceptance

1. `docs/live-patching-services/README.md:1034` links to
   `#how-to-update-microcode-without-reboot-with-vendor-provided-package` and the built page
   scrolls to that heading.
2. `docs/eportal-api/README.md:177` links to `#bulk-unregister-hosts` and the built page
   scrolls to the "Bulk unregister hosts" section.
3. `docs/tuxcare-cln/README.md:85` links to an anchor that exists in the built
   `/tuxcare-cln/` page and matches the link text "Servers | Selected product".
4. The two Nagios/Zabbix links on `docs/eportal/README.md:1890-1891` either point at a page
   that exists in the build, or the link markup is removed — no link to
   `/kc-agent-monitoring/` remains in the repository.
5. A re-run of the docs 404 check against the rebuilt site reports
   `broken 0, broken_anchor 0, missing_scheme 0, bad_mailto 0, redirected 0`.
