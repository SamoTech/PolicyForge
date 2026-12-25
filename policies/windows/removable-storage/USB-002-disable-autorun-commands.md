---
id: USB-002
name: Set Default Behavior for AutoRun to Do Not Execute
category: [Removable Media & USB, Endpoint Hardening]
risk_level: Medium
risk_emoji: 🟡
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# USB-002 — Set Default Behavior for AutoRun to Do Not Execute

> 🟡 **Risk Level: Medium**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> AutoPlay Policies -> Set the default behavior for AutoRun -> Enabled (Do not execute any autorun commands)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer` | `NoAutorun` | `1` | REG_DWORD |

## Description

Blocks execution of autorun.inf commands from removable media and optical drives even if AutoPlay is invoked, eliminating legacy AutoRun infection vectors.

## PowerShell

```powershell
# Block all AutoRun commands (1 = Do not execute any autorun commands)
$path = "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "NoAutorun" -Value 1 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "NoAutorun"
```

## Intune CSP

> Deploy via Intune Settings Catalog (AutoPlay Policies -> Set the default behavior for AutoRun).

## Impact

- ✅ Prevents autorun.inf payload execution on inserted media
- ✅ Safe to deploy fleet-wide across workstations and servers

## Use Cases

- Workstation removable media baseline hardening
- CIS Level 1 & DISA STIG compliance

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1091](https://attack.mitre.org/techniques/T1091/) | Replication Through Removable Media |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.7.2 (L1)
- **DISA STIG:** WN11-CC-000185
- **NIST SP 800-53:** MP-7
- **Microsoft Security Baseline:** Windows 11

## Metadata

- **Policy ID:** USB-002
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
