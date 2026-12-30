import { createHash } from 'node:crypto';
import type { Policy } from './policy-types';
import { buildBaselineChecks } from './compare';

export const AUDIT_TOOL_VERSION = '1.3.0';
export const AUDIT_RELEASE_TAG = `audit-v${AUDIT_TOOL_VERSION}`;
export const AUDIT_SCRIPT_GUID = '7c94b2d8-4a1f-4e6c-9b3a-8e2f5c1d7a04';

export type AuditSource = 'Registry' | 'Secedit';
export type AuditOperator = 'eq' | 'ge' | 'le_pos';

export interface AuditCheck {
  id: string;
  name: string;
  risk: string;
  source: AuditSource;
  hive: string; // e.g. HKLM:\SOFTWARE\... or Secedit\[System Access]
  value: string;
  type: 'DWord' | 'String';
  expected: string;
  op: AuditOperator;
}

function toPsDrive(regPath: string): string | null {
  const m = regPath.trim().match(/^(HKLM|HKCU|HKEY_LOCAL_MACHINE|HKEY_CURRENT_USER)\\(.+)$/i);
  if (!m) return null;
  const hive = /^HKLM|^HKEY_LOCAL/i.test(m[1]) ? 'HKLM' : 'HKCU';
  return `${hive}:\\${m[2].replace(/\s+$/, '')}`;
}

const SECEDIT_GE_KEYS = new Set([
  'MinimumPasswordLength',
  'PasswordHistorySize',
  'MinimumPasswordAge',
  'LockoutDuration',
  'ResetLockoutCount',
]);

const SECEDIT_LE_POS_KEYS = new Set([
  'MaximumPasswordAge',
  'LockoutBadCount',
]);

const SECEDIT_EQ_KEYS = new Set([
  'PasswordComplexity',
  'ClearTextPassword',
  'RelaxMinimumPasswordLengthLimits',
  'EnableAdminAccount',
  'EnableGuestAccount',
]);

/** Extract read-only [System Access] secedit assertions documented in Account Policies. */
function extractSeceditChecks(policies: Policy[]): AuditCheck[] {
  const checks: AuditCheck[] = [];
  const seenKeys = new Set<string>();

  const ordered = [...policies].sort((a, b) => a.id.localeCompare(b.id));
  for (const p of ordered) {
    if (!p.secedit || p.secedit.length === 0) continue;
    for (const entry of p.secedit) {
      const key = entry.key;
      const expected = entry.value;
      let op: AuditOperator | null = null;
      if (SECEDIT_GE_KEYS.has(key)) op = 'ge';
      else if (SECEDIT_LE_POS_KEYS.has(key)) op = 'le_pos';
      else if (SECEDIT_EQ_KEYS.has(key)) op = 'eq';
      if (!op) continue;
      const lower = key.toLowerCase();
      if (seenKeys.has(lower)) continue;
      seenKeys.add(lower);

      checks.push({
        id: p.id,
        name: p.name,
        risk: p.risk_level,
        source: 'Secedit',
        hive: 'Secedit\\[System Access]',
        value: key,
        type: 'DWord',
        expected,
        op,
      });
    }
  }

  return checks;
}

/** Extract machine-checkable Registry + read-only Secedit assertions strictly from policies/. */
export function extractAuditChecks(policies: Policy[]): AuditCheck[] {
  const baseline = buildBaselineChecks(policies);
  const regChecks: AuditCheck[] = [];

  for (const b of baseline) {
    const hive = toPsDrive(b.registryPath);
    if (!hive) continue;
    regChecks.push({
      id: b.policyId,
      name: b.policyName,
      risk: b.risk,
      source: 'Registry',
      hive,
      value: b.valueName,
      type: b.valueType,
      expected: b.expected,
      op: 'eq',
    });
  }

  const seceditChecks = extractSeceditChecks(policies);
  return [...regChecks, ...seceditChecks];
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
  const regCount = checks.filter((c) => c.source === 'Registry').length;
  const secCount = checks.filter((c) => c.source === 'Secedit').length;

  const rows = checks
    .map(
      (c) =>
        `  @(${q(c.id)}, ${q(c.name)}, ${q(c.risk)}, ${q(c.source)}, ${q(c.hive)}, ${q(c.value)}, ${q(c.type)}, ${q(c.expected)}, ${q(c.op)})`,
    )
    .join(',\n');

  return `<#PSScriptInfo

.VERSION ${AUDIT_TOOL_VERSION}

.GUID ${AUDIT_SCRIPT_GUID}

.AUTHOR Ossama Hashim

.COMPANYNAME SamoTech

.COPYRIGHT (c) 2026 Ossama Hashim. Released under the MIT License.

.TAGS Windows Security GPO GroupPolicy Audit Hardening Baseline ReadOnly PolicyForge

.LICENSEURI https://github.com/SamoTech/PolicyForge/blob/main/LICENSE

.PROJECTURI https://ossama-hashim.cv/tools/policyforge/tool/

.RELEASENOTES
v${AUDIT_TOOL_VERSION}: Expanded read-only coverage to ${policyCount} PolicyForge policies (${regCount} registry checks + ${secCount} read-only secedit Account Policy checks) out of ${policies.length} documented policies. Strictly read-only: makes zero changes to Windows.

#>

<#
.SYNOPSIS
  PolicyForge Audit v${AUDIT_TOOL_VERSION} - READ-ONLY Windows security baseline check.
.DESCRIPTION
  Compares this PC against ${policyCount} PolicyForge policies (${regCount} registry checks and ${secCount}
  read-only secedit Account Policy checks) out of ${policies.length} documented policies. Makes NO changes
  to your system. Produces a console summary, a CSV and an HTML report. Run as a normal user for
  registry checks; run as Administrator for full HKLM and secedit Account Policy visibility.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\\PolicyForge-Audit.ps1
.EXAMPLE
  Install-Script -Name PolicyForge-Audit -Scope CurrentUser; PolicyForge-Audit.ps1
.NOTES
  Version ${AUDIT_TOOL_VERSION} - https://ossama-hashim.cv/tools/policyforge/tool/ - https://github.com/SamoTech/PolicyForge
#>
[CmdletBinding()]
param(
  [string]$OutDir = [Environment]::GetFolderPath('Desktop'),
  [switch]$NoOpen
)

$ErrorActionPreference = 'Stop'
if (-not $OutDir -or -not (Test-Path $OutDir)) { $OutDir = $env:TEMP }

$isAdmin = $false
try {
  $idObj = [Security.Principal.WindowsIdentity]::GetCurrent()
  $isAdmin = ([Security.Principal.WindowsPrincipal]$idObj).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
} catch { $isAdmin = $false }

$seceditMap = @{}
if ($isAdmin) {
  $tmpInf = Join-Path $env:TEMP ("pf-secedit-" + [guid]::NewGuid().ToString('N') + ".inf")
  try {
    & secedit.exe /export /cfg $tmpInf /areas SECURITYPOLICY /quiet | Out-Null
    if (Test-Path $tmpInf) {
      $inSysAccess = $false
      foreach ($line in (Get-Content -Path $tmpInf -ErrorAction SilentlyContinue)) {
        if ($line -match '^\\s*\\[(.+)\\]\\s*$') {
          $inSysAccess = ($Matches[1] -eq 'System Access')
          continue
        }
        if ($inSysAccess -and $line -match '^\\s*([A-Za-z0-9_]+)\\s*=\\s*(.+?)\\s*$') {
          $seceditMap[$Matches[1].ToLowerInvariant()] = $Matches[2].Trim()
        }
      }
    }
  } catch {
    $seceditMap = @{}
  } finally {
    if (Test-Path $tmpInf) { Remove-Item -Path $tmpInf -Force -ErrorAction SilentlyContinue }
  }
}

$checks = @(
${rows}
)

$results = foreach ($c in $checks) {
  $id, $name, $risk, $src, $path, $val, $type, $expected, $op = $c
  $actual = $null
  $status = 'NotConfigured'

  if ($src -eq 'Secedit') {
    if (-not $isAdmin) {
      $status = 'RequiresAdmin'
    } else {
      $k = $val.ToLowerInvariant()
      if ($seceditMap.ContainsKey($k)) {
        $actual = $seceditMap[$k]
        $actNum = 0; $expNum = 0
        $isNum = [int]::TryParse("$actual", [ref]$actNum) -and [int]::TryParse("$expected", [ref]$expNum)
        if ($op -eq 'ge' -and $isNum) {
          $status = if ($actNum -ge $expNum) { 'Compliant' } else { 'NonCompliant' }
        } elseif ($op -eq 'le_pos' -and $isNum) {
          $status = if ($actNum -gt 0 -and $actNum -le $expNum) { 'Compliant' } else { 'NonCompliant' }
        } elseif ("$actual" -eq "$expected") {
          $status = 'Compliant'
        } else {
          $status = 'NonCompliant'
        }
      }
    }
  } else {
    try { $actual = (Get-ItemProperty -Path $path -Name $val -ErrorAction Stop).$val } catch { $actual = $null }
    if ($null -eq $actual) { $status = 'NotConfigured' }
    elseif ("$actual" -eq "$expected") { $status = 'Compliant' }
    else { $status = 'NonCompliant' }
  }

  $expLabel = if ($op -eq 'ge') { ">=$expected" } elseif ($op -eq 'le_pos') { "1..$expected" } else { "$expected" }
  [pscustomobject]@{
    PolicyId = $id; Policy = $name; Risk = $risk; Status = $status
    Key = $path; Value = $val; Expected = $expLabel; Actual = $(if ($null -eq $actual) { '' } else { "$actual" })
  }
}

$total = @($results).Count
$ok = @($results | Where-Object Status -eq 'Compliant').Count
$bad = @($results | Where-Object Status -eq 'NonCompliant').Count
$nc = @($results | Where-Object Status -eq 'NotConfigured').Count
$reqAdmin = @($results | Where-Object Status -eq 'RequiresAdmin').Count
$evaluated = $total - $reqAdmin
$score = if ($evaluated -gt 0) { [math]::Round(100 * $ok / $evaluated) } else { 0 }

Write-Host ''
Write-Host "PolicyForge Audit v${AUDIT_TOOL_VERSION} - $env:COMPUTERNAME ($((Get-CimInstance Win32_OperatingSystem).Caption))" -ForegroundColor Cyan
Write-Host ("Checks: {0}  Compliant: {1}  Non-compliant: {2}  Not configured: {3}  Score: {4}%" -f $total, $ok, $bad, $nc, $score)
if ($reqAdmin -gt 0) {
  Write-Host ("Note: {0} secedit Account Policy checks skipped (run PowerShell as Administrator to evaluate them)." -f $reqAdmin) -ForegroundColor DarkYellow
}
Write-Host ''
Write-Host 'Top gaps (Critical/High, not compliant):' -ForegroundColor Yellow
$results | Where-Object { $_.Status -in 'NonCompliant', 'NotConfigured' -and $_.Risk -in 'Critical', 'High' } |
  Sort-Object @{e={ if ($_.Risk -eq 'Critical') { 0 } else { 1 } }}, PolicyId |
  Select-Object -First 15 PolicyId, Risk, Status, Policy | Format-Table -AutoSize

$stamp = Get-Date -Format 'yyyyMMdd-HHmm'
$csv = Join-Path $OutDir "PolicyForge-Audit-$stamp.csv"
$html = Join-Path $OutDir "PolicyForge-Audit-$stamp.html"
$results | Export-Csv -Path $csv -NoTypeInformation -Encoding UTF8

$style = '<style>body{font-family:Segoe UI,sans-serif;margin:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:4px 8px;font-size:13px}th{background:#0078d4;color:#fff}</style>'
$pre = "<h1>PolicyForge Audit v${AUDIT_TOOL_VERSION}</h1><p>$env:COMPUTERNAME - $(Get-Date) - Score <b>$score%</b> ($ok compliant / $bad non-compliant / $nc not configured of $evaluated evaluated)</p><p>Strictly read-only report. Upload the CSV to https://ossama-hashim.cv/tools/policyforge/compare/ for a 1-page PDF executive summary.</p>"
$results | Sort-Object Status, Risk | ConvertTo-Html -Head $style -PreContent $pre | Out-File $html -Encoding UTF8

Write-Host "CSV : $csv"
Write-Host "HTML: $html"
if (-not $NoOpen) { try { Start-Process $html } catch {} }
`;
}
