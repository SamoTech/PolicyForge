---
id: RDP-006
name: Disable Basic Authentication on WinRM Service
category: [Remote Access, WinRM Security]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# RDP-006 — Disable Basic Authentication on WinRM Service

> 🟠 **Risk Level: High**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> Windows Remote Management (WinRM) -> WinRM Service -> Allow Basic authentication -> Disabled
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service` | `AllowBasic` | `0` | REG_DWORD |

## Description

Disables HTTP Basic authentication on the WinRM service, which transmits credentials in reversible Base64 encoding. Forces modern Kerberos or certificate-based authentication for remote management.

## PowerShell

```powershell
# Disable Basic authentication on WinRM Service
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "AllowBasic" -Value 0 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "AllowBasic"
```

## Intune CSP

> Deploy via Intune Settings Catalog (Windows Remote Management -> WinRM Service -> Allow Basic authentication -> Disabled).

## Impact

- ✅ Eliminates Base64 plaintext credential transmission over WinRM
- ⚠️ Automation tools (e.g., Ansible) connecting via WinRM Basic auth should switch to Kerberos or certificate auth over HTTPS

## Use Cases

- Securing Windows Server and workstation WinRM listeners
- CIS Level 1 & DISA STIG compliance

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1021.006](https://attack.mitre.org/techniques/T1021/006/) | Remote Services: Windows Remote Management |
| [T1552](https://attack.mitre.org/techniques/T1552/) | Unsecured Credentials |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.89.2.1 (L1)
- **DISA STIG:** WN11-CC-000340
- **NIST SP 800-53:** IA-2, IA-5
- **Microsoft Security Baseline:** Windows 11 / Server 2022

## Metadata

- **Policy ID:** RDP-006
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
