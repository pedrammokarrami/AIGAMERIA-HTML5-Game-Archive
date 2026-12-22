// Pure rules for the automated URL re-probe of UNAVAILABLE and BROKEN web
// ports. An HTTP response never makes a port PLAYABLE: it only records that
// the URL answered (or did not) on this date, and only clears a BROKEN status
// to UNVERIFIED when the URL answers again. A runtime Playwright probe is
// still required before any PLAYABLE claim.

export const REPROBE_REPORT = 'validation/url-reprobe.json';

export function probeUrlFor(port) {
  const launch = port && typeof port.launch_url === 'string' ? port.launch_url.trim() : '';
  if (launch) return { url: launch, kind: 'launch_url' };
  const source = port && typeof port.source_url === 'string' ? port.source_url.trim() : '';
  if (source) return { url: source, kind: 'source_url' };
  return { url: null, kind: 'none' };
}

export function isTargetPort(port) {
  if (!port) return false;
  if (port.verification_status === 'UNAVAILABLE') return true;
  if (port.verification_status === 'BROKEN') return true;
  return false;
}

export function probeNote(probe, date) {
  const status = probe && Number.isInteger(probe.http_status) ? `HTTP ${probe.http_status}` : 'network error';
  const final = probe && probe.final_url && probe.final_url !== probe.probe_url
    ? ` (final URL ${probe.final_url})`
    : '';
  const error = probe && probe.error ? `: ${String(probe.error).slice(0, 240)}` : '';
  return `Automated URL re-probe on ${date}: ${status}${final}${error}; runtime Playwright verification not yet re-run.`;
}

// Returns the port fields to update; every other field (licence, aliases,
// source repository, notes, technology...) is preserved as it was.
export function nextPortAfterProbe(port, probe, date) {
  const before = port.verification_status;
  const next = { ...port };
  const priorIssues = Array.isArray(port.known_issues) ? port.known_issues.slice() : [];
  const kept = priorIssues.filter((issue) => !String(issue).startsWith('Automated URL re-probe on '));
  const note = probeNote(probe, date);

  next.last_verified = date;
  if (before === 'UNAVAILABLE') {
    // No live launch URL is invented: a reachable source page stays
    // UNAVAILABLE until a real runtime probe and a launch URL exist.
    next.verification_status = 'UNAVAILABLE';
    next.test_report = port.test_report || REPROBE_REPORT;
  } else if (before === 'BROKEN') {
    if (probe && probe.ok) {
      // The URL answers again; the old runtime failure is not erased, so the
      // honest status is UNVERIFIED, never PLAYABLE.
      next.verification_status = 'UNVERIFIED';
      next.test_report = port.test_report || REPROBE_REPORT;
    } else {
      next.verification_status = 'BROKEN';
    }
  }
  next.known_issues = [...kept, note];
  return {
    port: next,
    outcome: {
      status_before: before,
      status_after: next.verification_status,
      http_status: probe && Number.isInteger(probe.http_status) ? probe.http_status : null,
      ok: Boolean(probe && probe.ok),
      runtime_verification: 'not_run_http_only',
      changed: JSON.stringify(next) !== JSON.stringify(port)
    }
  };
}
