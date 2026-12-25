---
id: PS-005
name: Disable Legacy PowerShell v2 Engine (Prevent AMSI Downgrade)
category: [PowerShell & Scripting, Defense Evasion Mitigation]
risk_level: Critical
risk_emoji: 🔴
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# PS-005 — Disable Legacy PowerShell v2 Engine (Prevent AMSI Downgrade)

> 🔴 **Risk Level: Critical**

## Policy Path

```
Windows Optional Feature -> Disable MicrosoftWindowsPowerShellV2Root and MicrosoftWindowsPowerShellV2 (via PowerShell / DISM / Intune Remediation)
```

## Registry

> **Note:** This setting is managed via Active Directory / Windows Optional Feature rather than a direct static registry key. Use the PowerShell commands below.

## Description

Removes the legacy Windows PowerShell 2.0 engine. PowerShell v2 lacks AMSI (Antimalware Scan Interface), Script Block Logging, Module Logging, and Constrained Language Mode — attackers trivially bypass modern endpoint defenses simply by running `powershell.exe -Version 2` unless the v2 engine is uninstalled.

## PowerShell

```powershell
# Remove legacy PowerShell v2 engine to block AMSI and logging downgrade attacks
Disable-WindowsOptionalFeature -Online -FeatureName MicrosoftWindowsPowerShellV2Root -NoRestart

# Verify (Expected: Disabled or DisabledWithPayloadRemoved)
Get-WindowsOptionalFeature -Online -FeatureName MicrosoftWindowsPowerShellV2Root | Select-Object FeatureName, State
```

## Intune CSP

> Deploy via Intune Proactive Remediation or PowerShell Platform Script (no direct OMA-URI CSP).

## Impact

- ✅ Closes the classic `powershell -Version 2` bypass of AMSI and Script Block Logging
- ✅ Zero impact on modern Windows 10/11 and Server 2019+ workloads (which use PowerShell 5.1/7)

## Use Cases

- Preventing AMSI and PowerShell logging bypasses
- Mandatory SOC / Blue Team baseline on all Windows endpoints

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1059.001](https://attack.mitre.org/techniques/T1059/001/) | Command and Scripting Interpreter: PowerShell |
| [T1562.001](https://attack.mitre.org/techniques/T1562/001/) | Impair Defenses: Disable or Modify Tools |

## Compliance References

- **DISA STIG:** WN10-00-000155
- **NIST SP 800-53:** CM-7, SI-3
- **ACSC Essential Eight:** User Application Hardening
- **Microsoft Security Baseline:** Windows 10/11

## Metadata

- **Policy ID:** PS-005
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
