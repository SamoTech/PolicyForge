---
id: USB-001
name: Disable AutoPlay on All Drives
category: [Removable Media & USB, Endpoint Hardening]
risk_level: Medium
risk_emoji: 🟡
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# USB-001 — Disable AutoPlay on All Drives

> 🟡 **Risk Level: Medium**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> AutoPlay Policies -> Turn off AutoPlay -> Enabled (All drives)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer` | `NoDriveTypeAutoRun` | `255` | REG_DWORD |

## Description

Turns off AutoPlay across all drive types (0xFF = 255), preventing automatic content handlers or payloads from launching when removable USB drives, optical media, or network shares are attached.

## PowerShell

```powershell
# Disable AutoPlay on all drives (0xFF = 255)
$path = "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "NoDriveTypeAutoRun" -Value 255 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "NoDriveTypeAutoRun"
```

## Intune CSP

> Deploy via Intune Settings Catalog (AutoPlay Policies -> Turn off AutoPlay -> All drives).

## Impact

- ✅ Eliminates automatic execution prompts from untrusted USB and removable media
- ✅ Zero disruption to normal manual file browsing in File Explorer

## Use Cases

- Preventing USB-borne malware propagation (T1091)
- CIS Level 1 & DISA STIG baseline compliance

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1091](https://attack.mitre.org/techniques/T1091/) | Replication Through Removable Media |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.7.3 (L1)
- **DISA STIG:** WN11-CC-000190
- **NIST SP 800-53:** MP-7
- **Microsoft Security Baseline:** Windows 11

## Metadata

- **Policy ID:** USB-001
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
