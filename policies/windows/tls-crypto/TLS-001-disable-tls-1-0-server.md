---
id: TLS-001
name: Disable Legacy TLS 1.0 Server Protocol (SCHANNEL)
category: [TLS & Cryptography, Network Security]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# TLS-001 — Disable Legacy TLS 1.0 Server Protocol (SCHANNEL)

> 🟠 **Risk Level: High**

## Policy Path

```
Registry Policy -> HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.0\Server (Enabled = 0, DisabledByDefault = 1)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.0\Server` | `Enabled` | `0` | REG_DWORD |
| `HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.0\Server` | `DisabledByDefault` | `1` | REG_DWORD |

## Description

Disables the deprecated TLS 1.0 protocol in Windows SCHANNEL for inbound server connections. TLS 1.0 suffers from BEAST, POODLE, and weak cipher vulnerabilities and is formally prohibited by PCI-DSS, NIST SP 800-52r2, and RFC 8996.

## PowerShell

```powershell
# Disable TLS 1.0 Server in SCHANNEL (requires reboot to take full effect)
$path = "HKLM:\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.0\Server"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "Enabled" -Value 0 -Type DWord
Set-ItemProperty -Path $path -Name "DisabledByDefault" -Value 1 -Type DWord

# Verify
Get-ItemProperty -Path $path
```

## Intune CSP

> Deploy via GPO Registry Preferences or Intune Platform Script (no native SCHANNEL CSP).

## Impact

- ✅ Eliminates deprecated TLS 1.0 downgrade surface on IIS, RDP, LDAPS, and SQL Server
- ⚠️ Requires a system restart; verify legacy clients support TLS 1.2 or TLS 1.3 first

## Use Cases

- PCI-DSS 4.0 and HIPAA transport encryption compliance
- Passing external/internal vulnerability scans (Qualys, Nessus, Tenable)

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1040](https://attack.mitre.org/techniques/T1040/) | Network Sniffing |
| [T1557](https://attack.mitre.org/techniques/T1557/) | Adversary-in-the-Middle |

## Compliance References

- **PCI-DSS:** 4.2.1 (Strong Cryptography)
- **NIST SP 800-52:** Rev 2 (TLS 1.2+ Required)
- **DISA STIG:** WN22-CC-000010
- **HIPAA:** 164.312(e)(1)

## Metadata

- **Policy ID:** TLS-001
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
