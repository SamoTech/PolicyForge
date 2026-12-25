---
id: RDP-003
name: Block Password Saving in Remote Desktop Client
category: [Remote Access, Credential Protection]
risk_level: Medium
risk_emoji: 🟡
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# RDP-003 — Block Password Saving in Remote Desktop Client

> 🟡 **Risk Level: Medium**

## Policy Path

```
Computer Configuration -> Administrative Templates -> Windows Components -> Remote Desktop Services -> Remote Desktop Connection Client -> Do not allow passwords to be saved -> Enabled
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services` | `DisablePasswordSaving` | `1` | REG_DWORD |

## Description

Prevents the Remote Desktop Connection client (mstsc.exe) from caching credentials in Windows Credential Manager or .rdp files. Stored RDP passwords are a prime target for post-exploitation tools (DPAPI / VaultCmd) on compromised admin laptops.

## PowerShell

```powershell
# Disable saving passwords in Remote Desktop client
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "DisablePasswordSaving" -Value 1 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "DisablePasswordSaving"
```

## Intune CSP

> Deploy via Intune Settings Catalog (Remote Desktop Connection Client -> Do not allow passwords to be saved).

## Impact

- ✅ Stops attackers from harvesting cached admin RDP credentials via DPAPI
- ⚠️ Users must enter credentials or use SSO/smartcard for each RDP session

## Use Cases

- Admin workstation (PAW) credential hygiene
- CIS Level 1 workstation baseline

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1555.004](https://attack.mitre.org/techniques/T1555/004/) | Credentials from Password Stores: Windows Credential Manager |
| [T1021.001](https://attack.mitre.org/techniques/T1021/001/) | Remote Services: Remote Desktop Protocol |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.10.57.2.2 (L1)
- **DISA STIG:** WN11-CC-000270
- **NIST SP 800-53:** IA-5
- **Microsoft Security Baseline:** Windows 11

## Metadata

- **Policy ID:** RDP-003
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
