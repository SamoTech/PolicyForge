---
id: TLS-004
name: Enforce Strong TLS 1.2+ Cryptography in .NET Framework
category: [TLS & Cryptography, Application Hardening]
risk_level: Medium
risk_emoji: 🟡
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# TLS-004 — Enforce Strong TLS 1.2+ Cryptography in .NET Framework

> 🟡 **Risk Level: Medium**

## Policy Path

```
Registry Policy -> HKLM\SOFTWARE\Microsoft\.NETFramework\v4.0.30319 (SchUseStrongCrypto = 1, SystemDefaultTlsVersions = 1)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Microsoft\.NETFramework\v4.0.30319` | `SchUseStrongCrypto` | `1` | REG_DWORD |
| `HKLM\SOFTWARE\Microsoft\.NETFramework\v4.0.30319` | `SystemDefaultTlsVersions` | `1` | REG_DWORD |

## Description

Forces .NET Framework 4.x applications (including Windows PowerShell 5.1 and PowerShellGet) to use OS-default strong TLS versions (TLS 1.2/1.3) rather than defaulting to legacy TLS 1.0. Required on hardened hosts after disabling TLS 1.0/1.1.

## PowerShell

```powershell
# Enforce strong TLS in .NET Framework 4.x (64-bit & 32-bit)
foreach ($path in @(
  "HKLM:\SOFTWARE\Microsoft\.NETFramework\v4.0.30319",
  "HKLM:\SOFTWARE\WOW6432Node\Microsoft\.NETFramework\v4.0.30319"
)) {
  if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
  Set-ItemProperty -Path $path -Name "SchUseStrongCrypto" -Value 1 -Type DWord
  Set-ItemProperty -Path $path -Name "SystemDefaultTlsVersions" -Value 1 -Type DWord
}

# Verify
Get-ItemProperty -Path "HKLM:\SOFTWARE\Microsoft\.NETFramework\v4.0.30319" -Name SchUseStrongCrypto, SystemDefaultTlsVersions
```

## Intune CSP

> Deploy via GPO Registry Preferences or Intune Platform Script.

## Impact

- ✅ Prevents .NET 4.x apps and PowerShell 5.1 from negotiating TLS 1.0
- ✅ Fixes TLS handshake failures when connecting to modern TLS 1.2+ endpoints (e.g., PowerShell Gallery, Azure, GitHub)

## Use Cases

- Pairing with TLS-001 / TLS-002 so Windows PowerShell and .NET apps keep working smoothly
- Enterprise cryptographic compliance

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1040](https://attack.mitre.org/techniques/T1040/) | Network Sniffing |
| [T1557](https://attack.mitre.org/techniques/T1557/) | Adversary-in-the-Middle |

## Compliance References

- **NIST SP 800-53:** SC-8, SC-13
- **PCI-DSS:** 4.2.1
- **Microsoft Security Baseline:** .NET TLS Best Practices

## Metadata

- **Policy ID:** TLS-004
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
