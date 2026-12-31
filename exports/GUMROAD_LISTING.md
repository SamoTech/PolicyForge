# Gumroad Listing Draft — PolicyForge Windows Hardening Starter Pack

> **Status:** Ready to upload once the owner approves and creates/opens their Gumroad product. No store account has been created automatically.
> **Pricing model:** Pay what you want — **Minimum `$0`** (suggested `$5` or `$10` optional tip). All code inside is MIT-licensed and remains 100% free on GitHub; nothing MIT-licensed is paywalled.

---

## Product Title
**PolicyForge — Windows Hardening Starter Pack (GPO + Audit Script + Checklist)**

## Pricing
- **Type:** Pay what you want
- **Minimum price:** `$0`
- **Suggested price:** `$5` (optional tip to support open-source maintenance)

## File to Upload
- `exports/policyforge-starter-pack.zip` (rebuilt anytime via `node automation/build-starter-pack.mjs`)

## Short Summary (Gumroad Card)
Offline-ready Windows security hardening bundle: enterprise GPO deployment/rollback scripts, a prioritized Critical & High hardening checklist, and the read-only PowerShell audit script with SHA-256 verification. Free ($0+) under MIT.

## Full Description (Paste into Gumroad)

Harden Windows 10, Windows 11, and Windows Server fleets without starting from scratch.

This starter pack bundles the essential ready-to-use files from **PolicyForge** (https://ossama-hashim.cv/tools/policyforge/), an open-source library of 232 documented Windows security policies, into one lightweight offline zip archive.

### What's inside (`policyforge-starter-pack.zip`)
- **`PolicyForge-Audit.ps1` (v1.3.0) + `.sha256` checksum** — Strictly read-only PowerShell audit script covering 123 policies (249 registry & read-only secedit checks). Generates a Desktop HTML report and CSV in ~10 seconds without modifying your system.
- **`HARDENING_CHECKLIST.md`** — Prioritized rollout checklist covering all 31 Critical and 79 High-impact policies, with direct links to full registry/GPO/Intune documentation.
- **`enterprise-hardening/`** — Ready-to-pilot deployment, verification, and rollback PowerShell scripts plus `gpo-settings.csv`.
- **`README.md` & `LICENSE`** — Clear per-file license table and verification commands.

### Free & Open Source (MIT License)
Every file in this pack is **MIT-licensed** and publicly available for free on GitHub (https://github.com/SamoTech/PolicyForge). You can enter **$0** to download immediately, or leave an optional tip to support ongoing updates and new policy mappings.

### Need hands-on help on your fleet?
Remote Windows hardening and Group Policy consulting is available directly from the author, **Ossama Hashim** (https://ossama-hashim.cv):
- Email: `ossam.hashim@gmail.com`
- Rate: **500 EGP** (Egypt) · **$25 USD** (international)

*PolicyForge is an independent open-source project and is not affiliated with Microsoft. Always test changes in a pilot ring before production rollout.*
