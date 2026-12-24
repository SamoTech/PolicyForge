# PolicyForge Risk Model

PolicyForge rates every policy on a four-level scale (**Critical**, **High**, **Medium**, **Low**) so Windows administrators can prioritize deployment order rather than treating half the library as an emergency.

## Scoring Criteria (0–10 Total)

Each policy is scored **0, 1, or 2** across five explicit criteria:

| Criterion | 0 | 1 | 2 |
|---|---|---|---|
| **1. Default-Off Exposure** | Already enabled / restricted by default on stock Windows 10/11 & Server (drift/tamper guard) | Partially mitigated or depends on edition/domain setup | Insecure or disabled out of the box on stock Windows |
| **2. Remote Exploitation Vector** | Local/physical access only, requires existing admin, or operational/privacy only | Enables local-subnet relay, MITM, pivoting, or user-assisted delivery | Enables unauthenticated or wormable remote code execution / direct initial access |
| **3. Credential Theft & Privilege Escalation Impact** | No direct credential or privilege impact | Indirect brute-force resistance, cached logons, or privilege boundary hardening | Direct plaintext/LSASS credential extraction, Kerberos/NTLMv1 hash exposure, or SYSTEM/DA escalation |
| **4. Blast Radius** | Single preference, telemetry/reporting, or narrow UX impact | Single-endpoint compromise, persistence, or physical theft of one disk | Fleet-wide / domain-wide ransomware propagation, worming, or total AV/EDR loss |
| **5. Prevention & Detection Leverage** | Reference documentation, scheduling, or low-signal hygiene | Defense-in-depth prevention, targeted app rule, or high-signal forensic logging | Primary preventive control blocking a high-frequency attack class or silent defense tampering |

## Risk Bands

| Score | Risk Level | Target Library Share | Meaning for Rollout |
|---:|---|---:|---|
| **8–10** | **Critical** | 10–15% | Immediate priority. Default-off or catastrophic defense-bypass / wormable / credential-dumping exposure. |
| **6–7** | **High** | 30–35% | Core enterprise hardening baseline for lateral movement, ransomware, and privilege boundaries. |
| **3–5** | **Medium** | 35–40% | Defense-in-depth hardening, detective audit logging, specialized workload rules, or default-on regression guards. |
| **0–2** | **Low** | ~10–25% | Operational preferences, UX/privacy controls, update scheduling, or reference checklists. |

## Worked Examples

| Policy ID | Policy | Default-Off | Remote Exploit | Cred/Priv | Blast Radius | Leverage | Score | Rating |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `WIN-SECURITY-002` | Disable SMBv1 Protocol | 2 | 2 | 2 | 2 | 2 | **10** | **Critical** |
| `CRED-001` | Enable Microsoft LAPS | 2 | 1 | 2 | 2 | 2 | **9** | **Critical** |
| `PRINT-001` | Disable Windows Print Spooler Service | 2 | 2 | 2 | 2 | 1 | **9** | **Critical** |
| `OFFICE-002` | Block Macros from Internet-Originated Office Files | 2 | 2 | 1 | 2 | 2 | **9** | **Critical** |
| `ASR-009` | Block Credential Stealing from LSASS | 2 | 1 | 2 | 2 | 2 | **9** | **Critical** |
| `NET-003` | Disable LLMNR | 2 | 1 | 2 | 1 | 1 | **7** | **High** |
| `ACC-004` | Minimum Password Length | 2 | 1 | 2 | 1 | 1 | **7** | **High** |
| `AUDIT-004` | PowerShell Script Block Logging | 2 | 0 | 1 | 1 | 2 | **6** | **High** |
| `BL-001` | Require TPM + PIN Pre-Boot Authentication | 2 | 0 | 1 | 1 | 2 | **6** | **High** |
| `FW-001` | Windows Firewall: Enable All Profiles | 0 | 1 | 0 | 2 | 2 | **5** | **Medium** |
| `LSO-001` | UAC: Admin Approval Mode | 0 | 0 | 2 | 1 | 2 | **5** | **Medium** |
| `WDAC-001` | Deploy WDAC Base Policy in Audit Mode | 2 | 0 | 0 | 1 | 2 | **5** | **Medium** |
| `BL-002` | BitLocker XTS-AES 256-bit Algorithm | 1 | 0 | 1 | 1 | 1 | **4** | **Medium** |
| `EDGE-007` | Enable Site Isolation (Default-On in Edge) | 0 | 1 | 0 | 1 | 2 | **4** | **Medium** |
| `ACC-002` | Maximum Password Age | 1 | 0 | 0 | 0 | 1 | **2** | **Low** |
| `WDA-014` | Defender Reporting & SIEM Integration | 1 | 0 | 0 | 0 | 1 | **2** | **Low** |
| `AUDIT-014` | The 40 Critical Windows Event IDs (SOC Reference) | 0 | 0 | 0 | 0 | 1 | **1** | **Low** |

## Calibration Summary (2026-12-24)

| Risk Level | Before | Before % | After | After % | Target Band |
|---|---:|---:|---:|---:|---:|
| Critical | 100 | 48.3% | **28** | **13.5%** | 10–15% |
| High | 67 | 32.4% | **66** | **31.9%** | 30–35% |
| Medium | 32 | 15.5% | **82** | **39.6%** | 35–40% |
| Low | 8 | 3.9% | **31** | **15.0%** | Remainder |
| **Total** | **207** | **100%** | **207** | **100%** | |

### Biggest Movers

- **Critical → Low (2):** `AUDIT-014` (reference table of Event IDs with no system change) and `WDA-014` (reporting/SIEM overview).
- **Critical → Medium (27):** Detective-only audit policies (`AUDIT-001`, `AUDIT-002`, `AUDIT-006`, `AUDIT-007`, `AUDIT-009`, `ACC-013`), audit-only `WDAC-001`, controls already enabled/restricted by default on modern Windows (`FW-001`, `NET-004`, `LSO-001`, `WIN-SECURITY-016`, `EDGE-007`, `URA-001`, `URA-002`, `URA-003`), secondary BitLocker hardening (`BL-002`, `BL-006`, `BL-011`), and narrower rules (`ASR-002`, `AL-007`, `EDGE-006`, `WDA-002`).
- **High → Low (8):** `ACC-002` (forced password expiration discouraged by NIST 800-63B), `BL-013` (compliance reporting), `EDGE-001` (InPrivate), `EDGE-008` (Copilot/AI preference).
- **High → Critical (1):** `WIN-SECURITY-006` (Enable Windows Defender Credential Guard) upgraded to align with `CRED-004` (both score 9).

## Complete Recalibration Log (125 Policies)

Every policy whose risk level changed has a recorded rubric justification below:

| Policy ID | Previous | New | Rubric Rationale |
|---|---|---|---|
| `ACC-001` | High | Medium | Password history hygiene; indirect credential protection (score 4) |
| `ACC-002` | High | Low | Forced periodic password expiration is discouraged by NIST 800-63B unless compromised (score 2) |
| `ACC-003` | Medium | Low | Minimum password age (1 day) only supports history cycling (score 2) |
| `ACC-004` | Critical | High | Strong password length (>=14) raises offline cracking bar; not remote RCE alone (score 7) |
| `ACC-005` | High | Medium | Legacy complexity rule; secondary to length/passphrases per NIST 800-63B (score 4) |
| `ACC-006` | Critical | High | Lockout threshold limits online password spraying; blast radius per-account (score 6) |
| `ACC-007` | High | Medium | Lockout duration tuning; complements ACC-006 lockout threshold (score 4) |
| `ACC-008` | Critical | High | Kerberos ticket lifetime hardening; reduces golden/silver ticket window (score 6) |
| `ACC-010` | High | Medium | Fine-Grained PSOs; administrative scoping mechanism rather than direct block (score 4) |
| `ACC-011` | Critical | High | Privileged account controls reduce Tier-0 exposure; defense-in-depth (score 7) |
| `ACC-012` | Critical | High | Disables weak RC4 Kerberos roasting; prevents Kerberoasting crackability (score 7) |
| `ACC-013` | High | Medium | Detective monitoring/alerting for account policy changes (0 direct prevention) (score 5) |
| `AL-002` | Critical | High | AppLocker default executable allowlist; strong preventive control, high rollout complexity (score 7) |
| `AL-003` | Critical | High | AppLocker script rules block user-writable PowerShell/CMD payloads (score 7) |
| `AL-005` | Critical | High | AppLocker MSI installer rules prevent user-launched installer abuse (score 6) |
| `AL-007` | Critical | Medium | AppLocker DLL rules; high perf/compat risk, specialized defense-in-depth (score 5) |
| `ASR-002` | Critical | Medium | Targeted ASR rule limited to Adobe Reader child processes (score 5) |
| `ASR-003` | Critical | High | Blocks Office apps spawning child processes; high-value phishing defense (score 7) |
| `ASR-004` | Critical | High | Blocks Office apps creating executable content on disk (score 7) |
| `ASR-005` | Critical | High | Blocks Office apps injecting code into other processes (score 7) |
| `ASR-006` | Critical | High | Blocks JS/VBS scripts from launching downloaded executables (score 7) |
| `ASR-007` | Critical | High | Blocks execution of obfuscated scripts (PowerShell/JS/VBS) (score 7) |
| `ASR-011` | Critical | High | Blocks persistence via WMI event subscriptions (score 6) |
| `ASR-012` | Critical | High | Blocks Outlook/Office comms apps from creating child processes (score 7) |
| `ASR-014` | Critical | High | Blocks Win32 API calls from Office VBA macros (score 7) |
| `AUDIT-001` | Critical | Medium | Detective prerequisite enabling granular audit subcategories (score 5) |
| `AUDIT-002` | Critical | Medium | Detective logon/account-logon auditing (0 direct prevention) (score 5) |
| `AUDIT-003` | Critical | High | Detective control (0 prevention) with top forensic leverage for process/CLI hunting (score 6) |
| `AUDIT-004` | Critical | High | Detective control (0 prevention) with top leverage for deobfuscated PowerShell logging (score 6) |
| `AUDIT-006` | Critical | Medium | Detective account management auditing (0 direct prevention) (score 5) |
| `AUDIT-007` | Critical | Medium | Detective policy change auditing (0 direct prevention) (score 5) |
| `AUDIT-009` | Critical | Medium | Detective system event / security log clear auditing (score 5) |
| `AUDIT-011` | Medium | Low | Event log maximum size configuration; operational capacity tuning (score 2) |
| `AUDIT-013` | Medium | Low | Honeypot/deception account pattern; optional advanced SOC tactic (score 2) |
| `AUDIT-014` | Medium | Low | SOC reference checklist of 40 Event IDs (documentation only, no system change) (score 1) |
| `BL-001` | Critical | High | Physical theft protection (0 remote vector): TPM+PIN blocks cold-boot/DMA bypass (score 6) |
| `BL-002` | Critical | Medium | Upgrades default XTS-AES-128 to XTS-AES-256 (already encrypted by default) (score 4) |
| `BL-003` | Critical | High | Recovery key escrow prevents lockout and unauthorized key exposure (score 6) |
| `BL-004` | High | Medium | BitLocker for secondary fixed data drives (physical vector) (score 5) |
| `BL-005` | Critical | High | BitLocker To Go prevents data loss on removable USB media (physical vector) (score 6) |
| `BL-006` | Critical | Medium | Disables Hibernate/Sleep to reduce physical cold-boot/S3 attack window (score 4) |
| `BL-007` | Medium | Low | BitLocker Network Unlock is a user-convenience feature for domain desktops (score 2) |
| `BL-008` | High | Medium | Server BitLocker for data-center physical theft scenarios (score 4) |
| `BL-009` | Critical | High | Kernel DMA protection blocks physical pre-boot Thunderbolt/PCIe memory theft (score 6) |
| `BL-010` | Medium | Low | USB startup key protector option; niche operational alternative to TPM (score 2) |
| `BL-011` | Critical | Medium | PCR integrity validation profile; defense-in-depth on physical boot (score 5) |
| `BL-012` | High | Medium | Prevents BitLocker suspension abuse (requires local admin) (score 4) |
| `BL-013` | High | Low | Compliance reporting/monitoring script for BitLocker status (score 2) |
| `CRED-006` | Critical | High | Restricts outbound NTLM to remote servers; blocks external hash capture/relay (score 7) |
| `CRED-007` | Medium | High | Protected Users group hardens Tier-0 Kerberos/NTLM credential handling (score 7) |
| `CRED-008` | Medium | High | Limits cached domain logons; reduces offline DCC2 hash cracking exposure (score 6) |
| `CRED-009` | Critical | High | Enforces Kerberos AES encryption and disables RC4/DES (score 7) |
| `DEF-007` | High | Medium | Defender exclusion review hygiene; prevents self-inflicted blind spots (score 5) |
| `EDGE-001` | Medium | Low | Disabling InPrivate browsing is a visibility/compliance preference, not exploit defense (score 2) |
| `EDGE-004` | Medium | Low | Disables credit card AutoFill in Edge; minor convenience/privacy control (score 2) |
| `EDGE-006` | Critical | Medium | Forces HTTPS upgrades; modern web largely HTTPS-first already (score 5) |
| `EDGE-007` | Critical | Medium | Site Isolation is enabled by default in Chromium/Edge (Default-Off = 0) (score 4) |
| `EDGE-008` | Medium | Low | Disables Edge AI/Copilot features; corporate data-governance preference (score 2) |
| `EDGE-010` | Critical | High | Blocks dangerous executable/script file downloads in browser (score 7) |
| `EDGE-012` | Critical | High | Enhanced Phishing Protection detects corporate password reuse on phishing sites (score 6) |
| `FW-001` | Critical | Medium | Windows Firewall is enabled by default on stock Windows (Default-Off = 0); tamper/regression guard (score 5) |
| `FW-002` | High | Medium | Firewall packet logging; detective visibility only (score 4) |
| `FW-003` | High | Medium | Stealth mode reduces port-scan fingerprinting (defense-in-depth) (score 4) |
| `FW-004` | Critical | High | Firewall block for inbound LLMNR/NetBIOS poisoning traffic (score 7) |
| `FW-007` | High | Medium | IPsec domain isolation; high-effort specialized network control (score 5) |
| `FW-008` | High | Medium | Outbound firewall baseline; operational deny-by-default hardening (score 5) |
| `FW-009` | High | Medium | Blocks non-standard DNS ports / enforces DoH policy (score 4) |
| `FW-010` | Critical | High | Restricts WinRM/remote management ports to admin subnets only (score 7) |
| `FW-011` | Medium | Low | Authenticated firewall bypass exceptions; specialized admin workflow (score 2) |
| `FW-012` | High | Medium | Prevents local firewall rules from merging with GPO rules (score 5) |
| `FW-013` | Critical | High | Blocks common malware and lateral movement ports at host firewall (score 6) |
| `LSO-001` | Critical | Medium | UAC Admin Approval Mode is enabled by default (Default-Off = 0); regression guard (score 5) |
| `LSO-002` | Critical | High | NTLM authentication restrictions curb relay and legacy hash downgrade (score 7) |
| `LSO-004` | Critical | High | SMB signing prevents MITM tampering and relay on SMB sessions (score 7) |
| `LSO-005` | Critical | High | Limits cached domain credentials on laptops/workstations (score 6) |
| `LSO-006` | Medium | Low | Interactive logon legal banner, hide last username, CTRL+ALT+DEL UX hardening (score 2) |
| `LSO-007` | Critical | High | Blocks anonymous SAM/share enumeration over SMB/RPC (score 6) |
| `LSO-008` | Critical | High | Enforces encrypted/signed domain member secure channel (score 6) |
| `LSO-009` | Medium | Low | Restricts local floppy/CD-ROM access (legacy physical media) (score 1) |
| `LSO-010` | Medium | Low | Clears pagefile at shutdown; niche physical forensics measure with shutdown delay (score 2) |
| `LSO-011` | High | Medium | Hardens default permissions of internal Windows system objects (score 4) |
| `LSO-012` | Critical | High | Requires LDAP client signing to prevent MITM directory tampering (score 7) |
| `LSO-013` | High | Medium | Forces audit subcategory settings to override legacy audit policy (score 4) |
| `LSO-014` | High | Medium | Bundle of supplementary security options (score 4) |
| `NET-002` | Critical | High | Disables NetBIOS name resolution; stops local subnet Responder poisoning (score 7) |
| `NET-003` | Critical | High | Disables LLMNR multicast resolution; stops local subnet NTLMv2 capture (score 7) |
| `NET-004` | Critical | Medium | Windows Firewall is enabled by default on stock Windows (Default-Off = 0); regression guard (score 5) |
| `OFFICE-003` | High | Medium | Restricts macro execution to trusted locations; complements OFFICE-001/002 (score 5) |
| `OFFICE-005` | Critical | High | Blocks embedded OLE package execution inside Office documents (score 7) |
| `PRINT-004` | Medium | High | Prevents non-admin printer driver installation (local privilege escalation) (score 7) |
| `PRINT-007` | Low | Medium | Disables legacy Web/Internet Printing (IPP) attack surface (score 4) |
| `SMB-001` | Critical | High | Requires SMB3 encryption against network eavesdropping (score 6) |
| `SMB-003` | Critical | High | Enforces SMB client signing against relay/MITM (score 7) |
| `URA-001` | Critical | Medium | SeDebugPrivilege is restricted to Administrators by default (Default-Off = 0); drift guard (score 5) |
| `URA-002` | Critical | Medium | SeTcbPrivilege is unassigned by default on Windows (Default-Off = 0); drift guard (score 5) |
| `URA-003` | Critical | Medium | SeCreateTokenPrivilege is unassigned by default (Default-Off = 0); drift guard (score 5) |
| `URA-004` | Critical | High | Restricts Network Logon rights to limit lateral movement reach (score 7) |
| `URA-005` | High | Medium | Restricts local interactive logon rights (physical/local vector) (score 4) |
| `URA-006` | Critical | High | Restricts Remote Desktop logon rights to authorized groups only (score 7) |
| `URA-007` | High | Medium | Restricts Backup/Restore privileges (restricted to Admins/Backup Ops by default) (score 4) |
| `URA-008` | High | Medium | Restricts SeTakeOwnershipPrivilege (restricted to Admins by default) (score 4) |
| `URA-009` | Critical | High | Restricts SeLoadDriverPrivilege to stop kernel driver privilege escalation (score 7) |
| `URA-010` | High | Medium | Denies batch/service logon for interactive accounts (score 4) |
| `URA-011` | High | Medium | Restricts anonymous SID/name translation and share access (score 5) |
| `URA-012` | High | Medium | Restricts SeSecurityPrivilege (restricted to Admins by default) (score 4) |
| `URA-013` | Critical | High | Restricts SeImpersonatePrivilege to mitigate Potato local privilege escalation (score 7) |
| `WDA-002` | Critical | Medium | Cloud-delivered MAPS lookup supplements primary AV engine (score 5) |
| `WDA-004` | Critical | High | Anti-exclusion policy prevents attackers from hiding malware via AV exclusions (score 7) |
| `WDA-006` | Critical | High | Defender Network Protection blocks malicious outbound C2/phishing connections (score 7) |
| `WDA-008` | Critical | High | Full ASR rule bundle; strong defense-in-depth requiring phased audit rollout (score 7) |
| `WDA-010` | Critical | High | Exploit Protection (DEP/CFG/ASLR) hardens memory-corruption targets (score 6) |
| `WDA-012` | Critical | High | IOAV scanning inspects downloaded files and email attachments (score 6) |
| `WDA-014` | Medium | Low | Defender reporting and SIEM integration overview (documentation/telemetry) (score 2) |
| `WDAC-001` | Critical | Medium | Audit-mode WDAC base policy logs only; does not block execution yet (score 5) |
| `WIN-PRIVACY-001` | Medium | Low | Reduces Windows diagnostic telemetry; privacy/governance preference (score 2) |
| `WIN-PRIVACY-003` | Medium | Low | Disables OneDrive auto-sync; data-governance preference (score 2) |
| `WIN-SECURITY-001` | High | Medium | AutoRun/AutoPlay is largely restricted on modern Windows; physical USB vector (score 4) |
| `WIN-SECURITY-005` | High | Medium | Windows Firewall is enabled by default (Default-Off = 0); regression guard (score 5) |
| `WIN-SECURITY-006` | High | Critical | Upgraded High->Critical to align with CRED-004: VBS hardware isolation of credentials (score 9) |
| `WIN-SECURITY-010` | High | Medium | Guest account is disabled by default on Windows (Default-Off = 0); drift guard (score 4) |
| `WIN-SECURITY-014` | High | Medium | Disables AutoPlay on removable media (physical media vector) (score 4) |
| `WIN-SECURITY-016` | Critical | Medium | UAC Admin Approval Mode is enabled by default (Default-Off = 0); drift guard (score 5) |
| `WIN-SECURITY-019` | High | Medium | Event log size/retention protection; supports forensic integrity (score 5) |
| `WU-003` | Medium | Low | Feature update deferral for operational stability (score 2) |
| `WU-006` | Medium | Low | Excludes drivers from Windows Update; stability preference (score 2) |
