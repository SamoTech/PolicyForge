---
id: AD-001
name: Enforce LDAP Server Signing on Domain Controllers
category: [Active Directory, Domain Controller, Network Security]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows Server 2016, Windows Server 2019, Windows Server 2022, Windows Server 2025]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# AD-001 — Enforce LDAP Server Signing on Domain Controllers

> 🟠 **Risk Level: High**

## Policy Path

```
Computer Configuration -> Policies -> Windows Settings -> Security Settings -> Local Policies -> Security Options -> Domain controller: LDAP server signing requirements -> Require signing
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SYSTEM\CurrentControlSet\Services\NTDS\Parameters` | `LDAPServerIntegrity` | `2` | REG_DWORD |

## Description

Requires all LDAP simple bind and SASL connections to Active Directory Domain Controllers to be digitally signed. Unsigned LDAP traffic can be intercepted and modified in transit or abused as an NTLM relay target to create rogue computer accounts or modify ACLs.

## PowerShell

```powershell
# Enforce LDAP server signing on Domain Controller (2 = Require signing)
Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\NTDS\Parameters" -Name "LDAPServerIntegrity" -Value 2 -Type DWord

# Verify
Get-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\NTDS\Parameters" -Name "LDAPServerIntegrity"
```

## Intune CSP

> Applies to Active Directory Domain Controllers via Domain Controllers GPO (no Intune MDM CSP equivalent).

## Impact

- ✅ Blocks unsigned LDAP tampering and mitigates NTLM-to-LDAP relay attacks
- ⚠️ Legacy appliances, Linux apps, or scanners performing unsigned LDAP binds will fail until switched to LDAPS or signed SASL
- ℹ️ Monitor Directory Services Event ID 2889 before enforcing to identify unsigned LDAP clients

## Use Cases

- Active Directory Domain Controller baseline hardening
- Mitigating NTLM relay to LDAP / RBCD privilege escalation
- CIS Windows Server & DISA STIG Domain Controller compliance

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1557](https://attack.mitre.org/techniques/T1557/) | Adversary-in-the-Middle |
| [T1187](https://attack.mitre.org/techniques/T1187/) | Forced Authentication |

## Compliance References

- **CIS Benchmark:** Windows Server 2022 — 2.3.5.1 (L1)
- **DISA STIG:** WN22-DC-000180
- **NIST SP 800-53:** SC-8, IA-3
- **Microsoft Security Baseline:** Windows Server Domain Controller

## Metadata

- **Policy ID:** AD-001
- **Applies To:** Windows Server 2016, Windows Server 2019, Windows Server 2022, Windows Server 2025

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
