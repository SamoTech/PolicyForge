---
id: RDP-002
name: Require TLS Security Layer for Remote Desktop Connections
category: [Remote Access, RDP Security]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# RDP-002 — Require TLS Security Layer for Remote Desktop Connections

> 🟠 **Risk Level: High**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> Remote Desktop Services -> Remote Desktop Session Host -> Security -> Require use of specific security layer for remote (RDP) connections -> Enabled (SSL/TLS)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services` | `SecurityLayer` | `2` | REG_DWORD |

## Description

Forces Remote Desktop Session Hosts to use TLS (SSL) for server authentication and session encryption instead of legacy native RDP Security Layer, preventing downgrade and man-in-the-middle attacks against RDP sessions.

## PowerShell

```powershell
# Require TLS (SSL) security layer for RDP (2 = SSL/TLS)
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "SecurityLayer" -Value 2 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "SecurityLayer"
```

## Intune CSP

> Deploy via Intune Settings Catalog (Remote Desktop Session Host -> Security -> Require use of specific security layer).

## Impact

- ✅ Prevents downgrade to legacy RDP encryption without certificate authentication
- ✅ Works seamlessly alongside Network Level Authentication (WIN-SECURITY-013)

## Use Cases

- Server and workstation RDP hardening
- Eliminating RDP MitM downgrade risks

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1021.001](https://attack.mitre.org/techniques/T1021/001/) | Remote Services: Remote Desktop Protocol |
| [T1557](https://attack.mitre.org/techniques/T1557/) | Adversary-in-the-Middle |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.57.3.9.3 (L1)
- **DISA STIG:** WN11-CC-000285
- **NIST SP 800-53:** SC-8(1)
- **Microsoft Security Baseline:** Windows 11 / Server 2022

## Metadata

- **Policy ID:** RDP-002
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
