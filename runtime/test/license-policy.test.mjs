import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  classificationForSpdx, detectLicenseText, restrictionsForClassification,
  investigateProjectLicense, enforceLicensePolicy, LICENSE_CLASSIFICATIONS,
} from '../core/license-policy.mjs';

test('SPDX classes and license restrictions are deterministic and conservative', () => {
  assert.equal(classificationForSpdx('MIT'), 'APPROVED');
  assert.equal(classificationForSpdx('BSD-3-Clause'), 'APPROVED');
  assert.equal(classificationForSpdx('Apache-2.0'), 'APPROVED');
  assert.equal(classificationForSpdx('GPL-2.0'), 'APPROVED_WITH_RESTRICTIONS');
  assert.equal(classificationForSpdx('GPL-3.0-only'), 'APPROVED_WITH_RESTRICTIONS');
  assert.equal(classificationForSpdx('LGPL-2.1'), 'APPROVED_WITH_RESTRICTIONS');
  assert.equal(classificationForSpdx('MPL-2.0'), 'APPROVED_WITH_RESTRICTIONS');
  assert.equal(classificationForSpdx('UNVERIFIED'), 'REVIEW_REQUIRED');
  assert.equal(classificationForSpdx('NOASSERTION'), 'REVIEW_REQUIRED');
  assert.equal(classificationForSpdx('custom-unknown'), 'REVIEW_REQUIRED');
  for (const classification of LICENSE_CLASSIFICATIONS) {
    assert.ok(restrictionsForClassification(classification).obligations.length > 0);
  }
  const gpl = enforceLicensePolicy('APPROVED_WITH_RESTRICTIONS');
  assert.equal(gpl.install_allowed, true);
  assert.equal(gpl.redistribution_allowed, true);
  assert.ok(gpl.restrictions.obligations.some((line) => /source|license/i.test(line)));
  const review = enforceLicensePolicy('REVIEW_REQUIRED');
  assert.equal(review.install_allowed, true);
  assert.equal(review.redistribution_allowed, false);
  const blocked = enforceLicensePolicy('NOT_APPROVED');
  assert.equal(blocked.install_allowed, false);
});

test('license text detection recognizes common permissive and copyleft texts', () => {
  assert.equal(detectLicenseText('MIT License\nPermission is hereby granted, free of charge, to any person obtaining a copy'), 'MIT');
  assert.equal(detectLicenseText('Redistribution and use in source and binary forms, with or without modification... Neither the name of the copyright holder may be used to endorse or promote products'), 'BSD-3-Clause');
  assert.equal(detectLicenseText('GNU GENERAL PUBLIC LICENSE\nVersion 2, June 1991'), 'GPL-2.0');
  assert.equal(detectLicenseText('GNU GENERAL PUBLIC LICENSE\nVersion 3, 29 June 2007'), 'GPL-3.0');
  assert.equal(detectLicenseText('Apache License\nVersion 2.0, January 2004'), 'Apache-2.0');
  assert.equal(detectLicenseText('Mozilla Public License Version 2.0'), 'MPL-2.0');
  assert.equal(detectLicenseText('unknown custom terms'), null);
});

test('UNVERIFIED investigation reads actual license files and never pretends legal advice', async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'aigameria-license-test-'));
  try {
    await fs.writeFile(path.join(temp, 'LICENSE'), 'MIT License\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software\n', 'utf8');
    const found = await investigateProjectLicense({ spdx: 'UNVERIFIED', localDirectory: temp, licenseFiles: ['LICENSE'] });
    assert.equal(found.upstream_spdx, 'UNVERIFIED');
    assert.equal(found.detected_spdx, 'MIT');
    assert.equal(found.classification, 'APPROVED');
    assert.equal(found.requires_human_review, true);
    assert.equal(found.legal_advice, false);
    assert.equal(found.license_files_checked.length, 1);
    assert.equal(found.license_files_checked[0].detected_spdx, 'MIT');

    const missing = await investigateProjectLicense({ spdx: 'UNVERIFIED', localDirectory: temp, licenseFiles: [] });
    assert.equal(missing.classification, 'REVIEW_REQUIRED');
    assert.equal(missing.classification_source, 'no_license_file_found');

    const unknown = await fs.mkdtemp(path.join(os.tmpdir(), 'aigameria-license-unknown-'));
    try {
      await fs.writeFile(path.join(unknown, 'COPYING'), 'This is custom shared source terms for testing.\n', 'utf8');
      const result = await investigateProjectLicense({ spdx: 'UNVERIFIED', localDirectory: unknown, licenseFiles: ['COPYING'] });
      assert.equal(result.classification, 'REVIEW_REQUIRED');
      assert.equal(result.classification_source, 'license_text_not_recognized');
    } finally {
      await fs.rm(unknown, { recursive: true, force: true });
    }
  } finally {
    await fs.rm(temp, { recursive: true, force: true });
  }
});
