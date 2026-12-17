#!/usr/bin/env node
/**
 * Refresh the Supported Versions block on the ELS for Angular page from Nexus.
 *
 *   node scripts/sync-angular-packages.mjs           # rewrite the block
 *   node scripts/sync-angular-packages.mjs --check   # exit 1 if it is stale
 *
 * The block between the marker comments on docs/els-for-libraries/angular/
 * README.md is generated, not written by hand: every package and release in it
 * comes from the els_angular repository, so a rebase or a new package lands in
 * the docs by running this, reading the diff and committing it.
 *
 * What is published: packages in the @els-angular scope that map to an upstream
 * @angular/* or @angular-devkit/* name, grouped per major by the set of
 * releases they share. Build numbers (-tuxcare.N) stay out — there are over ten
 * thousand of them and readers pin ranges, not builds. Majors outside 4-20 are
 * skipped: the page documents that range, so a build outside it is a product
 * decision, not a docs one. The script prints what it skipped.
 *
 * Reading the repository needs a Nexus account with access to els_angular.
 * Set NEXUS_USER and NEXUS_PASSWORD, or run it where the network already
 * attaches the credential (a Claude Code cloud session with a network secret
 * saved for nexus.repo.tuxcare.com). In that session Node's fetch has to be
 * told to use the proxy, or it goes around it and Nexus answers anonymously;
 * the script restarts itself with NODE_USE_ENV_PROXY=1 when it sees one.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const proxy = process.env.HTTPS_PROXY ?? process.env.https_proxy;
if (proxy && !process.env.NODE_USE_ENV_PROXY) {
  const again = spawnSync(
    process.execPath,
    [fileURLToPath(import.meta.url), ...process.argv.slice(2)],
    { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } },
  );
  process.exit(again.status ?? 1);
}

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = join(REPO, "docs", "els-for-libraries", "angular", "README.md");
const NEXUS = "https://nexus.repo.tuxcare.com";
const REPOSITORY = "els_angular";
const SCOPE = "els-angular";
const START = "<!-- els:angular-packages:start -->";
const END = "<!-- els:angular-packages:end -->";
const MAJOR_MIN = 4;
const MAJOR_MAX = 20;

// Upstream @angular/* package names. A name outside this set under the same
// prefix is something else (angular-ui-bootstrap, angular-translate, …) and
// belongs to another page, so it is reported rather than published here.
const ANGULAR = new Set([
  "animations", "aria", "bazel", "benchpress", "build", "cdk",
  "cdk-experimental", "cli", "common", "compiler", "compiler-cli", "core",
  "create", "elements", "forms", "google-maps", "http", "language-server",
  "language-service", "localize", "material", "platform-browser",
  "platform-browser-dynamic", "platform-server", "platform-webworker",
  "platform-webworker-dynamic", "pwa", "router", "service-worker", "ssr",
  "tsc-wrapped", "upgrade", "youtube-player",
]);

function headers() {
  const user = process.env.NEXUS_USER;
  const password = process.env.NEXUS_PASSWORD;
  if (!user || !password) return {};
  const basic = Buffer.from(`${user}:${password}`).toString("base64");
  return { authorization: `Basic ${basic}` };
}

async function components() {
  const items = [];
  let token = null;
  do {
    const url = new URL("/service/rest/v1/components", NEXUS);
    url.searchParams.set("repository", REPOSITORY);
    if (token) url.searchParams.set("continuationToken", token);
    const res = await fetch(url, { headers: headers() });
    if (!res.ok) {
      throw new Error(
        `${res.status} ${res.statusText} from ${REPOSITORY}. ` +
          "The account needs read access to this repository; set NEXUS_USER " +
          "and NEXUS_PASSWORD, or run where the credential is attached.",
      );
    }
    const page = await res.json();
    items.push(...(page.items ?? []));
    token = page.continuationToken;
  } while (token);
  return items;
}

/** Upstream name for an @els-angular package, or null when it is not Angular. */
function upstreamName(name) {
  if (name.startsWith("angular-devkit-")) {
    return "@angular-devkit/" + name.slice("angular-devkit-".length);
  }
  const rest = name.startsWith("angular-") ? name.slice("angular-".length) : "";
  return ANGULAR.has(rest) ? "@angular/" + rest : null;
}

const compareVersions = (a, b) => {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
};

function collect(items) {
  const majors = new Map(); // major -> package -> Set(release)
  const skipped = { packages: new Set(), majors: new Set() };
  for (const c of items) {
    if (c.group !== SCOPE) continue;
    if (!c.version.includes("-tuxcare.")) continue;
    const upstream = upstreamName(c.name);
    if (!upstream) {
      skipped.packages.add(c.name);
      continue;
    }
    const release = c.version.split("-tuxcare.")[0];
    const major = Number(release.split(".")[0]);
    if (!(major >= MAJOR_MIN && major <= MAJOR_MAX)) {
      skipped.majors.add(major);
      continue;
    }
    if (!majors.has(major)) majors.set(major, new Map());
    const packages = majors.get(major);
    if (!packages.has(upstream)) packages.set(upstream, new Set());
    packages.get(upstream).add(release);
  }
  return { majors, skipped };
}

/** One tab per major; inside it, packages grouped by the releases they share. */
function render(majors) {
  const lines = [
    START,
    "",
    '<TableTabs label="Choose Angular version: ">',
    "",
  ];
  for (const major of [...majors.keys()].sort((a, b) => b - a)) {
    const packages = majors.get(major);
    const groups = new Map(); // "1.2.3, 1.2.4" -> [package, …]
    for (const [name, releases] of packages) {
      const key = [...releases].sort(compareVersions).join(", ");
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(name);
    }
    const ordered = [...groups.entries()].sort(
      (a, b) =>
        b[1].length - a[1].length ||
        compareVersions(a[0].split(", ")[0], b[0].split(", ")[0]),
    );
    lines.push(`<template #Angular_${major}>`, "", "```text", `Angular ${major}`);
    for (const [releases, names] of ordered) {
      lines.push("", `Releases ${releases}`);
      for (const name of names.sort()) lines.push(`  ${name}`);
    }
    lines.push("```", "", "</template>", "");
  }
  lines.push("</TableTabs>", "", END);
  return lines.join("\n");
}

const page = readFileSync(PAGE, "utf-8");
const from = page.indexOf(START);
const to = page.indexOf(END);
if (from === -1 || to === -1) {
  throw new Error(`Markers ${START} / ${END} not found in ${PAGE}`);
}

const items = await components();
const { majors, skipped } = collect(items);
if (majors.size === 0) throw new Error("No @els-angular packages found");
const block = render(majors);
const updated = page.slice(0, from) + block + page.slice(to + END.length);

// Most of what is left out is patched transitive dependencies (webpack, tar,
// semver, …), which no one expects on this page; the ones worth a human look
// are the Angular-shaped names, so those are listed and the rest counted.
const left = [...skipped.packages].sort();
const angularish = left.filter((name) => name.startsWith("angular"));
if (left.length) {
  const rest = left.length - angularish.length;
  console.log(
    `[sync-angular-packages] left out, not Angular framework packages: ${angularish.join(", ") || "none"}` +
      (rest ? ` (+${rest} patched dependencies)` : ""),
  );
}
if (skipped.majors.size) {
  console.log(
    `[sync-angular-packages] built in Nexus but outside the documented ${MAJOR_MIN}-${MAJOR_MAX} range: Angular ${[...skipped.majors].sort((a, b) => a - b).join(", ")}`,
  );
}

if (process.argv.includes("--check")) {
  if (updated !== page) {
    console.error(
      "[sync-angular-packages] the page is out of date with Nexus; run this script without --check and commit the diff.",
    );
    process.exit(1);
  }
  console.log("[sync-angular-packages] the page matches Nexus.");
} else if (updated === page) {
  console.log("[sync-angular-packages] no change.");
} else {
  writeFileSync(PAGE, updated);
  console.log(`[sync-angular-packages] rewrote the block in ${PAGE}`);
}
