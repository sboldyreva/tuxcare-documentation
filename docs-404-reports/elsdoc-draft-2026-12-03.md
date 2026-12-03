# ELSDOC draft — Fix five links on docs.tuxcare.com that lead to the 404 page

*Draft only. Not created in Jira.*

## Outcome

Every link listed below lands on real content on docs.tuxcare.com instead of the
404 page.

## Problem

The scheduled 404 check of 2026-12-03 (run against the gh-pages build 7f3c467,
deployed from master 5583f94) found three internal links pointing at pages that
do not exist in the build and are not covered by `routes.json`, plus two links
pointing at anchors that do not exist on their target page. Each was verified by
hand against the source Markdown and the built HTML.

| File / line | Current link | Fix |
| --- | --- | --- |
| docs/live-patching-services/README.md:1034 | `[updating microcode](/how-to/#how-to-update-microcode-without-reboot-with-vendor-provided-package)` | `[updating microcode](#how-to-update-microcode-without-reboot-with-vendor-provided-package)` — the heading is in the same file at line 1036 and the anchor exists on `/live-patching-services/`. There is no `/how-to/` page and no redirect for it. |
| docs/eportal/README.md:1890 | `[Nagios](/kc-agent-monitoring/#nagios-plugin)` | No target exists — see "Needs a decision" below. |
| docs/eportal/README.md:1891 | `[Zabbix](/kc-agent-monitoring/#zabbix-template)` | No target exists — see "Needs a decision" below. |
| docs/eportal-api/README.md:177 | `[inactive server cleanup](#clean-inactive-servers)` | `[inactive server cleanup](#bulk-unregister-hosts)` — the section described is `## Bulk unregister hosts` (`DELETE /admin/api/servers?checkin_age=N`). |
| docs/tuxcare-cln/README.md:85 | `[Servers \| Selected product](/tuxcare-cln/#servers-2)` | `[Servers \| Selected product](/tuxcare-cln/#servers-by-product)` — the page has `servers`, `servers-1` and `servers-by-product`; the link text matches the `#### Servers by product` section. |

### Needs a decision (blocks two of the five)

`/kc-agent-monitoring/` does not exist anywhere: not as a page, not in
`routes.json`, and there is no Nagios plugin or Zabbix template section anywhere
under `docs/`. The sentence in docs/eportal/README.md:1887-1891 ("KernelCare.ePortal
since version 1.2 supports server monitoring similar to Nagios & Zabbix monitoring")
therefore points readers at nothing. Before this part can be fixed, the product
owner needs to say which applies:

1. The monitoring page still exists somewhere and should be linked (give the URL), or
2. The feature is still supported but undocumented, and the page should be restored
   or written, or
3. The feature is gone and the two links — or the whole paragraph — should be removed.

## Scope

- The three unambiguous fixes in the table (live-patching-services, eportal-api,
  tuxcare-cln).
- The two `kc-agent-monitoring` links, once the question above is answered.

## Out of scope

- External links. The check could not verify them this run: the automation's
  network policy refuses almost every outbound host, so no external link was
  confirmed broken or working. This ticket makes no claim about them.
- The `tuxcare-cln` page's duplicate `### Servers` headings (`servers` /
  `servers-1`), which are what makes anchors on that page fragile. Worth a
  separate ticket.

## Acceptance

- `grep -rn "/how-to/\|/kc-agent-monitoring/\|#clean-inactive-servers\|#servers-2" docs/`
  returns nothing.
- After a build, each of the five links resolves to an existing page and an
  existing anchor id.
- A re-run of the docs-404-check skill reports 0 broken internal links and 0
  broken anchors.
