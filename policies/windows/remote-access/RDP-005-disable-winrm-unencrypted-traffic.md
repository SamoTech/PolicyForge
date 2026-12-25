---
id: RDP-005
name: Disable Unencrypted Traffic on WinRM Service
category: [Remote Access, WinRM Security]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# RDP-005 — Disable Unencrypted Traffic on WinRM Service

> 🟠 **Risk Level: High**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> Windows Remote Management (WinRM) -> WinRM Service -> Allow unencrypted traffic -> Disabled
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service` | `AllowUnencryptedTraffic` | `0` | REG_DWORD |

## Description

Ensures the Windows Remote Management (WinRM) service rejects all unencrypted HTTP SOAP/PowerShell remoting traffic. Enforces message-level Kerberos/Negotiate encryption or HTTPS transport for all remote PowerShell management sessions.

## PowerShell

```powershell
# Disallow unencrypted traffic on WinRM Service
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "AllowUnencryptedTraffic" -Value 0 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "AllowUnencryptedTraffic"
```

## Intune CSP

> Deploy via Intune Settings Catalog (Windows Remote Management -> WinRM Service -> Allow unencrypted traffic -> Disabled).

## Impact

- ✅ Prevents plaintext interception of remote PowerShell commands and output
- ✅ Compatible with default Kerberos/Negotiate PowerShell Remoting in Active Directory

## Use Cases

- Enterprise PowerShell Remoting hardening
- CIS Level 1 & DISA STIG baseline compliance

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1021.006](https://attack.mitre.org/techniques/T1021/006/) | Remote Services: Windows Remote Management |
| [T1040](https://attack.mitre.org/techniques/T1040/) | Network Sniffing |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.89.2.3 (L1)
- **DISA STIG:** WN11-CC-000345
- **NIST SP 800-53:** SC-8
- **Microsoft Security Baseline:** Windows 11 / Server 2022

## Metadata

- **Policy ID:** RDP-005
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
