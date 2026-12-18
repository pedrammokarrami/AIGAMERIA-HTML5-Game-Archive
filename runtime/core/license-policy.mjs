import fs from 'node:fs/promises';
import path from 'node:path';

export const LICENSE_CLASSIFICATIONS = Object.freeze([
  'APPROVED',
  'APPROVED_WITH_RESTRICTIONS',
  'REVIEW_REQUIRED',
  'NOT_APPROVED',
]);

export const CLASSIFICATION_RESTRICTIONS = Object.freeze({
  APPROVED: {
    install_policy: 'ALLOWED',
    redistribution_policy: 'ALLOWED_WITH_NOTICE',
    redistribute_prebuilt: true,
    obligations: ['Preserve upstream copyright and license notices in any redistribution.'],
  },
  APPROVED_WITH_RESTRICTIONS: {
    install_policy: 'ALLOWED',
    redistribution_policy: 'ALLOWED_WITH_COPYLEFT_OR_NOTICE_OBLIGATIONS',
    redistribute_prebuilt: true,
    obligations: [
      'Preserve upstream copyright and license notices.',
      'Satisfy the upstream copyleft or file-level notice/source-availability obligations before redistributing binaries.',
      'Do not imply endorsement by the upstream authors.',
    ],
  },
  REVIEW_REQUIRED: {
    install_policy: 'SOURCE_BUILD_LOCAL_USE_ONLY',
    redistribution_policy: 'DO_NOT_REDISTRIBUTE_PREBUILT_UNTIL_REVIEWED',
    redistribute_prebuilt: false,
    obligations: [
      'License metadata is unverified or ambiguous; keep the upstream license files intact.',
      'Treat local source builds as private development use until the license is reviewed.',
      'Do not mark a packaged runtime as freely redistributable.',
    ],
  },
  NOT_APPROVED: {
    install_policy: 'BLOCKED',
    redistribution_policy: 'BLOCKED',
    redistribute_prebuilt: false,
    obligations: ['Do not install or redistribute until a license decision is approved.'],
  },
});

const APPROVED_SPDX = new Map([
  ['MIT', 'Preserve copyright and permission notice.'],
  ['BSD-2-Clause', 'Preserve copyright, redistribution conditions and disclaimer.'],
  ['BSD-3-Clause', 'Preserve copyright, redistribution conditions and no-endorsement clause.'],
  ['Apache-2.0', 'Preserve notices, license text and NOTICE/change information where required.'],
  ['ISC', 'Preserve copyright and permission notice.'],
  ['Zlib', 'Preserve notice and do not misrepresent original authorship.'],
  ['CC0-1.0', 'No attribution required; preserve provenance metadata.'],
  ['Unlicense', 'Preserve provenance metadata; no warranty.'],
  ['BSL-1.0', 'Preserve copyright and license conditions.'],
]);

const RESTRICTED_SPDX = new Map([
  ['GPL-2.0', 'GPL-2.0 copyleft obligations apply; provide source/license notices for binary redistribution.'],
  ['GPL-2.0-only', 'GPL-2.0-only copyleft obligations apply; provide corresponding source and license notices.'],
  ['GPL-2.0-or-later', 'GPL-2.0-or-later obligations apply; include source offer and license notices.'],
  ['GPL-3.0', 'GPL-3.0 copyleft obligations apply; include corresponding source and license notices.'],
  ['GPL-3.0-only', 'GPL-3.0-only copyleft obligations apply; include corresponding source and license notices.'],
  ['GPL-3.0-or-later', 'GPL-3.0-or-later obligations apply; include source offer and license notices.'],
  ['AGPL-3.0', 'AGPL-3.0 network-use source-availability obligations may apply.'],
  ['AGPL-3.0-only', 'AGPL-3.0-only network-use source-availability obligations may apply.'],
  ['LGPL-2.1', 'LGPL-2.1 obligations apply; preserve relinking/source conditions for library deployment.'],
  ['LGPL-2.1-only', 'LGPL-2.1-only obligations apply; preserve relinking/source conditions.'],
  ['LGPL-2.1-or-later', 'LGPL-2.1-or-later obligations apply; preserve relinking/source conditions.'],
  ['LGPL-3.0', 'LGPL-3.0 obligations apply; preserve relinking/source conditions.'],
  ['LGPL-3.0-only', 'LGPL-3.0-only obligations apply; preserve relinking/source conditions.'],
  ['LGPL-3.0-or-later', 'LGPL-3.0-or-later obligations apply; preserve relinking/source conditions.'],
  ['MPL-2.0', 'MPL-2.0 source-file obligations and notice requirements apply.'],
  ['EPL-2.0', 'EPL-2.0 source-offer and notice obligations apply.'],
  ['CDDL-1.0', 'CDDL-1.0 file-level copyleft and notice obligations apply.'],
]);

export function classificationForSpdx(spdx) {
  if (!spdx || spdx === 'UNVERIFIED' || spdx === 'NOASSERTION') return 'REVIEW_REQUIRED';
  if (APPROVED_SPDX.has(spdx)) return 'APPROVED';
  if (RESTRICTED_SPDX.has(spdx)) return 'APPROVED_WITH_RESTRICTIONS';
  return 'REVIEW_REQUIRED';
}

export function detectLicenseText(text) {
  const value = String(text || '');
  if (!value.trim()) return null;
  if (/GNU AFFERO GENERAL PUBLIC LICENSE[\s\S]{0,500}Version 3/i.test(value) || /AGPL-3\.0/i.test(value)) return 'AGPL-3.0';
  if (/GNU LESSER GENERAL PUBLIC LICENSE[\s\S]{0,500}Version 3/i.test(value) || /LGPL-3\.0/i.test(value)) return 'LGPL-3.0';
  if (/GNU LESSER GENERAL PUBLIC LICENSE[\s\S]{0,500}Version 2\.1/i.test(value) || /LGPL-2\.1/i.test(value)) return 'LGPL-2.1';
  if (/GNU GENERAL PUBLIC LICENSE[\s\S]{0,500}Version 3/i.test(value) || /GPL-3\.0/i.test(value)) return 'GPL-3.0';
  if (/GNU GENERAL PUBLIC LICENSE[\s\S]{0,500}Version 2/i.test(value) || /GPL-2\.0/i.test(value)) return 'GPL-2.0';
  if (/Mozilla Public License[\s\S]{0,200}2\.0/i.test(value) || /MPL-2\.0/i.test(value)) return 'MPL-2.0';
  if (/Apache License[\s\S]{0,200}Version 2\.0/i.test(value) || /Apache-2\.0/i.test(value)) return 'Apache-2.0';
  if (/Permission is hereby granted, free of charge, to any person obtaining a copy/i.test(value)) return 'MIT';
  if (/Redistribution and use in source and binary forms/i.test(value)) {
    return /Neither the name|may not be used to endorse or promote/i.test(value) ? 'BSD-3-Clause' : 'BSD-2-Clause';
  }
  if (/This software is provided 'as-is'/i.test(value) && /altered source versions must be plainly marked/i.test(value)) return 'Zlib';
  if (/CC0 1\.0 Universal/i.test(value)) return 'CC0-1.0';
  if (/This is free and unencumbered software released into the public domain/i.test(value)) return 'Unlicense';
  return null;
}

export function restrictionsForClassification(classification, spdx = null) {
  const base = CLASSIFICATION_RESTRICTIONS[classification];
  if (!base) throw new Error(`Unknown license classification: ${classification}`);
  const reason = classification === 'APPROVED'
    ? (APPROVED_SPDX.get(spdx) || 'Permissive or public-domain license evidence; preserve notices.')
    : classification === 'APPROVED_WITH_RESTRICTIONS'
      ? (RESTRICTED_SPDX.get(spdx) || 'Copyleft or file-level obligations apply; review the upstream license text before binary redistribution.')
      : classification === 'REVIEW_REQUIRED'
        ? 'License metadata/file text requires human or legal review before redistribution.'
        : 'License is not approved for runtime installation.';
  return { ...base, class: classification, reason };
}

export async function investigateProjectLicense({ spdx, localDirectory, licenseFiles = [] }) {
  const normalizedSpdx = spdx && spdx !== 'NOASSERTION' ? spdx : null;
  if (normalizedSpdx && normalizedSpdx !== 'UNVERIFIED') {
    const classification = classificationForSpdx(normalizedSpdx);
    const restrictions = restrictionsForClassification(classification, normalizedSpdx);
    return {
      upstream_spdx: normalizedSpdx,
      classification,
      classification_source: 'upstream_spdx_metadata',
      license_files: licenseFiles,
      license_files_checked: [],
      detected_license_texts: [],
      restrictions,
      requires_human_review: classification === 'REVIEW_REQUIRED',
      legal_advice: false,
      note: 'Classification is a policy-derived engineering audit; it is not legal advice.',
    };
  }

  const checked = [];
  const detected = new Set();
  const maxBytesPerFile = 80 * 1024;
  for (const relativeFile of licenseFiles.slice(0, 24)) {
    if (typeof relativeFile !== 'string' || relativeFile.includes('..') || path.isAbsolute(relativeFile)) continue;
    const full = path.join(localDirectory, relativeFile);
    try {
      const handle = await fs.open(full, 'r');
      try {
        const stat = await handle.stat();
        const length = Math.min(stat.size, maxBytesPerFile);
        const buffer = Buffer.alloc(length);
        const { bytesRead } = await handle.read(buffer, 0, length, 0);
        const text = buffer.subarray(0, bytesRead).toString('utf8');
        const spdxGuess = detectLicenseText(text);
        checked.push({
          path: relativeFile,
          bytes_checked: bytesRead,
          truncated: stat.size > maxBytesPerFile,
          detected_spdx: spdxGuess || 'UNKNOWN_LICENSE_TEXT',
        });
        if (spdxGuess) detected.add(spdxGuess);
      } finally {
        await handle.close();
      }
    } catch (error) {
      checked.push({ path: relativeFile, bytes_checked: 0, error: error.code || error.message, detected_spdx: 'UNREADABLE' });
    }
  }

  if (detected.size === 1) {
    const [detectedSpdx] = [...detected];
    const classification = classificationForSpdx(detectedSpdx);
    return {
      upstream_spdx: 'UNVERIFIED',
      classification,
      classification_source: 'license_file_text_inspection',
      detected_spdx: detectedSpdx,
      license_files: licenseFiles,
      license_files_checked: checked,
      detected_license_texts: [...detected],
      restrictions: restrictionsForClassification(classification, detectedSpdx),
      requires_human_review: true,
      legal_advice: false,
      note: 'Upstream SPDX metadata is UNVERIFIED. A license file was inspected and classified by text heuristics; a human/legal review is still required.',
    };
  }

  const classification = detected.size > 1 ? 'REVIEW_REQUIRED' : (checked.length > 0 ? 'REVIEW_REQUIRED' : 'REVIEW_REQUIRED');
  return {
    upstream_spdx: 'UNVERIFIED',
    classification,
    classification_source: detected.size > 1 ? 'conflicting_license_text_heuristics' : (checked.length > 0 ? 'license_text_not_recognized' : 'no_license_file_found'),
    detected_spdx: detected.size === 1 ? [...detected][0] : null,
    license_files: licenseFiles,
    license_files_checked: checked,
    detected_license_texts: [...detected],
    restrictions: restrictionsForClassification(classification, null),
    requires_human_review: true,
    legal_advice: false,
    note: 'Upstream SPDX metadata is UNVERIFIED and the license-file investigation is inconclusive. Review before redistributing prebuilt binaries.',
  };
}

export function enforceLicensePolicy(classification) {
  const restrictions = restrictionsForClassification(classification);
  return {
    classification,
    install_allowed: restrictions.install_policy !== 'BLOCKED',
    redistribution_allowed: restrictions.redistribute_prebuilt === true,
    restrictions,
  };
}
