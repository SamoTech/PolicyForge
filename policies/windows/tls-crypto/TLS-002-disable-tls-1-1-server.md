---
id: TLS-002
name: Disable Legacy TLS 1.1 Server Protocol (SCHANNEL)
category: [TLS & Cryptography, Network Security]
risk_level: Medium
risk_emoji: 🟡
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# TLS-002 — Disable Legacy TLS 1.1 Server Protocol (SCHANNEL)

> 🟡 **Risk Level: Medium**

## Policy Path

```
Registry Policy -> HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.1\Server (Enabled = 0, DisabledByDefault = 1)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.1\Server` | `Enabled` | `0` | REG_DWORD |
| `HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.1\Server` | `DisabledByDefault` | `1` | REG_DWORD |

## Description

Disables the deprecated TLS 1.1 protocol in Windows SCHANNEL for server listeners. TLS 1.1 lacks modern AEAD cipher suites (GCM/ChaCha20) and SHA-256 integrity and was deprecated by RFC 8996 in favor of TLS 1.2 and TLS 1.3.

## PowerShell

```powershell
# Disable TLS 1.1 Server in SCHANNEL (requires reboot)
$path = "HKLM:\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.1\Server"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "Enabled" -Value 0 -Type DWord
Set-ItemProperty -Path $path -Name "DisabledByDefault" -Value 1 -Type DWord

# Verify
Get-ItemProperty -Path $path
```

## Intune CSP

> Deploy via GPO Registry Preferences or Intune Platform Script (no native SCHANNEL CSP).

## Impact

- ✅ Enforces TLS 1.2 / TLS 1.3 baseline across Windows services
- ⚠️ Requires reboot; verify no legacy internal agents still rely on TLS 1.1

## Use Cases

- PCI-DSS & NIST SP 800-52r2 cryptographic hardening
- Clearing deprecated TLS scanner findings on Windows Server

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1040](https://attack.mitre.org/techniques/T1040/) | Network Sniffing |
| [T1557](https://attack.mitre.org/techniques/T1557/) | Adversary-in-the-Middle |

## Compliance References

- **PCI-DSS:** 4.2.1
- **NIST SP 800-52:** Rev 2
- **HIPAA:** 164.312(e)(1)

## Metadata

- **Policy ID:** TLS-002
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
