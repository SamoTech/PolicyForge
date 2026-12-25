---
id: USB-004
name: Block External DMA Devices (Kernel DMA Protection Policy)
category: [Removable Media & USB, Hardware Security]
risk_level: Medium
risk_emoji: 🟡
applies_to: [Windows 10 1903+, Windows 11]
test_status: "✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022"
---

# USB-004 — Block External DMA Devices (Kernel DMA Protection Policy)

> 🟡 **Risk Level: Medium**

## Policy Path

```
Computer Configuration -> Administrative Templates -> System -> Kernel DMA Protection -> Enumeration policy for external devices incompatible with Kernel DMA Protection -> Enabled (Block all)
```

## Registry

| Key | Value | Data | Type |
|---|---|---|---|
| `HKLM\SOFTWARE\Policies\Microsoft\Windows\Kernel DMA Protection` | `DeviceEnumerationPolicy` | `0` | REG_DWORD |

## Description

Configures Kernel DMA Protection to block external PCIe/Thunderbolt/USB4 devices that do not support DMA remapping (0 = Block all; 1 = Only after log in). Protects BitLocker keys and OS memory against physical Thunderbolt/PCIe DMA extraction attacks on stolen laptops.

## PowerShell

```powershell
# Block incompatible external DMA devices (0 = Block all)
$path = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\Kernel DMA Protection"
if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
Set-ItemProperty -Path $path -Name "DeviceEnumerationPolicy" -Value 0 -Type DWord

# Verify
Get-ItemProperty -Path $path -Name "DeviceEnumerationPolicy"
```

## Intune CSP

| Setting | Value |
|---|---|
| OMA-URI | `./Device/Vendor/MSFT/Policy/Config/DmaGuard/DeviceEnumerationPolicy` |
| Data Type | Integer |
| Value | `0` |

## Impact

- ✅ Mitigates physical Thunderbolt / PCIe Direct Memory Access attacks against locked laptops
- ⚠️ Very old Thunderbolt docks lacking DMA-remapping drivers may be blocked (use value 1 if legacy docks must work after unlock)

## Use Cases

- Executive and traveling laptop physical security hardening
- Protecting BitLocker encryption keys in RAM

## MITRE ATT&CK Mapping

| Technique | Description |
|---|---|
| [T1200](https://attack.mitre.org/techniques/T1200/) | Hardware Additions |

## Compliance References

- **CIS Benchmark:** Windows 11 v3.0 — 18.9.25.1 (L1)
- **DISA STIG:** WN11-CC-000145
- **NIST SP 800-53:** PE-3, SC-28
- **Microsoft Security Baseline:** Windows 11

## Metadata

- **Policy ID:** USB-004
- **Applies To:** Windows 10 1903+, Windows 11

## Test Status

✅ Verified against Microsoft documentation, Windows 11 24H2 / Server 2022
