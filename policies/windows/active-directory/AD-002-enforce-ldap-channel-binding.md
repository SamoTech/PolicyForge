---
id: AD-002
name: Enforce LDAP Channel Binding on Domain Controllers
category: [Active Directory, Domain Controller, Credential Protection]
risk_level: Critical
risk_emoji: 🔴
applies_to: [Windows Server 2016, Windows Server 2019, Windows Server 2022, Windows Server 2025]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# AD-002 — Enforce LDAP Channel Binding on Domain Controllers

> 🔴 **Risk Level: Critical**

## Policy Path

```
Computer Configuration -> Policies -> Windows Settings -> Security Settings -> Local Policies -> Security Options -> Domain controller: LDAP server channel binding token requirements -> Always
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SYSTEM\CurrentControlSet\Services\NTDS\Parameters` | `LdapEnforceChannelBinding` | `2` | REG_DWORD |

## Description

Requires Channel Binding Tokens (CBT) on all LDAPS (TLS) connections to Domain Controllers (Microsoft ADV190023 / KB4520412). Without channel binding, attackers can relay captured NTLM credentials from coerced authentication (PetitPotam, PrinterBug) directly into LDAPS even when LDAP signing is enabled.

## PowerShell

```powershell
# Enforce LDAP channel binding (2 = Always)
Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\NTDS\Parameters" -Name "LdapEnforceChannelBinding" -Value 2 -Type DWord

# Verify
Get-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\NTDS\Parameters" -Name "LdapEnforceChannelBinding"
```

## Intune CSP

> Applies to Active Directory Domain Controllers via Domain Controllers GPO (no Intune MDM CSP equivalent).

## Impact

- ✅ Closes NTLM-to-LDAPS relay chains (PetitPotam / RBCD / Shadow Credentials)
- ⚠️ Older non-Windows LDAP clients that do not send Channel Binding Tokens over TLS may fail to authenticate
- ℹ️ Stage with value 1 (When supported) and audit Event IDs 3039/3040 before moving to 2 (Always)

## Use Cases

- Stopping coerced NTLM relay attacks against Active Directory
- Domain Controller Tier-0 hardening
- Defense-in-depth alongside LDAP server signing (AD-001)

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1557.001](https://attack.mitre.org/techniques/T1557/001/) | Adversary-in-the-Middle: LLMNR/NBT-NS Poisoning and SMB Relay |
| [T1187](https://attack.mitre.org/techniques/T1187/) | Forced Authentication |

## Compliance References

- **CIS Benchmark:** Windows Server 2022 — 2.3.5.2 (L1)
- **DISA STIG:** WN22-DC-000185
- **NIST SP 800-53:** SC-8, IA-3
- **Microsoft Security Baseline:** ADV190023

## Metadata

- **Policy ID:** AD-002
- **Applies To:** Windows Server 2016, Windows Server 2019, Windows Server 2022, Windows Server 2025

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
