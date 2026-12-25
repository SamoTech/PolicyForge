---
id: RDP-001
name: Enforce High Encryption Level for Remote Desktop Sessions
category: [Remote Access, RDP Security]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# RDP-001 — Enforce High Encryption Level for Remote Desktop Sessions

> 🟠 **Risk Level: High**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> Remote Desktop Services -> Remote Desktop Session Host -> Security -> Set client connection encryption level -> Enabled (High Level)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services` | `MinEncryptionLevel` | `3` | REG_DWORD |

## Description

Sets the minimum encryption level for all Remote Desktop Protocol (RDP) connections to High (128-bit encryption in both directions). Prevents RDP clients from negotiating weak low-encryption sessions susceptible to passive eavesdropping.

## PowerShell

```powershell
# Enforce High encryption level for RDP (3 = High)
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "MinEncryptionLevel" -Value 3 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "MinEncryptionLevel"
```

## Intune CSP

> Deploy via Intune Settings Catalog (Remote Desktop Session Host -> Security -> Set client connection encryption level).

## Impact

- ✅ Guarantees 128-bit encryption for all RDP traffic
- ✅ Compatible with all modern Windows, macOS, and FreeRDP clients

## Use Cases

- Hardening jump hosts and Remote Desktop Session Hosts
- PCI-DSS / HIPAA encrypted remote administration compliance

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1021.001](https://attack.mitre.org/techniques/T1021/001/) | Remote Services: Remote Desktop Protocol |
| [T1040](https://attack.mitre.org/techniques/T1040/) | Network Sniffing |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.57.3.9.5 (L1)
- **DISA STIG:** WN11-CC-000295
- **NIST SP 800-53:** SC-8, SC-13
- **PCI-DSS:** 4.2
- **HIPAA:** 164.312(e)(1)

## Metadata

- **Policy ID:** RDP-001
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
