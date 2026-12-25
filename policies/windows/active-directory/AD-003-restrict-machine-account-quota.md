---
id: AD-003
name: Set ms-DS-MachineAccountQuota to Zero
category: [Active Directory, Privilege Escalation Defense]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows Server 2016, Windows Server 2019, Windows Server 2022, Windows Server 2025]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# AD-003 — Set ms-DS-MachineAccountQuota to Zero

> 🟠 **Risk Level: High**

## Policy Path

```
Active Directory Domain Partition -> ms-DS-MachineAccountQuota = 0 (delegated via OU permissions instead of default Authenticated Users quota)
```

## Registry

> **Note:** This setting is managed via Active Directory / Windows Optional Feature rather than a direct static registry key. Use the PowerShell commands below.

## Description

By default, Active Directory allows any authenticated domain user to join up to 10 computer accounts to the domain (ms-DS-MachineAccountQuota = 10). Attackers abuse this to create rogue machine accounts for Resource-Based Constrained Delegation (RBCD) and noPac (CVE-2021-42278) privilege escalation. Setting the quota to 0 restricts domain joins strictly to explicitly delegated IT accounts.

## PowerShell

```powershell
# Restrict domain-wide machine account creation to delegated admins only
Import-Module ActiveDirectory
Set-ADDomain -Identity (Get-ADDomain).DistinguishedName -Replace @{"ms-DS-MachineAccountQuota" = 0}

# Verify
Get-ADObject -Identity (Get-ADDomain).DistinguishedName -Properties ms-DS-MachineAccountQuota | Select-Object ms-DS-MachineAccountQuota
```

## Intune CSP

> Active Directory domain attribute — managed via Active Directory PowerShell or ADSI Edit (no local Registry or Intune CSP).

## Impact

- ✅ Eliminates unauthorized rogue computer creation used in RBCD and Kerberos relay chains
- ⚠️ Helpdesk technicians who relied on default user quota need explicit "Create Computer Objects" delegation on target OUs

## Use Cases

- Active Directory Tier-0 hardening
- Blocking Resource-Based Constrained Delegation (RBCD) abuse
- Reducing domain privilege escalation paths

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1136.002](https://attack.mitre.org/techniques/T1136/002/) | Create Account: Domain Account |
| [T1098](https://attack.mitre.org/techniques/T1098/) | Account Manipulation |

## Compliance References

- **CIS Benchmark:** Active Directory Security Recommendation
- **NIST SP 800-53:** AC-6 (Least Privilege)
- **Microsoft Security Baseline:** Active Directory Hardening

## Metadata

- **Policy ID:** AD-003
- **Applies To:** Windows Server 2016, Windows Server 2019, Windows Server 2022, Windows Server 2025

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
