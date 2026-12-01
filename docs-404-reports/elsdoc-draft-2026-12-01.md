# ELSDOC draft — fix links that land on the 404 page (2026-12-01 audit)

*Draft only. Not created in Jira.*

## Outcome

Every internal link and anchor on docs.tuxcare.com resolves to a real page and a real
heading. The two machine-readable-security-data gaps on the product side are either
fixed at the source or the docs stop promising them.

## Problem

The scheduled `docs-404-check` run against `gh-pages` @ `df8d729` (built from `master`
@ `c401530`) found 3 internal links pointing at pages that do not exist and 2 anchors
that do not exist on the page they point at. Readers get the 404 page or a silent
jump to the top of the page.

### Docs-side (fix in this repo)

| File | Line | Current | Fix |
| --- | --- | --- | --- |
| `docs/live-patching-services/README.md` | 1034 | `[updating microcode](/how-to/#how-to-update-microcode-without-reboot-with-vendor-provided-package)` | `(#how-to-update-microcode-without-reboot-with-vendor-provided-package)` — the heading is on this same page (line 1036); `/how-to/` does not exist on the site |
| `docs/eportal/README.md` | 1890 | `[Nagios](/kc-agent-monitoring/#nagios-plugin)` | `/kc-agent-monitoring/` does not exist in this repo or on the site — no replacement target found. Needs a decision: point at the right page or drop the link and keep the text plain |
| `docs/eportal/README.md` | 1891 | `[Zabbix](/kc-agent-monitoring/#zabbix-template)` | same as above |
| `docs/eportal-api/README.md` | 177 | `[inactive server cleanup](#clean-inactive-servers)` | `(/eportal/#clean-inactive-servers)` — the "Clean inactive servers" heading lives in `docs/eportal/README.md:1081`, not on the API page |
| `docs/tuxcare-cln/README.md` | 85 | `[Servers \| Selected product](/tuxcare-cln/#servers-2)` | `(/tuxcare-cln/#servers-by-product)` — the page has `#servers`, `#servers-1` and `#servers-by-product`; `#servers-2` was never generated |

Adjacent, worth checking in the same pass: `docs/tuxcare-cln/README.md:86` links
"Activation Keys | Selected product" to `#activation-keys` (the generic section,
line 88) while the per-product section is `#activation-keys-by-product` (line 115).
The anchor exists, so the checker does not flag it, but the link text suggests the
other target.

### Product-side (not a docs typo — do not fix by editing Markdown)

| Page | Link | Status |
| --- | --- | --- |
| `/els-for-libraries/apache-spark/` | `https://security.tuxcare.com/vex/cyclonedx/els_lang_java/org.apache.spark/` | 404. The index `.../els_lang_java/` returns 200 but has no `org.apache.spark/` entry — the VEX feed for this package is not published |
| `/els-for-libraries/yui/` | `https://security.tuxcare.com/vex/cyclonedx/els_lang_javascript/yui/` | 404. The index `.../els_lang_javascript/` returns 200 and lists `yui2/`, `yui-lint/`, but no `yui/` |
| `/els-for-os/machine-readable-security-data/` | `https://tuxcare.com/.well-known/csaf/provider-metadata.json` | 404, while `https://tuxcare.com/` returns 200. The docs state this URL is required by OASIS as one of the two locations serving `provider-metadata.json` |
| `/els-for-runtimes/machine-readable-security-data/` | same URL | same |

## Scope

- Fix the 5 docs-side links and anchors in the table above.
- Get a decision from the product owner on the `kc-agent-monitoring` target before editing.
- Raise the four product-side 404s with the owners of security.tuxcare.com / tuxcare.com:
  publish the two missing VEX feeds, or correct the package paths the docs link to; serve
  `/.well-known/csaf/provider-metadata.json` on tuxcare.com, or stop documenting it.

## Out of scope

- External links the audit could not verify (1363 links, 122 distinct URLs). The sandbox
  egress proxy refuses most hosts, so these are a tooling limitation, not evidence of
  dead links.
- Any rewording of the pages beyond the link targets themselves.

## Acceptance

- `python3 check_links.py --out <dir> --external` reports `broken 0`, `broken_anchor 0`,
  `missing_scheme 0`, `bad_mailto 0`.
- The remaining `broken_external` entries are either gone or tracked in a separate
  product-side ticket with a link from this one.
- Each changed link is opened in the built site and lands on the intended heading.
