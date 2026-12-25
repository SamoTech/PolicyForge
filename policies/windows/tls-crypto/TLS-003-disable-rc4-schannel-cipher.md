---
id: TLS-003
name: Disable Weak RC4 128/128 Cipher in SCHANNEL
category: [TLS & Cryptography, Network Security]
risk_level: High
risk_emoji: 🟠
applies_to: [Windows 10, Windows 11, Windows Server 2016+]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# TLS-003 — Disable Weak RC4 128/128 Cipher in SCHANNEL

> 🟠 **Risk Level: High**

## Policy Path

```
Registry Policy -> HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Ciphers\RC4 128/128 (Enabled = 0)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Ciphers\RC4 128/128` | `Enabled` | `0` | REG_DWORD |

## Description

Disables the cryptographically broken RC4 128/128 stream cipher in Windows SCHANNEL. RC4 has statistical biases allowing plaintext recovery (Bar Mitzvah / NOMORE attacks) and is banned by RFC 7465 and modern compliance frameworks.

## PowerShell

```powershell
# Disable RC4 128/128 cipher in SCHANNEL (requires reboot)
$path = "HKLM:\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Ciphers\RC4 128/128"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "Enabled" -Value 0 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "Enabled"
```

## Intune CSP

> Deploy via GPO Registry Preferences or Intune Platform Script (no native SCHANNEL CSP).

## Impact

- ✅ Eliminates weak RC4 TLS cipher suites across IIS, RDP, and LDAPS
- ⚠️ Requires a system reboot for SCHANNEL to drop the cipher suite

## Use Cases

- Hardening Windows TLS cipher suites against weak-crypto audits
- PCI-DSS, NIST, and DISA STIG server baseline

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1040](https://attack.mitre.org/techniques/T1040/) | Network Sniffing |
| [T1600](https://attack.mitre.org/techniques/T1600/) | Weaken Encryption |

## Compliance References

- **PCI-DSS:** 4.2.1
- **NIST SP 800-53:** SC-13
- **DISA STIG:** WN22-CC-000020

## Metadata

- **Policy ID:** TLS-003
- **Applies To:** Windows 10, Windows 11, Windows Server 2016+

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
