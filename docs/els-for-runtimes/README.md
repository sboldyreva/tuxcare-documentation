<!-- markdownlint-disable MD029 MD024 MD036 -->

# Endless Lifecycle Support for Runtimes

<ELSRTechnology />

<ContactSales text="Need a runtime or version not listed? Contact sales@tuxcare.com for more information." />

## Network requirements

ELS for Runtimes installs and updates over HTTPS on TCP port 443. If your servers sit behind a restrictive firewall or an egress proxy, allow the destinations below.

Every product also downloads through a content delivery network (CDN): the repository host redirects package and metadata downloads to it. Allowing only the hosts that appear in the installation commands is not enough — the installation fails partway through.

### What to allow

Write the rules against these three domains:

* `cln.cloudlinux.com` — a single host, for server registration and deregistration
* `*.tuxcare.com` — repository, installer, and download hosts
* `*.cl-mirror.net` — the CDN and mirror hosts the above redirect to

Do not write the rules against IP addresses. The addresses behind these names change without notice: the repository hosts resolve to TuxCare mirrors with a 30-second TTL, mirrors are retired and replaced, and the CDN addresses are anycast. In November 2026 several customers lost repository access after mirror nodes were retired, because their firewall rules named IP addresses rather than hostnames.

Do not write the rules against the individual hostnames below either, unless your firewall cannot match a domain. Those hostnames change — see [Hostnames change, domains do not](#hostnames-change-domains-do-not).

### Hosts in use today

These are the hostnames you will see in logs and in a proxy's allow decisions right now. They are listed so you can recognize and troubleshoot them, not so you can pin rules to them.

<TableTabs label="Choose product: " group="els-runtimes-network" :labels="{ Linux: 'PHP, Python, Node.js, Ruby', Windows: 'PHP on Windows and .NET', OpenJDK: 'OpenJDK' }">

<template #Linux>

**ELS for PHP, Python, Node.js, and Ruby on Linux**

* `cln.cloudlinux.com` — server registration and deregistration
* `repo.alt.tuxcare.com` — installer script, release packages, repository metadata and packages
* `repo.alt.tuxcare.bunny.cl-mirror.net` — CDN, where `repo.alt.tuxcare.com` redirects repository metadata and package downloads

These hosts cover the RPM, DEB, and APK repositories alike — no branch needs a destination of its own.

No separate destination is required for the TuxCare signing key: it ships in the `alt-common-release` package and is read from a local file. TCP port 80 is not required either — on `repo.alt.tuxcare.com` it only redirects to HTTPS.

</template>

<template #Windows>

**ELS for PHP on Windows and ELS for .NET**

* `cln.cloudlinux.com` — server registration and deregistration
* `windows.tuxcare.com` — TuxCare Installer, PowerShell script, and the tokenized download URL
* `windows.tuxcare.bunny.cl-mirror.net` — CDN, where `.exe`, `.msi`, `.zip`, and `.nupkg` downloads are redirected

</template>

<template #OpenJDK>

**ELS for OpenJDK**

* `cln.cloudlinux.com` — server registration and deregistration
* `repo.tuxcare.com` — installer script, repository metadata and packages, and the Windows builds
* `repo.tuxcare.bunny.cl-mirror.net` — CDN, where `repo.tuxcare.com` redirects repository metadata and RPM and DEB package downloads

The Windows builds are served directly from `repo.tuxcare.com` and do not use the CDN.

</template>

</TableTabs>

### Hostnames change, domains do not

The hostnames above are current, not permanent. Two things move them, which is why the rules belong on the domains:

* **CDN hostnames are being renamed.** They are moving to the form `bunny.<host>` — `repo.alt.tuxcare.bunny.cl-mirror.net` becomes `bunny.repo.alt.tuxcare.com`. Note that this moves the CDN from one domain to the other, so a rule needs both `*.cl-mirror.net` and `*.tuxcare.com` to survive the change.
* **A license bound to an IP address can be redirected per region.** If your license is bound to an IP address rather than issued as a license key, and the server has IPv6 connectivity, requests are redirected to a regional host of the form `ipv4.repo.tuxcare.<region>.cl-mirror.net`. The region depends on where the server is, so there is no single hostname to allow — only `*.cl-mirror.net` covers it. Installing with a license key avoids this redirect.

## Vulnerability Coverage and Target Response Times

TuxCare employs the Common Vulnerability Scoring System (CVSS) to assess the severity of security vulnerabilities. TuxCare's severity rating system integrates both NVD scoring and vendor scoring (when available); when the vendor's score is lower than the NVD score, the NVD score takes priority.

Aligning with many industry standards and regulatory requirements, TuxCare is committed to delivering timely security updates. For instance, the Payment Card Industry Data Security Standard (PCI DSS) mandates that all 'High' vulnerabilities (CVSS score of 7.0+) must be addressed within 30 days. Other regulations and standards, such as the Health Insurance Portability and Accountability Act (HIPAA) for healthcare or the Federal Information Security Management Act (FISMA) for government agencies, uphold similar requirements.

* **Vulnerability coverage.** TuxCare shall provide security patches for critical- and high-risk (CVSS 7.0 and above), medium-risk (CVSS 4.0 to 6.9), and low-risk (CVSS 0.1 to 3.9) vulnerabilities. TuxCare reserves the right to offer a mitigation strategy as an alternative to a direct code fix.

* **Response time.** TuxCare will make commercially reasonable efforts to adhere to the following guidelines when addressing vulnerabilities:
    * **High- and critical-risk vulnerabilities (CVSS 7.0 and above):** TuxCare provides patches within 14 days from the date the vulnerabilities are publicly disclosed.
    * **Medium-risk vulnerabilities (CVSS 4.0 to 6.9):** TuxCare provides patches within 60 days from the date the vulnerabilities are publicly disclosed.
    * **Low-risk vulnerabilities (CVSS 0.1 to 3.9):** TuxCare provides patches within 90 days from the date the vulnerabilities are publicly disclosed.

## Incident Reporting and Response Timeframe

Customers can report vulnerabilities by submitting a ticket through the [TuxCare Support Portal](https://tuxcare.com/support-portal/). TuxCare commits to providing an initial response to any reported issue within 3 days.

TuxCare reviews requests for customer-directed security patches for CVEs that are outside of the ELS for Runtimes scope within 3 working days. If TuxCare accepts the request, it provides the patch within the next 60 days.

Handling Multiple Vulnerabilities: When customers report several CVEs for fixing at the same time, TuxCare will discuss and agree upon resolution timelines separately with the customer.

## Enhanced Transparency & Visibility

TuxCare's commitment to transparency and visibility is foundational to the ELS for Runtimes offering. TuxCare aims to provide comprehensive details about how each package is built, verified, and distributed, ensuring complete trust in the software supply chain.

<!-- * **SLSA Compliance**: All packages are built and signed to ensure verifiable Supply-chain Levels for Software Artifacts (SLSA) compliance. They are securely constructed from vetted sources, include attestations for all dependencies, and undergo continuous testing to maintain integrity and security.
-->
* **Software Bill of Materials (SBOM)**: Machine-readable SBOMs provide visibility into package composition and dependencies, supporting software supply chain transparency and accountability. Depending on the package, TuxCare provides SBOMs in industry-standard formats — SPDX and CycloneDX.
* **Vulnerability Exploitability eXchange (VEX)**: Machine-readable VEX documents provide contextual vulnerability information, helping teams understand which known CVEs affect specific package versions and reduce remediation noise. For ELS for Runtimes, VEX is published as part of the Common Security Advisory Framework (CSAF) advisory feed. See [Machine-Readable Security Data](./machine-readable-security-data/) for per-runtime CSAF feeds and details.
* **Verifiable Integrity and Provenance**: TuxCare packages and metadata provide comprehensive end-to-end provenance, detailing how each package was constructed and tested, ensuring that all components in your software stack are trustworthy.
* **Secure Distribution**: Signed versions of the packages and their metadata are distributed from a registry managed, secured, and protected by TuxCare, guaranteeing that your software updates are authentic and untampered.

## Support Duration

TuxCare provides continuous security patching for all supported end-of-life (EOL) technologies for as long as your organization requires them, eliminating the need for rushed or disruptive upgrades.

TuxCare delivers all updates at a fixed price for the full term of your contract, ensuring predictable costs and uninterrupted protection.

## Technical Support

TuxCare provides technical support according to the:
* Standard [support policy](https://tuxcare.com/TuxCare-support-policy.pdf) **(excluding .NET)**.
* The **.NET-specific** [support policy](https://tuxcare.com/TuxCare-els-windows-support-policy.pdf).

It delivers 24/7/365 access to TuxCare’s support team through the [TuxCare Support Portal](https://tuxcare.com/support-portal/) and to TuxCare’s online knowledge base.

## Related Pages

<RelatedPages>

* ![](/images/shield.webp) [Machine-Readable Security Data](/els-for-runtimes/machine-readable-security-data/) — Errata, OVAL, CSAF and GPG signature verification
* ![](/images/book-alt.webp) [Tracking Security Updates](/els-for-runtimes/tracking-security-updates/) — Email and RSS notifications for new fixes

</RelatedPages>
