import { createHash } from 'node:crypto';
import type { Policy } from './policy-types';

export const AUDIT_TOOL_VERSION = '1.1.1';
export const AUDIT_RELEASE_TAG = `audit-v${AUDIT_TOOL_VERSION}`;
export const AUDIT_SCRIPT_GUID = '7c94b2d8-4a1f-4e6c-9b3a-8e2f5c1d7a04';

export interface AuditCheck {
  id: string;
  name: string;
  risk: string;
  hive: string; // e.g. HKLM:\SOFTWARE\...
  value: string;
  type: 'DWord' | 'String';
  expected: string;
}

function toPsDrive(regPath: string): string | null {
  const m = regPath.trim().match(/^(HKLM|HKCU|HKEY_LOCAL_MACHINE|HKEY_CURRENT_USER)\\(.+)$/i);
  if (!m) return null;
  const hive = /^HKLM|^HKEY_LOCAL/i.test(m[1]) ? 'HKLM' : 'HKCU';
  return `${hive}:\\${m[2].replace(/\s+$/, '')}`;
}

/** Extract machine-checkable registry assertions from policies. */
export function extractAuditChecks(policies: Policy[]): AuditCheck[] {
  const checks: AuditCheck[] = [];
  for (const p of policies) {
    const hive = toPsDrive(p.registry_path ?? '');
    if (!hive) continue;
    for (const line of (p.registry_value ?? '').split('\n').map((l) => l.trim()).filter(Boolean)) {
      const m = line.match(/^([^=]+?)\s*=\s*(.+?)(?:\s*\((REG_[A-Z_]+)\))?$/);
      if (!m) continue;
      const name = m[1].trim().replace(/^`|`$/g, '');
      const raw = m[2].trim().replace(/^`|`$/g, '').replace(/^"|"$/g, '');
      const type = (m[3] ?? '').toUpperCase();
      if (!name || /\s{2,}|[|<>]/.test(name)) continue;
      if (type === 'REG_DWORD' || (!type && /^\d+$/.test(raw))) {
        if (!/^\d+$/.test(raw)) continue;
        checks.push({ id: p.id, name: p.name, risk: p.risk_level, hive, value: name, type: 'DWord', expected: raw });
      } else if (type === 'REG_SZ' || type === 'REG_EXPAND_SZ') {
        checks.push({ id: p.id, name: p.name, risk: p.risk_level, hive, value: name, type: 'String', expected: raw });
      }
    }
  }
  return checks;
}

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;

/** Compute lowercase hex SHA-256 of the exact generated script bytes. */
export function computeAuditSha256(script: string): string {
  return createHash('sha256').update(script, 'utf8').digest('hex');
}

/** Generate a deterministic, read-only PowerShell audit script (Windows PowerShell 5.1+ / PowerShell 7). */
export function generateAuditScript(policies: Policy[]): string {
  const checks = extractAuditChecks(policies);
  const policyCount = new Set(checks.map((c) => c.id)).size;
  const rows = checks
    .map((c) => `  @(${q(c.id)}, ${q(c.name)}, ${q(c.risk)}, ${q(c.hive)}, ${q(c.value)}, ${q(c.type)}, ${q(c.expected)})`)
    .join(',\n');

  return `<#PSScriptInfo

.VERSION ${AUDIT_TOOL_VERSION}

.GUID ${AUDIT_SCRIPT_GUID}

.AUTHOR Ossama Hashim

.COMPANYNAME SamoTech

.COPYRIGHT (c) 2026 Ossama Hashim. Released under the MIT License.

.TAGS Windows Security GPO GroupPolicy Audit Hardening Baseline ReadOnly PolicyForge

.LICENSEURI https://github.com/SamoTech/PolicyForge/blob/main/LICENSE

.PROJECTURI https://ms-gpo.vercel.app/tool/

.RELEASENOTES
v${AUDIT_TOOL_VERSION}: Published to PowerShell Gallery (Install-Script PolicyForge-Audit). Strictly read-only: checks ${policyCount} PolicyForge policies (${checks.length} registry checks) out of ${policies.length} documented policies.

#>

<#
.SYNOPSIS
  PolicyForge Audit v${AUDIT_TOOL_VERSION} - READ-ONLY Windows security baseline check.
.DESCRIPTION
  Compares this PC's registry-based policy settings against ${policyCount} PolicyForge
  policies (${checks.length} checks) out of ${policies.length} documented policies. Makes NO changes.
  Produces a console summary, a CSV and an HTML report. Run as a normal user; run as Administrator
  for full HKLM visibility.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\\PolicyForge-Audit.ps1
.EXAMPLE
  Install-Script -Name PolicyForge-Audit -Scope CurrentUser; PolicyForge-Audit.ps1
.NOTES
  Version ${AUDIT_TOOL_VERSION} - https://ms-gpo.vercel.app/tool/ - https://github.com/SamoTech/PolicyForge
#>
[CmdletBinding()]
param(
  [string]$OutDir = [Environment]::GetFolderPath('Desktop'),
  [switch]$NoOpen
)

$ErrorActionPreference = 'Stop'
if (-not $OutDir -or -not (Test-Path $OutDir)) { $OutDir = $env:TEMP }

$checks = @(
${rows}
)

$results = foreach ($c in $checks) {
  $id, $name, $risk, $path, $val, $type, $expected = $c
  $actual = $null
  try { $actual = (Get-ItemProperty -Path $path -Name $val -ErrorAction Stop).$val } catch { $actual = $null }
  if ($null -eq $actual) { $status = 'NotConfigured' }
  elseif ("$actual" -eq "$expected") { $status = 'Compliant' }
  else { $status = 'NonCompliant' }
  [pscustomobject]@{
    PolicyId = $id; Policy = $name; Risk = $risk; Status = $status
    Key = $path; Value = $val; Expected = $expected; Actual = $(if ($null -eq $actual) { '' } else { "$actual" })
  }
}

$total = @($results).Count
$ok = @($results | Where-Object Status -eq 'Compliant').Count
$bad = @($results | Where-Object Status -eq 'NonCompliant').Count
$nc = @($results | Where-Object Status -eq 'NotConfigured').Count
$score = if ($total) { [math]::Round(100 * $ok / $total) } else { 0 }

Write-Host ''
Write-Host "PolicyForge Audit - $env:COMPUTERNAME ($((Get-CimInstance Win32_OperatingSystem).Caption))" -ForegroundColor Cyan
Write-Host ("Checks: {0}  Compliant: {1}  Non-compliant: {2}  Not configured: {3}  Score: {4}%" -f $total, $ok, $bad, $nc, $score)
Write-Host ''
Write-Host 'Top gaps (Critical/High, not compliant):' -ForegroundColor Yellow
$results | Where-Object { $_.Status -ne 'Compliant' -and $_.Risk -in 'Critical', 'High' } |
  Sort-Object @{e={ if ($_.Risk -eq 'Critical') { 0 } else { 1 } }}, PolicyId |
  Select-Object -First 15 PolicyId, Risk, Status, Policy | Format-Table -AutoSize

$stamp = Get-Date -Format 'yyyyMMdd-HHmm'
$csv = Join-Path $OutDir "PolicyForge-Audit-$stamp.csv"
$html = Join-Path $OutDir "PolicyForge-Audit-$stamp.html"
$results | Export-Csv -Path $csv -NoTypeInformation -Encoding UTF8

$style = '<style>body{font-family:Segoe UI,sans-serif;margin:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:4px 8px;font-size:13px}th{background:#0078d4;color:#fff}</style>'
$pre = "<h1>PolicyForge Audit</h1><p>$env:COMPUTERNAME - $(Get-Date) - Score <b>$score%</b> ($ok compliant / $bad non-compliant / $nc not configured of $total)</p><p>Read-only report. Source: https://ms-gpo.vercel.app</p>"
$results | Sort-Object Status, Risk | ConvertTo-Html -Head $style -PreContent $pre | Out-File $html -Encoding UTF8

Write-Host "CSV : $csv"
Write-Host "HTML: $html"
if (-not $NoOpen) { try { Start-Process $html } catch {} }
`;
}
