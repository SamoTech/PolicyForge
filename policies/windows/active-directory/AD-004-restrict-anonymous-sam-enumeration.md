---
id: AD-004
name: Block Anonymous Enumeration of SAM Accounts
category: [Active Directory, Local Security Options]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# AD-004 — Block Anonymous Enumeration of SAM Accounts

> 🟠 **Risk Level: High**

## Policy Path

```
Computer Configuration -> Policies -> Windows Settings -> Security Settings -> Local Policies -> Security Options -> Network access: Do not allow anonymous enumeration of SAM accounts -> Enabled
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SYSTEM\CurrentControlSet\Control\Lsa` | `RestrictAnonymousSAM` | `1` | REG_DWORD |

## Description

Prevents unauthenticated network users from querying the Security Account Manager (SAM) database to enumerate local user accounts and group names. Blocking anonymous SAM enumeration stops reconnaissance tools from harvesting valid usernames for password spraying.

## PowerShell

```powershell
# Block anonymous enumeration of SAM accounts
Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\Lsa" -Name "RestrictAnonymousSAM" -Value 1 -Type DWord

# Verify
Get-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\Lsa" -Name "RestrictAnonymousSAM"
```

## Intune CSP

| Setting | Value |
|---|---|
| OMA-URI | `./Device/Vendor/MSFT/Policy/Config/LocalPoliciesSecurityOptions/NetworkAccess_DoNotAllowAnonymousEnumerationOfSAMAccounts` |
| Data Type | Integer |
| Value | `1` |

## Impact

- ✅ Prevents anonymous username harvesting over SMB/RPC null sessions
- ✅ Enabled by default on modern Windows; enforcing via policy prevents accidental weakening

## Use Cases

- Blocking internal network reconnaissance and password spray targeting
- Workstation and Domain Controller CIS Level 1 baseline

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1087.001](https://attack.mitre.org/techniques/T1087/001/) | Account Discovery: Local Account |
| [T1087.002](https://attack.mitre.org/techniques/T1087/002/) | Account Discovery: Domain Account |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 2.3.10.2 (L1)
- **DISA STIG:** WN11-SO-000145
- **NIST SP 800-53:** AC-3, IA-2
- **Microsoft Security Baseline:** Windows 10/11 & Server

## Metadata

- **Policy ID:** AD-004
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
