---
id: RDP-004
name: Disable Client Drive Redirection in Remote Desktop Sessions
category: [Remote Access, Data Loss Prevention]
risk_level: Medium
risk_emoji: 🟡
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# RDP-004 — Disable Client Drive Redirection in Remote Desktop Sessions

> 🟡 **Risk Level: Medium**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> Remote Desktop Services -> Remote Desktop Session Host -> Device and Resource Redirection -> Do not allow drive redirection -> Enabled
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services` | `fDisableCdm` | `1` | REG_DWORD |

## Description

Prevents users from mapping local client drives (\\tsclient\c) into a remote RDP session. Disabling drive redirection limits malware transfer across trust boundaries and prevents casual data exfiltration from hardened servers.

## PowerShell

```powershell
# Disable RDP local drive redirection
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "fDisableCdm" -Value 1 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "fDisableCdm"
```

## Intune CSP

> Deploy via Intune Settings Catalog (Remote Desktop Session Host -> Device and Resource Redirection -> Do not allow drive redirection).

## Impact

- ✅ Prevents lateral tool transfer and data exfiltration over \\tsclient shares
- ⚠️ Admins transferring files to servers should use signed artifact repositories or approved jump transfers

## Use Cases

- Tier-0/Tier-1 server isolation
- Regulated PCI-DSS and HIPAA server hardening

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1021.001](https://attack.mitre.org/techniques/T1021/001/) | Remote Services: Remote Desktop Protocol |
| [T1048](https://attack.mitre.org/techniques/T1048/) | Exfiltration Over Alternative Protocol |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.57.3.3.2 (L1)
- **DISA STIG:** WN11-CC-000275
- **NIST SP 800-53:** AC-4, SC-7
- **PCI-DSS:** 1.3

## Metadata

- **Policy ID:** RDP-004
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
