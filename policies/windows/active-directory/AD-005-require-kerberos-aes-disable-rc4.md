---
id: AD-005
name: Require Kerberos AES Encryption & Disable RC4/DES
category: [Active Directory, Credential Protection]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# AD-005 — Require Kerberos AES Encryption & Disable RC4/DES

> 🟠 **Risk Level: High**

## Policy Path

```
Computer Configuration -> Policies -> Windows Settings -> Security Settings -> Local Policies -> Security Options -> Network security: Configure encryption types allowed for Kerberos -> AES128_HMAC_SHA1, AES256_HMAC_SHA1, Future encryption types
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Kerberos\Parameters` | `SupportedEncryptionTypes` | `2147483640` | REG_DWORD |

## Description

Restricts Kerberos ticket encryption to AES128-HMAC-SHA1, AES256-HMAC-SHA1, and future algorithms (0x7FFFFFF8 = 2147483640), disabling legacy DES and RC4-HMAC. RC4 Kerberos tickets crack orders of magnitude faster offline during Kerberoasting and AS-REP Roasting attacks.

## PowerShell

```powershell
# Allow AES128, AES256, and Future Kerberos encryption types only (0x7FFFFFF8)
$path = "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Kerberos\Parameters"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "SupportedEncryptionTypes" -Value 2147483640 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "SupportedEncryptionTypes"
```

## Intune CSP

> Deploy via Intune Settings Catalog (Local Policies Security Options -> Network security: Configure encryption types allowed for Kerberos) or GPO.

## Impact

- ✅ Eliminates weak RC4 Kerberos downgrade used in fast offline Kerberoasting
- ⚠️ Legacy service accounts or third-party Kerberos appliances limited to RC4 must be upgraded to AES before fleet rollout

## Use Cases

- Kerberoasting (T1558.003) hardening
- DISA STIG and CIS Level 1 Kerberos cryptographic compliance

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1558.003](https://attack.mitre.org/techniques/T1558/003/) | Steal or Forge Kerberos Tickets: Kerberoasting |
| [T1558.004](https://attack.mitre.org/techniques/T1558/004/) | Steal or Forge Kerberos Tickets: AS-REP Roasting |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 2.3.11.4 (L1)
- **DISA STIG:** WN11-SO-000190
- **NIST SP 800-53:** SC-13, IA-5
- **Microsoft Security Baseline:** Windows 11 / Server 2022

## Metadata

- **Policy ID:** AD-005
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
