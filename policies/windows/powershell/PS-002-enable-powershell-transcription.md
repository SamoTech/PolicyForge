---
id: PS-002
name: Enable PowerShell Transcription Logging
category: [PowerShell & Scripting, Audit & Detection]
risk_level: Medium
risk_emoji: 🟡
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# PS-002 — Enable PowerShell Transcription Logging

> 🟡 **Risk Level: Medium**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> Windows PowerShell -> Turn on PowerShell Transcription -> Enabled
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows\PowerShell\Transcription` | `EnableTranscripting` | `1` | REG_DWORD |

## Description

Captures complete text transcripts of every PowerShell session (commands entered and console output) into a dedicated, ACL-protected output directory. Enables over-the-shoulder forensic reconstruction of attacker interactive PowerShell sessions.

## PowerShell

```powershell
# Enable PowerShell Transcription (configure a write-only OutputDirectory in production)
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\Transcription"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "EnableTranscripting" -Value 1 -Type DWord
Set-ItemProperty -Path $path -Name "EnableInvocationHeader" -Value 1 -Type DWord

# Verify
Get-ItemProperty -Path $path
```

## Intune CSP

> Deploy via Intune Settings Catalog (Windows PowerShell -> Turn on PowerShell Transcription).

## Impact

- ✅ Produces complete timestamped session transcripts for incident response
- ⚠️ Protect the transcript directory with strict ACLs and rotate old files to avoid disk fill or credential exposure in transcripts

## Use Cases

- Jump server and Tier-0 admin session auditing
- Post-incident forensic reconstruction

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1059.001](https://attack.mitre.org/techniques/T1059/001/) | Command and Scripting Interpreter: PowerShell |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.87.3 (L1)
- **DISA STIG:** WN11-CC-000327
- **NIST SP 800-53:** AU-12

## Metadata

- **Policy ID:** PS-002
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
