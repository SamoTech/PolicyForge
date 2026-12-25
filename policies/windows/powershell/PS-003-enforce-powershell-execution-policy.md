---
id: PS-003
name: Enforce PowerShell Script Execution Policy (RemoteSigned)
category: [PowerShell & Scripting, Execution Control]
risk_level: Medium
risk_emoji: 🟡
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# PS-003 — Enforce PowerShell Script Execution Policy (RemoteSigned)

> 🟡 **Risk Level: Medium**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> Windows PowerShell -> Turn on Script Execution -> Enabled (Allow local scripts and remote signed scripts)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows\PowerShell` | `EnableScripts` | `1` | REG_DWORD |
| `HKLM\SOFTWARE\Policies\Microsoft\Windows\PowerShell` | `ExecutionPolicy` | `RemoteSigned` | REG_SZ |

## Description

Sets the machine-level PowerShell execution policy via Group Policy so downloaded Internet scripts require a trusted Authenticode signature while allowing local IT administration scripts. Note: ExecutionPolicy is a safety guardrail, not a hard security boundary — combine with WDAC/AppLocker and Constrained Language Mode for strict enforcement.

## PowerShell

```powershell
# Enforce RemoteSigned PowerShell execution policy via policy registry key
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "EnableScripts" -Value 1 -Type DWord
Set-ItemProperty -Path $path -Name "ExecutionPolicy" -Value "RemoteSigned" -Type String

# Verify
Get-ExecutionPolicy -List
```

## Intune CSP

> Deploy via Intune Settings Catalog (Windows PowerShell -> Turn on Script Execution).

## Impact

- ✅ Prevents accidental execution of unsigned downloaded .ps1 files
- ℹ️ Pair with WDAC (WDAC-001) or AppLocker for tamper-resistant script enforcement

## Use Cases

- Baseline workstation script hygiene
- Preventing accidental execution of untrusted downloaded scripts

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1059.001](https://attack.mitre.org/techniques/T1059/001/) | Command and Scripting Interpreter: PowerShell |

## Compliance References

- **CIS Benchmark:** Windows 11 — PowerShell Hardening
- **NIST SP 800-53:** CM-7
- **ACSC Essential Eight:** User Application Hardening

## Metadata

- **Policy ID:** PS-003
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
