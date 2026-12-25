---
id: AD-006
name: Enforce Strong Certificate Mapping on Domain Controllers (KB5014754)
category: [Active Directory, PKI & ADCS Security]
risk_level: Critical
risk_emoji: 🔴
applies_to: [Windows Server 2016, Windows Server 2019, Windows Server 2022, Windows Server 2025]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# AD-006 — Enforce Strong Certificate Mapping on Domain Controllers (KB5014754)

> 🔴 **Risk Level: Critical**

## Policy Path

```
Registry policy applied to all Domain Controllers (KDC StrongCertificateBindingEnforcement = 2 — Full Enforcement mode per Microsoft KB5014754)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SYSTEM\CurrentControlSet\Services\Kdc` | `StrongCertificateBindingEnforcement` | `2` | REG_DWORD |

## Description

Enables Full Enforcement mode for strong certificate-to-account SID mapping on Active Directory Domain Controllers (KB5014754). Blocks certificate spoofing and privilege escalation attacks (including ADCS ESC9 and ESC10) that rely on weak UPN/subject-based certificate mapping.

## PowerShell

```powershell
# Enforce strong certificate mapping on Domain Controller (2 = Full Enforcement)
Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\Kdc" -Name "StrongCertificateBindingEnforcement" -Value 2 -Type DWord

# Verify
Get-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\Kdc" -Name "StrongCertificateBindingEnforcement"
```

## Intune CSP

> Applies strictly to Active Directory Domain Controllers (no Intune MDM CSP equivalent).

## Impact

- ✅ Blocks weak certificate mapping attacks and ADCS ESC9/ESC10 domain compromise paths
- ⚠️ Certificates issued before May 2022 without SID security extension (1.3.6.1.4.1.311.25.2) must be re-enrolled before setting value 2
- ℹ️ Monitor KDC Event IDs 39 and 41 in Compatibility Mode (value 1) before enforcing value 2

## Use Cases

- Active Directory Certificate Services (ADCS) hardening
- Preventing certificate-based Domain Admin impersonation (T1649)

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1649](https://attack.mitre.org/techniques/T1649/) | Steal or Forge Authentication Certificates |
| [T1078.002](https://attack.mitre.org/techniques/T1078/002/) | Valid Accounts: Domain Accounts |

## Compliance References

- **CIS Benchmark:** Active Directory PKI Hardening
- **NIST SP 800-53:** IA-5(2), SC-12
- **Microsoft Security Baseline:** KB5014754 Full Enforcement

## Metadata

- **Policy ID:** AD-006
- **Applies To:** Windows Server 2016, Windows Server 2019, Windows Server 2022, Windows Server 2025

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
