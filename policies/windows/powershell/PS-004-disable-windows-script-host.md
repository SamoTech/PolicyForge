---
id: PS-004
name: Disable Windows Script Host (Block .vbs, .js, .wsf Scripts)
category: [PowerShell & Scripting, Phishing Defense]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# PS-004 — Disable Windows Script Host (Block .vbs, .js, .wsf Scripts)

> 🟠 **Risk Level: High**

## Policy Path

```
Registry Policy -> HKLM\SOFTWARE\Microsoft\Windows Script Host\Settings\Enabled = 0 (disables wscript.exe and cscript.exe execution)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Microsoft\Windows Script Host\Settings` | `Enabled` | `0` | REG_DWORD |

## Description

Disables the legacy Windows Script Host (wscript.exe and cscript.exe), blocking double-click and command-line execution of .vbs, .vbe, .js, .jse, and .wsf files. WSH scripts are heavily abused in email phishing attachments and initial-access loaders (QakBot, DarkGate, AsyncRAT).

## PowerShell

```powershell
# Disable Windows Script Host (blocks .vbs, .js, .wsf execution)
$path = "HKLM:\SOFTWARE\Microsoft\Windows Script Host\Settings"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "Enabled" -Value 0 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "Enabled"
```

## Intune CSP

> Deploy via Intune Remediation script or GPO Registry Preferences (no native ADMX toggle).

## Impact

- ✅ Eliminates an entire class of VBScript and JScript phishing payloads immediately
- ⚠️ Audit legacy logon scripts (.vbs) and migrate them to signed PowerShell before enabling

## Use Cases

- Phishing and initial-access malware defense
- Modernizing endpoints off legacy VBScript/JScript

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1059.005](https://attack.mitre.org/techniques/T1059/005/) | Command and Scripting Interpreter: Visual Basic |
| [T1059.007](https://attack.mitre.org/techniques/T1059/007/) | Command and Scripting Interpreter: JavaScript |
| [T1566.001](https://attack.mitre.org/techniques/T1566/001/) | Phishing: Spearphishing Attachment |

## Compliance References

- **ACSC Essential Eight:** User Application Hardening
- **NIST SP 800-53:** CM-7 (Least Functionality)
- **Microsoft Security Baseline:** Script Hardening Recommendation

## Metadata

- **Policy ID:** PS-004
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
