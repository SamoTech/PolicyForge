---
id: PS-001
name: Enable PowerShell Module Logging
category: [PowerShell & Scripting, Audit & Detection]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# PS-001 — Enable PowerShell Module Logging

> 🟠 **Risk Level: High**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> Windows PowerShell -> Turn on Module Logging -> Enabled (Module Names: *)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ModuleLogging` | `EnableModuleLogging` | `1` | REG_DWORD |

## Description

Records pipeline execution details (Event ID 4103) for PowerShell modules, capturing command invocations, variable initialization, and output. Pairs with Script Block Logging (AUDIT-004) to give SOC teams full forensic visibility into fileless PowerShell attacks.

## PowerShell

```powershell
# Enable PowerShell Module Logging for all modules (*)
$base = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ModuleLogging"
$names = "$base\ModuleNames"
if (-not (Test-Path $names)) { New-Item -Path $names -Force | Out-Null }
Set-ItemProperty -Path $base -Name "EnableModuleLogging" -Value 1 -Type DWord
Set-ItemProperty -Path $names -Name "*" -Value "*" -Type String

# Verify
Get-ItemProperty -Path $base -Name "EnableModuleLogging"
```

## Intune CSP

> Deploy via Intune Settings Catalog (Windows PowerShell -> Turn on Module Logging).

## Impact

- ✅ Logs Event ID 4103 in Microsoft-Windows-PowerShell/Operational for SIEM detection
- ⚠️ Increases PowerShell Operational event log volume; size the log to at least 100 MB and forward to SIEM

## Use Cases

- Detecting fileless PowerShell post-exploitation (Empire, Cobalt Strike, Nishang)
- Blue team incident response and threat hunting

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1059.001](https://attack.mitre.org/techniques/T1059/001/) | Command and Scripting Interpreter: PowerShell |
| [T1027](https://attack.mitre.org/techniques/T1027/) | Obfuscated Files or Information |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.87.1 (L1)
- **DISA STIG:** WN11-CC-000326
- **NIST SP 800-53:** AU-2, AU-12
- **ACSC Essential Eight:** Event Logging

## Metadata

- **Policy ID:** PS-001
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
