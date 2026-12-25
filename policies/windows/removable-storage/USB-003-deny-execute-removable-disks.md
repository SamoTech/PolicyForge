---
id: USB-003
name: Deny Execute Access on Removable Disks
category: [Removable Media & USB, Execution Control]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# USB-003 — Deny Execute Access on Removable Disks

> 🟠 **Risk Level: High**

## Policy Path

```
Computer Configuration -> Administrative Templates -> System -> Removable Storage Access -> Removable Disks: Deny execute access -> Enabled
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows\RemovableStorageDevices\{53f5630d-b6bf-11d0-94f2-00a0c91efb8b}` | `Deny_Execute` | `1` | REG_DWORD |

## Description

Blocks running executables directly from USB flash drives and removable disks while still permitting read/write data access if allowed by policy. Directly disrupts physical USB-drop malware execution and portable hacking tools.

## PowerShell

```powershell
# Deny direct program execution from removable disks
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\RemovableStorageDevices\{53f5630d-b6bf-11d0-94f2-00a0c91efb8b}"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "Deny_Execute" -Value 1 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "Deny_Execute"
```

## Intune CSP

> Deploy via Intune Settings Catalog (System -> Removable Storage Access -> Removable Disks: Deny execute access).

## Impact

- ✅ Stops users or attackers from launching portable executables directly off USB sticks
- ⚠️ IT support staff using portable USB diagnostic tools should copy approved signed tools or use a separate Admin OU

## Use Cases

- Corporate endpoint protection against USB drops
- High-security kiosk and call-center workstation hardening

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1091](https://attack.mitre.org/techniques/T1091/) | Replication Through Removable Media |
| [T1052.001](https://attack.mitre.org/techniques/T1052/001/) | Exfiltration Over Physical Medium: Exfiltration over USB |

## Compliance References

- **CIS Benchmark:** Windows 11 — Removable Storage Hardening
- **NIST SP 800-53:** MP-7, CM-7
- **ISO 27001:** A.8.10

## Metadata

- **Policy ID:** USB-003
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
