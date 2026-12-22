# Gates: Press media and admin media browser

OWNS: GATES.media-admin.md, scripts/verify-media-admin.mjs, src/cms/**, src/routes/**, src/payload-overrides.css, src/payload-types.ts

Scope: allow ordered multi-image Press media, provide table/grid Media admin views with lazy thumbnails, and normalize section overflow-menu placement.

- [x] M0: this task ledger states outcomes that can fail honestly
  CHECK: node "C:\Users\USER\.codex\skills\unlazy\scripts\gate-lint.mjs" GATES.media-admin.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=14b678a235303bcc5460ff16e0313f851887d019e5e96c1ecd3e965e832b5988; exit=0; EXPECT=matched; output-sha256=48630b7361dd44ee870917b12c3d19b9d7bdea738aaca16bb04d4cab83b772d2; output-bytes=8; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Websites\MB-Desigins; path=648c0dff1deb/34 entries

- [x] M1: Press records expose an ordered multi-image upload field instead of a single cover-only relationship
  CHECK: node scripts/verify-media-admin.mjs press-gallery
  EXPECT: press gallery verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=c8ce5eb4fe6f908ef00eef54c8ac42d9eb2640e1f1d08134d8dea8e7835dd717; exit=0; EXPECT=matched; output-sha256=48dcddd5b103c6026cb7708126e600d4d14a317f1f8321625f225425aa1dcacd; output-bytes=34; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Websites\MB-Desigins; path=648c0dff1deb/34 entries

- [x] M2: the public Press experience renders the ordered gallery and preserves its hover/scroll interaction
  CHECK: node scripts/verify-media-admin.mjs press-rendering
  EXPECT: press rendering verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=78926b88ebe37d2e098bc4ffb3054920dbec107b3c94fbca1751d27122dcf833; exit=0; EXPECT=matched; output-sha256=4d945a71806e72cb171b991579b92a1c39aa73642f354035a6d87ce8457e0784; output-bytes=36; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Websites\MB-Desigins; path=648c0dff1deb/34 entries

- [x] M3: Media admin offers both the existing table and a new image-grid view
  CHECK: node scripts/verify-media-admin.mjs media-views
  EXPECT: media views verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=0e4438e91ca79741e335c2d782f9a6f1f7c9ea4187d205004951836ca503412e; exit=0; EXPECT=matched; output-sha256=275bbb400374673632f52c1e5b9b4e402e6f9785d92bbb9fcb98fdd8a6ae37b8; output-bytes=32; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Websites\MB-Desigins; path=648c0dff1deb/34 entries

- [x] M4: Media grid thumbnails use native lazy loading and bounded responsive image sizing
  CHECK: node scripts/verify-media-admin.mjs lazy-images
  EXPECT: lazy image verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=7ef87a19b9b7107ce3cd88eb6b1de7b683630ae6acfc4a212887d051164078a2; exit=0; EXPECT=matched; output-sha256=d6a342f0fb5d9c7dedc33eaf15d5e726c9661ccd36f2db6665883273fbc9754b; output-bytes=31; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Websites\MB-Desigins; path=648c0dff1deb/34 entries

- [x] M5: array and blocks header overflow buttons use centered 32px targets with 16px glyphs
  CHECK: node scripts/verify-media-admin.mjs overflow-menu
  EXPECT: overflow menu verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=32e9ab2ba5916f54b26b84b4b9cef5777abbec8820c26cb664b3aa03d34dab11; exit=0; EXPECT=matched; output-sha256=de27205568364968dc05668e2126633ef02c0bf754798492ee876f9188d3e4f6; output-bytes=34; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Websites\MB-Desigins; path=648c0dff1deb/34 entries

- [x] M6: CMS integration verification and production build complete successfully
  CHECK: npm run verify:cms
  EXPECT: cms integration verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=31ea58c6b4a3d1cab2ff5d3e7c88148dbf68265d91cbe55b927ee3e3f9c5ecf8; exit=0; EXPECT=matched; output-sha256=e05aaa83c32ebf01be7de91aa08796003df18a8e01289986c3260f76d21692ef; output-bytes=42776; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Websites\MB-Desigins; path=648c0dff1deb/34 entries
