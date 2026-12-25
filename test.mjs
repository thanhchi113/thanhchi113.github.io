import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const indexUrl = new URL('./index.html', import.meta.url);
const taiLieuUrl = new URL('./tai-lieu.html', import.meta.url);
const adminUrl = new URL('./admin.html', import.meta.url);

const html = fs.readFileSync(indexUrl, 'utf8');

// Generate synchronized tai-lieu.html from index.html
const taiLieuGenerated = html
  .replace(
    /<title>[\s\S]*?<\/title>/,
    '<title>Tài Liệu — Lớp Toán Anh Chí (Thầy Huỳnh Thanh Chí)</title>'
  )
  .replace('<body>', '<body class="doc-library-page">')
  .replace(/href="#(gioi-thieu|lop-hoc|thanh-tich|tai-lieu|tra-cuu-diem|lien-he)"/g, 'href="./index.html#$1"')
  .replace('<div class="doc-lib-shell reveal" id="kho-tai-lieu" hidden>', '<div class="doc-lib-shell reveal" id="kho-tai-lieu">')
  .replace('<script>', '<script>\nwindow.IS_DOC_LIBRARY_PAGE = true;');
fs.writeFileSync(taiLieuUrl, taiLieuGenerated, 'utf8');

// Generate synchronized standalone admin.html Studio page from index.html
const adminGenerated = html
  .replace(
    /<title>[\s\S]*?<\/title>/,
    '<title>Trang Quản Trị Nội Dung & Định Dạng (Admin Studio) — Lớp Toán Anh Chí</title>'
  )
  .replace('<body>', '<body class="admin-studio-page">')
  .replace(/href="#(gioi-thieu|lop-hoc|thanh-tich|tai-lieu|tra-cuu-diem|lien-he)"/g, 'href="./index.html#$1"')
  .replace('<div class="modal-backdrop" id="editor-modal" hidden>', '<div class="modal-backdrop" id="editor-modal">')
  .replace('<script>', '<script>\nwindow.IS_ADMIN_STUDIO_PAGE = true;');
fs.writeFileSync(adminUrl, adminGenerated, 'utf8');

const taiLieuHtml = fs.readFileSync(taiLieuUrl, 'utf8');
const adminHtml = fs.readFileSync(adminUrl, 'utf8');

// 1. Check required sections and absence of e-commerce/buying features
assert.ok(html.includes('id="gioi-thieu"'), 'Missing #gioi-thieu section');
assert.ok(html.includes('id="lop-hoc"'), 'Missing #lop-hoc section');
assert.ok(html.includes('id="thanh-tich"'), 'Missing #thanh-tich section');
assert.ok(html.includes('id="tra-cuu-diem"'), 'Missing #tra-cuu-diem section');
assert.ok(html.includes('id="lien-he"'), 'Missing #lien-he section');
assert.ok(!html.includes('Mua bản quyền') && !html.includes('250.000đ'), 'Should not contain buying/pricing elements');

// 2. Verify only generic draft students are shown and all real student names are hidden
const match = html.match(/const BASE_STUDENTS = (\[[\s\S]*?\]);/);
assert.ok(match, 'BASE_STUDENTS not found');
const students = eval(match[1]);
assert.equal(students.length, 16, 'Expected 16 draft students');
assert.ok(students.every(s => /^Học sinh Nháp \d{2}$/.test(s.name)), 'All default students must be generic Học sinh Nháp XX');
assert.ok(
  !html.includes('Châu Hiểu Nhiên') &&
  !html.includes('Hoàng Như') &&
  !html.includes('Hoàng Quốc Việt') &&
  !html.includes('Phạm Quốc Khánh') &&
  !html.includes('Nguyễn Minh Anh'),
  'All previous/real student names must be completely hidden'
);

// 3. Verify score table single-line display (white-space: nowrap on td)
assert.match(html, /table\.score-table td\s*\{[^}]*white-space:\s*nowrap/s, 'score-table td must have white-space: nowrap');

// 4. Verify Taskbar Cleanup: only 1 "Tra cứu điểm" button in main .nav bar, and "Tài liệu PDF" renamed to "Tài liệu"
const navMatch = html.match(/<nav class="wrap nav"[\s\S]*?<\/nav>/);
assert.ok(navMatch, 'Missing nav.wrap.nav');
const navContent = navMatch[0];
const traCuuCountInNav = (navContent.match(/Tra cứu điểm/g) || []).length;
assert.equal(traCuuCountInNav, 1, 'Main taskbar (.nav) must have exactly ONE "Tra cứu điểm" button');
assert.ok(!html.includes('Tài liệu PDF'), 'Must rename "Tài liệu PDF" to "Tài liệu" everywhere');
assert.ok(navContent.includes('<a href="./tai-lieu.html">Tài liệu</a>'), 'Main taskbar must link to ./tai-lieu.html with label "Tài liệu"');

// 5. Verify Removal of "ẩn 12 HS" / "đang được ẩn bảo mật" phrases from user page
assert.ok(
  !html.includes('ẩn 12 HS') &&
  !html.includes('đang được ẩn bảo mật') &&
  !html.includes('khóa bảo mật bởi Admin') &&
  !html.includes('HS được phép'),
  'User page must not contain any "ẩn 12 HS" or "đang được ẩn bảo mật" messages'
);
assert.ok(
  html.includes('class="privacy-banner admin-only" id="public-privacy-banner" hidden'),
  '#public-privacy-banner must be admin-only and hidden from public users'
);

// 6. Verify Hero Notebook Sheet: Penrose Triangle & Ch1 Math Brand Animation, Unified Font, Clean Multi-Line Theory, Cubic Graph, Solid of Revolution & Zero Crawling Dots
assert.ok(!html.includes('class="sheet-switcher"') && !html.includes('data-sheet-mode='), 'Must remove .sheet-switcher buttons below hero notebook sheet');
assert.ok(!html.includes('id="hero-sheet-tag"'), 'Must remove #hero-sheet-tag title pill');
assert.ok(
  html.includes('const SHEET_ORDER = ["brand_logo", "cube", "circle_parabola", "conics", "probability"]') &&
  html.includes('setInterval(advanceHeroSheet, 5500)') &&
  html.includes('renderHeroSheet("brand_logo")') &&
  html.includes('.sheet text, .sheet .m-tex text, .sheet text.m-tex, .sheet tspan { font-family: var(--hand); font-style: normal; }') &&
  html.includes('class="penrose-beam-1"') &&
  html.includes('class="penrose-beam-2"') &&
  html.includes('class="penrose-beam-3"') &&
  html.includes('class="ch1-sigma-pulse"') &&
  html.includes('class="ch1-swoosh-wipe"') &&
  !html.includes('Thương hiệu Ch1 Math') &&
  html.includes('Lớp Toán Anh Chí</text>') &&
  html.includes('Thầy Huỳnh Thanh Chí · Toán 6 – 12</text>') &&
  html.includes('function svgTexFrac(') &&
  html.includes('function svgTexBar(') &&
  html.includes('function svgTexIntegral(') &&
  html.includes('M352 94V20M352 94H482M352 94L298 138') &&
  html.includes('M98 376 L98 330 C118 294, 144 304, 162 376 Z') &&
  html.includes('M162 376 C178 416, 202 412, 218 392 L218 376 Z') &&
  html.includes('M82 352 Q90 341, 98 330 C118 294, 144 304, 162 376 C178 416, 202 412, 218 392 Q225 384, 232 372') &&
  html.includes('${svgTexSup("R", "2")}') &&
  html.includes('Elip (E):') &&
  html.includes('Hypebol (H):') &&
  html.includes('3. Parabol (P):') &&
  html.includes('Gieo 2 xúc xắc:') &&
  html.includes('class="dice-bounce-1"') &&
  !html.includes('class="pop venn-inter-pulse"') &&
  !html.includes('<animateMotion') &&
  html.includes('advanceHeroSheet()'),
  'Hero notebook sheet must render dedicated centered Penrose + Ch1 Math logo slide (no circle/card/word Thuong hieu), original 6-diagram cube layout, fast 5.5s cycle, unified font & multi-line LaTeX formulas'
);

// 7. Verify Instant Click on Any Card to Open Protected PDF Viewer Immediately & Student Login Gate
assert.ok(
  html.includes('data-lib-card="${doc.id}"') &&
  html.includes('.doc-lib-card[data-lib-card]') &&
  html.includes('function handleDocOpenRequest(doc) {\n  if (!doc) return;\n  openProtectedPdfViewer(doc);\n}') &&
  html.includes('id="doc-require-student-login-chk"') &&
  html.includes('id="student-doc-login-modal"') &&
  html.includes('function isStudentAuthorizedForDocs()'),
  'Clicking anywhere on a document card must open the Protected PDF Viewer with student login gate'
);

// 8. Verify Dedicated Full-Page admin.html Dashboard (No small modal on user page) + Rich Text / Typography & User Web Sync
assert.ok(
  adminHtml.includes('class="admin-studio-page"') &&
  adminHtml.includes('window.IS_ADMIN_STUDIO_PAGE = true') &&
  html.includes('body.admin-studio-page > main') &&
  html.includes('id="admin-overview-cards"') &&
  html.includes('window.location.href = `./admin.html${q}`') &&
  html.includes('id="global-font-select"') &&
  html.includes('id="global-size-select"') &&
  html.includes('data-rt-font=') &&
  html.includes('data-rt-size=') &&
  html.includes('data-rt-cmd="bold"') &&
  html.includes('data-rt-cmd="italic"') &&
  html.includes('data-rt-cmd="underline"') &&
  html.includes('data-rt-color=') &&
  html.includes('CARD_STYLES_STORAGE_KEY') &&
  html.includes('GLOBAL_TYPO_STORAGE_KEY') &&
  html.includes('syncSiteStateFromSupabase') &&
  html.includes('window.addEventListener("storage"'),
  'Missing dedicated full-page admin.html Dashboard or real-time sync to user web'
);
assert.match(html, /\[data-editable\]\s*\{\s*white-space:\s*pre-line;\s*\}/, '[data-editable] must support custom multi-line line breaks via white-space: pre-line');

// 9. Verify Hero h1 matches initial version (two lines + italic em with yellow swipe highlight) and is never stripped by live DOM storage
assert.ok(
  html.includes('<h1>Học hiểu bản chất.<br><em>Bứt phá điểm 9+ Toán.</em></h1>') &&
  html.includes('font: 800 clamp(40px, 5.6vw, 70px)/1.03 var(--serif);') &&
  html.includes('h1 em { font-style: italic; font-weight: 650; color: var(--ink); position: relative; white-space: nowrap; }') &&
  html.includes('if (heroH1 && !heroH1.querySelector("em"))'),
  'Hero h1 must preserve its original 2-line structure and italic yellow-highlighted <em>'
);

// 10. Verify Document Cards Default to File - Trang A4 - PDF Icon & Admin Can Select Optional Icon
assert.ok(
  html.includes('id="doc-svg-type-input"') &&
  html.includes('<option value="pdf_a4" selected>File - Trang A4 - PDF (Mặc định)</option>') &&
  html.includes('FILE · PDF') &&
  html.includes('>A4</text>') &&
  !html.includes('svgType: "cubic"'),
  'Document cards must default to File - Trang A4 - PDF icon with Admin option to pick custom display'
);

// 11. Verify Only Dedicated "Phòng thi & BTVN" Menu Items Jump to Exam App (No Redundant Class/Timetable/CTA Exam Links)
assert.ok(
  html.includes('https://thanhchi113.github.io/thi-thu-toan/?tab=btvn') &&
  !html.includes('<a class="class-slot-row"') &&
  !html.includes('<a class="tt-cls-chip"') &&
  !html.includes('https://thanhchi113.github.io/thi-thu-toan/?tab=grades') &&
  html.includes('<div class="class-slot-row"') &&
  html.includes('<span class="tt-cls-chip"'),
  'Only dedicated Phòng thi & BTVN navigation items should jump to thi-thu-toan; schedule rows and timetable chips must not jump to exam app'
);

// 12. Verify Strictly Zero Emojis or Text Arrows Across All Pages
const emojiOrArrowRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}→↻↔]/u;
assert.ok(!emojiOrArrowRegex.test(html), 'index.html must not contain any emojis, dingbats, or text arrow symbols');
assert.ok(!emojiOrArrowRegex.test(taiLieuHtml), 'tai-lieu.html must not contain any emojis, dingbats, or text arrow symbols');
assert.ok(!emojiOrArrowRegex.test(adminHtml), 'admin.html must not contain any emojis, dingbats, or text arrow symbols');

// 13. Verify Student Score Submission Form (#gui-diem-thi), Quy Nhơn Schools & Admin Edit/Approve Workflow + Valid JS Syntax
assert.ok(
  html.includes('id="gui-diem-thi"') &&
  html.includes('id="score-submit-form"') &&
  html.includes('id="sub-name"') &&
  html.includes('id="sub-school"') &&
  html.includes('id="sub-school-other"') &&
  html.includes('id="ed-school-select"') &&
  html.includes('id="ed-school-other"') &&
  html.includes('id="rc-school"') &&
  html.includes('THPT Chuyên Lê Quý Đôn') &&
  html.includes('THPT Quốc Học Quy Nhơn') &&
  html.includes('THPT Trưng Vương') &&
  html.includes('THPT Trần Cao Vân') &&
  html.includes('THPT Quy Nhơn') &&
  html.includes('THCS Lê Hồng Phong') &&
  html.includes('id="sub-exam"') &&
  html.includes('id="sub-score"') &&
  html.includes('SCORE_SUBMISSIONS_KEY') &&
  html.includes('appendScoreSubmissionToSupabase') &&
  html.includes('id="admin-submissions-box"') &&
  html.includes('id="admin-submissions-tbody"') &&
  html.includes('data-sub-edit=') &&
  html.includes('data-sub-approve=') &&
  html.includes('buildStudentDraftFromSubmission') &&
  adminHtml.includes('id="admin-submissions-box"') &&
  adminHtml.includes('id="ed-school-select"'),
  'Missing student score submission form, Quy Nhon school options, or Admin edit/approval workflow'
);

// 14. Verify Cloudflare Edge Document Vault & Automation Hub Integration + Zero Secret Leak
assert.ok(
  html.includes('id="cloudflare-config-box"') &&
  html.includes('id="cf-pool-meter-box"') &&
  html.includes('renderStoragePoolMeterUI') &&
  html.includes('id="cloudflare-config-form"') &&
  html.includes('https://docs.lop-toan-anh-chi.workers.dev') &&
  html.includes('id="automation-hub-box"') &&
  html.includes('id="auto-enable-toanmath"') &&
  html.includes('id="auto-enable-fblatex"') &&
  html.includes('id="auto-enable-toan12"') &&
  html.includes('id="auto-publish-mode-select"') &&
  html.includes('uploadDocToCloudflare') &&
  html.includes('syncDocsFromCloudflare') &&
  html.includes('fetchProtectedDocArrayBuffer') &&
  adminHtml.includes('id="cloudflare-config-box"') &&
  adminHtml.includes('id="automation-hub-box"') &&
  taiLieuHtml.includes('https://docs.lop-toan-anh-chi.workers.dev'),
  'Missing Cloudflare Edge Vault or Document Automation Hub integration'
);
assert.ok(
  !/cf_ltac_[0-9a-f]{24,}/i.test(html) &&
  !/cf_ltac_[0-9a-f]{24,}/i.test(taiLieuHtml) &&
  !/cf_ltac_[0-9a-f]{24,}/i.test(adminHtml),
  'Upload API secret must NEVER be hardcoded in public HTML files'
);

const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.ok(inlineScripts.length >= 1, 'Expected inline <script> block');
for (const [, code] of inlineScripts) {
  new vm.Script(code);
}

// 15. Verify Ch1 Math Logo Assets, Mobile PWA Manifest & Integration Across All 3 HTML Pages
for (const asset of ['logo-ch1math.png', 'logo-mark.png', 'favicon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest']) {
  assert.ok(fs.existsSync(new URL(`./${asset}`, import.meta.url)), `Missing logo/PWA asset: ${asset}`);
}
const manifestObj = JSON.parse(fs.readFileSync(new URL('./manifest.webmanifest', import.meta.url), 'utf8'));
assert.equal(manifestObj.short_name, 'Ch1 Math', 'PWA manifest short_name must be Ch1 Math');
for (const [pageName, pageSrc] of [['index.html', html], ['tai-lieu.html', taiLieuHtml], ['admin.html', adminHtml]]) {
  assert.ok(pageSrc.includes('./logo-ch1math.png'), `${pageName} must embed ./logo-ch1math.png`);
  assert.ok(pageSrc.includes('./favicon.png'), `${pageName} must link ./favicon.png`);
  assert.ok(pageSrc.includes('./logo-mark.png'), `${pageName} must embed ./logo-mark.png`);
  assert.ok(pageSrc.includes('<meta name="apple-mobile-web-app-title" content="Ch1 Math">'), `${pageName} must set apple-mobile-web-app-title to Ch1 Math`);
  assert.ok(pageSrc.includes('./manifest.webmanifest'), `${pageName} must link ./manifest.webmanifest`);
}

// 16. Verify 4-Column Schedule, 10 Real Classes, Weekly Timetable & Admin Auto-Sync Manager
assert.ok(
  html.includes('id="class-columns-grid"') &&
  html.includes('data-col-id="12"') &&
  html.includes('data-col-id="11"') &&
  html.includes('data-col-id="10"') &&
  html.includes('data-col-id="6-9"') &&
  html.includes('id="weekly-timetable-wrap"') &&
  html.includes('SCHEDULE_STORAGE_KEY') &&
  html.includes('renderAllScheduleDependentUI') &&
  html.includes('id="admin-pane-schedule"') &&
  adminHtml.includes('id="admin-pane-schedule"') &&
  adminHtml.includes('id="schedule-class-form"') &&
  adminHtml.includes('id="schedule-tsv-input"'),
  'Missing 4-column schedule structure, weekly timetable, or Admin schedule management pane'
);
for (const timeSlot of ['09:00 – 10:30', '09:30 – 11:00', '14:00 – 15:30', '15:30 – 17:00', '17:30 – 19:00', '19:30 – 21:00']) {
  assert.ok(html.includes(timeSlot), `Missing exact timetable slot: ${timeSlot}`);
}
assert.ok(
  html.includes('class="dl ${col.mainCard ? "main " : ""}reveal in"'),
  'Dynamically rendered .dl cards must include reveal in classes so they never stay hidden'
);

const vnNormMatch = html.match(/function vnNorm\([\s\S]*?\n\}/);
const schBlockMatch = html.match(/const WEEKDAY_ORDER = [\s\S]*?function serializeScheduleToTsv[\s\S]*?\n\}/);
assert.ok(vnNormMatch && schBlockMatch, 'Unable to locate pure schedule parser helpers in index.html');
const schCtx = { localStorage: { getItem: () => null }, loadSavedCards: () => ({}) };
vm.runInNewContext(`${vnNormMatch[0]}\n${schBlockMatch[0]}\n__parseTsv = parseTimetableGridTsv;\n__defaultCfg = DEFAULT_SCHEDULE_CONFIG;`, schCtx);

const parsedFromSheet = schCtx.__parseTsv([
  '\tThứ 2\tThứ 3\tThứ 4\tThứ 5\tThứ 6\tThứ 7',
  '9:00:10:30\t7A\t\t7A\t\t7A\t',
  '9:30-11:00\t\t10C\t\t10C\t\t10C',
  '14:00-15:30\t8A\t9A\t8A\t9A\t8A\t9A',
  '15:30-17:00\t10A\t10B\t10A\t10B\t10A\t10B',
  '17:30-19:00\t12A\t12B\t12A\t12B\t12A\t12B',
  '19:30-21:00\t11A\t11B\t11A\t11B\t11A\t11B'
].join('\n'));
assert.equal(parsedFromSheet.length, 10, 'parseTimetableGridTsv must extract all 10 classes from timetable grid');
const byName = Object.fromEntries(parsedFromSheet.map(c => [c.name, c]));
assert.deepEqual([...byName['12A'].days], ['T2', 'T4', 'T6']);
assert.equal(byName['12A'].time, '17:30 – 19:00');
assert.equal(byName['12B'].time, '17:30 – 19:00');
assert.equal(byName['11A'].time, '19:30 – 21:00');
assert.equal(byName['11B'].time, '19:30 – 21:00');
assert.equal(byName['10A'].time, '15:30 – 17:00');
assert.equal(byName['10B'].time, '15:30 – 17:00');
assert.equal(byName['10C'].time, '09:30 – 11:00');
assert.equal(byName['9A'].time, '14:00 – 15:30');
assert.equal(byName['8A'].time, '14:00 – 15:30');
assert.equal(byName['7A'].time, '09:00 – 10:30');

// 17. Verify Optional & Pending Score Handling (GK1-only, "Đợi cập nhập", dynamic columns & bulk import options)
assert.ok(
  html.includes('id="th-gk-exam"') &&
  html.includes('id="th-ck-exam"') &&
  html.includes('id="bulk-replace-all"') &&
  html.includes('id="bulk-visible"') &&
  html.includes('id="bulk-anon"') &&
  !html.includes('id="ed-gk1" required') &&
  !html.includes('id="ed-ck1" required') &&
  !html.includes('id="ed-special" required'),
  'Score inputs must allow optional/pending scores and table headers must support dynamic hiding'
);
const scoreHelpersMatch = html.match(/function parseOptionalScore\([\s\S]*?function getRankInfo\([\s\S]*?\n\}/);
assert.ok(scoreHelpersMatch, 'Unable to locate pure score helper functions in index.html');
const scCtx = { escapeHtmlAttr: s => String(s ?? '') };
vm.runInNewContext(`${scoreHelpersMatch[0]}\n__parse=parseOptionalScore;\n__best=getBestStudentScore;\n__rank=getRankInfo;\n__pair=formatScorePairHtml;`, scCtx);
assert.equal(scCtx.__parse('8,3'), 8.3);
assert.equal(scCtx.__parse('9.1'), 9.1);
assert.equal(scCtx.__parse(''), null);
assert.equal(scCtx.__parse('-'), null);
assert.equal(scCtx.__parse('Đợi cập nhập'), 'Đợi cập nhập');
assert.equal(scCtx.__best({ gk1: 9.8, ck1: null, gk2: null, ck2: null, special: null }), 9.8);
assert.equal(scCtx.__best({ gk1: 'Đợi cập nhập', ck1: null, gk2: null, ck2: null, special: null }), null);
assert.equal(scCtx.__rank(null).label, 'Đợi cập nhập');
assert.equal(scCtx.__rank(9.3).cls, 'xs');
assert.equal(scCtx.__rank(8.5).cls, 'gioi');
assert.equal(scCtx.__rank(7.25).cls, 'kha');
assert.equal(scCtx.__rank(6).cls, 'try');
assert.ok(scCtx.__pair('Đợi cập nhập', null, false).includes('score-pending'));

const pubNameMatch = html.match(/function formatPublicStudentName\([\s\S]*?\n\}/);
assert.ok(pubNameMatch, 'formatPublicStudentName not found');
const pnCtx = { anonAll: false };
vm.runInNewContext(`${pubNameMatch[0]}\n__fmt=formatPublicStudentName;`, pnCtx);
assert.equal(pnCtx.__fmt({ code: 'HS001', name: 'Test A', anonymous: true }), '***');
assert.equal(pnCtx.__fmt({ code: 'HS001', name: 'Test A', anonymous: false }), 'Test A');
pnCtx.anonAll = true;
assert.equal(pnCtx.__fmt({ code: 'HS001', name: 'Test A', anonymous: false }), '***');

// 18. Verify Ch1 Math Logo & Distinct Admin Studio Theme System, FOUC-Prevention Script, Custom HEX Engine & Persistence
// 18a. Default Web palette ch1_logo colors in :root, <meta name="theme-color">, and manifest.webmanifest
const rootCssMatch = html.match(/:root\s*\{([\s\S]*?)\}/);
assert.ok(rootCssMatch, 'Missing :root CSS token block in index.html');
const rootCss = rootCssMatch[1];
assert.match(rootCss, /--ink:\s*#0a5149\s*;/i, ':root --ink must default to Ch1 Math logo pine green #0a5149');
assert.match(rootCss, /--ink-soft:\s*#198578\s*;/i, ':root --ink-soft must default to Ch1 Math logo jade #198578');
assert.match(rootCss, /--brand-accent:\s*#b50415\s*;/i, ':root --brand-accent must default to Ch1 Math logo sigma red #b50415');
assert.match(rootCss, /--paper:\s*#f5f9f8\s*;/i, ':root --paper must default to cool ivory-jade #f5f9f8');
assert.equal(manifestObj.theme_color.toLowerCase(), '#0a5149', 'manifest.webmanifest theme_color must be #0a5149');
assert.equal(manifestObj.background_color.toLowerCase(), '#f5f9f8', 'manifest.webmanifest background_color must be #f5f9f8');
for (const [pageName, pageSrc] of [['index.html', html], ['tai-lieu.html', taiLieuHtml], ['admin.html', adminHtml]]) {
  assert.match(
    pageSrc,
    /<meta\s+name="theme-color"[^>]*content="#0a5149"/i,
    `${pageName} must define <meta name="theme-color"> with #0a5149`
  );
}

// 18b. Admin Studio clean layout hides ruled notebook paper lines & red margin
assert.match(
  html,
  /body\.admin-studio-page::before,\s*body\.admin-studio-page::after\s*\{\s*display:\s*none\s*!important;\s*\}/s,
  'body.admin-studio-page must hide ::before and ::after notebook lines/margin for clean studio layout'
);
assert.match(
  adminHtml,
  /body\.admin-studio-page::before,\s*body\.admin-studio-page::after\s*\{\s*display:\s*none\s*!important;\s*\}/s,
  'admin.html must include clean studio layout CSS'
);

// 18c. Synchronous <head> FOUC-prevention script is the first <script> block across all 3 pages
const firstScriptIdx = html.indexOf('<script>');
const headCloseIdx = html.indexOf('</head>');
assert.ok(firstScriptIdx > 0 && firstScriptIdx < headCloseIdx, 'FOUC-prevention <script> must be the first <script> block inside <head>');
const indexHeadScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const taiLieuHeadScripts = [...taiLieuHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const adminHeadScripts = [...adminHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.ok(indexHeadScripts.length >= 2, 'index.html must have both <head> FOUC script and main body script');
assert.ok(
  adminHeadScripts[0][1].trimStart().startsWith('window.IS_ADMIN_STUDIO_PAGE = true;'),
  'admin.html must inject window.IS_ADMIN_STUDIO_PAGE = true; at the top of the first <script> block in <head>'
);
assert.ok(
  taiLieuHeadScripts[0][1].trimStart().startsWith('window.IS_DOC_LIBRARY_PAGE = true;'),
  'tai-lieu.html must inject window.IS_DOC_LIBRARY_PAGE = true; at the top of the first <script> block in <head>'
);

function runThemeHeadScriptInVm(scriptCode, { pathname = '/index.html', initialStorage = {} } = {}) {
  const store = new Map(Object.entries(initialStorage));
  const props = new Map();
  let metaContent = '#0a5149';
  let navDotBg = '';
  const rootEl = {
    style: {
      setProperty(k, v) { props.set(k, String(v)); },
      getPropertyValue(k) { return props.get(k) || ''; }
    },
    dataset: {}
  };
  const metaEl = {
    setAttribute(attr, val) { if (attr === 'content') metaContent = String(val); },
    getAttribute(attr) { return attr === 'content' ? metaContent : null; }
  };
  const dotEl = { style: { get background() { return navDotBg; }, set background(v) { navDotBg = String(v); } } };
  const localStorageMock = {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(k, String(v)); },
    removeItem(k) { store.delete(k); }
  };
  const windowMock = { location: { pathname } };
  const documentMock = {
    documentElement: rootEl,
    body: null,
    getElementById(id) {
      if (id === 'meta-theme-color') return metaEl;
      if (id === 'nav-theme-dot') return dotEl;
      return null;
    },
    querySelector(sel) {
      if (sel === 'meta[name="theme-color"]') return metaEl;
      return null;
    }
  };
  const ctx = {
    window: windowMock,
    document: documentMock,
    localStorage: localStorageMock,
    console
  };
  vm.runInNewContext(
    `${scriptCode}\n` +
    `__export = {\n` +
    `  WEB_THEME_STORAGE_KEY, USER_THEME_OVERRIDE_KEY, ADMIN_THEME_STORAGE_KEY, CUSTOM_PALETTES_STORAGE_KEY,\n` +
    `  WEB_SHEET_STYLE_KEY, USER_SHEET_STYLE_OVERRIDE_KEY, WEB_BACKDROP_STYLE_KEY, USER_BACKDROP_STYLE_OVERRIDE_KEY,\n` +
    `  DEFAULT_WEB_THEME_ID, DEFAULT_ADMIN_THEME_ID, DEFAULT_SHEET_STYLE_ID, DEFAULT_BACKDROP_STYLE_ID,\n` +
    `  THEME_PALETTES, SHEET_STYLES, BACKDROP_STYLES, normalizeHexColor, hexToRgbTuple, contrastRatio,\n` +
    `  deriveCustomPaletteTokens, deriveDiagramTokens, applySurfaceStylesToRoot,\n` +
    `  applyThemePaletteToRoot, applyActiveThemeForCurrentMode, getThemeConfigSnapshot, saveCustomPalettes, loadCustomPalettes\n` +
    `};`,
    ctx
  );
  return {
    exp: ctx.__export,
    rootEl,
    props,
    getMetaContent: () => metaContent,
    store
  };
}

// 18d. Verify pre-paint FOUC script applies ch1_logo on index.html & tai-lieu.html vs admin_navy on admin.html
const indexThemeVm = runThemeHeadScriptInVm(indexHeadScripts[0][1], { pathname: '/index.html' });
assert.equal(indexThemeVm.rootEl.dataset.themeId, 'ch1_logo', 'index.html must apply ch1_logo before paint');
assert.equal(indexThemeVm.props.get('--ink').toLowerCase(), '#0a5149');
assert.equal(indexThemeVm.props.get('--ink-soft').toLowerCase(), '#198578');
assert.equal(indexThemeVm.props.get('--brand-accent').toLowerCase(), '#b50415');
assert.equal(indexThemeVm.getMetaContent().toLowerCase(), '#0a5149');

const taiLieuThemeVm = runThemeHeadScriptInVm(taiLieuHeadScripts[0][1], { pathname: '/tai-lieu.html' });
assert.equal(taiLieuThemeVm.rootEl.dataset.themeId, 'ch1_logo', 'tai-lieu.html must apply ch1_logo before paint');
assert.equal(taiLieuThemeVm.props.get('--ink').toLowerCase(), '#0a5149');

const adminThemeVm = runThemeHeadScriptInVm(adminHeadScripts[0][1], { pathname: '/admin.html' });
assert.equal(adminThemeVm.rootEl.dataset.themeId, 'admin_navy', 'admin.html must apply distinct admin_navy before paint');
assert.equal(adminThemeVm.props.get('--ink').toLowerCase(), '#1d4ed8');
assert.equal(adminThemeVm.props.get('--ink-deep').toLowerCase(), '#0f172a');
assert.equal(adminThemeVm.props.get('--paper').toLowerCase(), '#f1f5f9');
assert.equal(adminThemeVm.getMetaContent().toLowerCase(), '#1d4ed8');

// Verify switching to Student Preview mode (forceAdminMode = false) switches live to Web palette
adminThemeVm.exp.applyActiveThemeForCurrentMode(false);
assert.equal(adminThemeVm.rootEl.dataset.themeId, 'ch1_logo', 'Student Preview mode must switch live to Web palette ch1_logo');
assert.equal(adminThemeVm.props.get('--ink').toLowerCase(), '#0a5149');
adminThemeVm.exp.applyActiveThemeForCurrentMode(true);
assert.equal(adminThemeVm.rootEl.dataset.themeId, 'admin_navy', 'Returning to Admin mode must restore admin_navy');

// Verify storage override precedence (user override vs web default, admin dark slate persistence)
const overrideVm = runThemeHeadScriptInVm(indexHeadScripts[0][1], {
  pathname: '/index.html',
  initialStorage: {
    [indexThemeVm.exp.WEB_THEME_STORAGE_KEY]: 'cobalt_math',
    [indexThemeVm.exp.USER_THEME_OVERRIDE_KEY]: 'dark_ch1'
  }
});
assert.equal(overrideVm.rootEl.dataset.themeId, 'dark_ch1', 'USER_THEME_OVERRIDE_KEY must override WEB_THEME_STORAGE_KEY on public pages');
assert.equal(overrideVm.rootEl.dataset.themeDark, '1');

const adminDarkVm = runThemeHeadScriptInVm(adminHeadScripts[0][1], {
  pathname: '/admin.html',
  initialStorage: {
    [indexThemeVm.exp.ADMIN_THEME_STORAGE_KEY]: 'admin_dark_slate'
  }
});
assert.equal(adminDarkVm.rootEl.dataset.themeId, 'admin_dark_slate', 'ADMIN_THEME_STORAGE_KEY must persist on admin.html');
assert.equal(adminDarkVm.rootEl.dataset.themeDark, '1');

// 18e. Verify all 9 presets exist with valid token structure & WCAG AA contrast
const { THEME_PALETTES, deriveCustomPaletteTokens, hexToRgbTuple, contrastRatio, normalizeHexColor } = indexThemeVm.exp;
const expectedPresetIds = [
  'ch1_logo',
  'admin_navy',
  'ch1_sigma_red',
  'jade_bright',
  'cobalt_math',
  'forest_pine',
  'classic_notebook',
  'dark_ch1',
  'admin_dark_slate'
];
assert.equal(THEME_PALETTES.length, 9, 'THEME_PALETTES must contain exactly 9 built-in presets');
assert.deepEqual(Array.from(THEME_PALETTES, p => p.id), expectedPresetIds, 'THEME_PALETTES must match the 9 expected preset IDs');

const requiredPaletteKeys = [
  'id', 'name', 'desc', 'ink', 'inkRgb', 'inkDeep', 'inkDeepRgb', 'inkSoft', 'inkSoftRgb',
  'brandAccent', 'brandAccentRgb', 'heading', 'btnFg', 'paper', 'paper2', 'surface', 'surface2',
  'sheetBg', 'tint', 'tintBorder', 'line', 'lineStrong', 'rule', 'margin', 'text', 'muted', 'hl',
  'headerBg', 'headerBorder', 'darkSurface', 'darkSurface2', 'darkBorder',
  'onDarkText', 'onDarkMuted', 'onDarkAccent', 'tableRowBorder', 'tableRowHover', 'tableRowSelected', 'themeColor'
];
for (const pal of THEME_PALETTES) {
  assert.equal(typeof pal.dark, 'boolean', `Preset ${pal.id} must have boolean dark flag`);
  for (const key of requiredPaletteKeys) {
    assert.ok(typeof pal[key] === 'string' && pal[key].length > 0, `Preset ${pal.id} missing non-empty string token: ${key}`);
  }
  const btnRatio = contrastRatio(hexToRgbTuple(pal.ink), hexToRgbTuple(pal.btnFg));
  assert.ok(btnRatio >= 4.5, `Preset ${pal.id} button contrast (${btnRatio.toFixed(2)}) must be >= 4.5`);
  const textRatio = contrastRatio(hexToRgbTuple(pal.text), hexToRgbTuple(pal.paper));
  assert.ok(textRatio >= 4.5, `Preset ${pal.id} text-on-paper contrast (${textRatio.toFixed(2)}) must be >= 4.5`);
}
const ch1Preset = THEME_PALETTES.find(p => p.id === 'ch1_logo');
assert.equal(ch1Preset.ink.toLowerCase(), '#0a5149');
assert.equal(ch1Preset.inkSoft.toLowerCase(), '#198578');
assert.equal(ch1Preset.brandAccent.toLowerCase(), '#b50415');
const adminNavyPreset = THEME_PALETTES.find(p => p.id === 'admin_navy');
assert.equal(adminNavyPreset.ink.toLowerCase(), '#1d4ed8');
assert.equal(adminNavyPreset.inkDeep.toLowerCase(), '#0f172a');
assert.equal(adminNavyPreset.paper.toLowerCase(), '#f1f5f9');

// 18f. Pure VM tests of deriveCustomPaletteTokens(primaryHex, accentHex, isDark)
const lightCustom = deriveCustomPaletteTokens('#0E7490', '#B50415', false);
assert.equal(lightCustom.dark, false);
assert.equal(lightCustom.ink, '#0E7490');
assert.equal(lightCustom.brandAccent, '#B50415');
assert.equal(lightCustom.btnFg, '#ffffff', 'Dark teal #0E7490 must pick #ffffff button foreground');
assert.ok(lightCustom.btnContrast >= 4.5, 'Derived light custom palette must report contrast >= 4.5');
assert.match(lightCustom.paper, /^#[0-9A-F]{6}$/i);
assert.match(lightCustom.headerBg, /^rgba\(/);
assert.equal(lightCustom.surface, '#ffffff');

const darkCustom = deriveCustomPaletteTokens('#2dd4bf', '#fb7185', true);
assert.equal(darkCustom.dark, true);
assert.equal(darkCustom.ink, '#2DD4BF');
assert.equal(darkCustom.brandAccent, '#FB7185');
assert.notEqual(darkCustom.btnFg.toLowerCase(), '#ffffff', 'Bright cyan #2dd4bf must pick dark button foreground');
assert.ok(
  contrastRatio(hexToRgbTuple(darkCustom.ink), hexToRgbTuple(darkCustom.btnFg)) >= 4.5,
  'Bright cyan #2dd4bf derived btnFg must achieve >= 4.5 contrast'
);
assert.match(darkCustom.rule, /^rgba\(/);
assert.match(darkCustom.margin, /^rgba\(/);

const brightYellowLight = deriveCustomPaletteTokens('#facc15', '#b50415', false);
assert.notEqual(brightYellowLight.btnFg.toLowerCase(), '#ffffff', 'Bright yellow #facc15 must pick dark button foreground');
assert.ok(
  contrastRatio(hexToRgbTuple(brightYellowLight.ink), hexToRgbTuple(brightYellowLight.btnFg)) >= 4.5,
  'Bright yellow #facc15 derived btnFg must achieve >= 4.5 contrast'
);

const deepBlueLight = deriveCustomPaletteTokens('#1d4ed8', '#0a5149', false);
assert.equal(deepBlueLight.btnFg, '#ffffff', 'Deep blue #1d4ed8 must pick #ffffff button foreground');
assert.equal(normalizeHexColor('#0af'), '#00AAFF', '3-digit shorthand HEX must normalize to 6-digit uppercase HEX');
assert.equal(normalizeHexColor('invalid', '#0A5149'), '#0A5149', 'Invalid HEX must fall back cleanly');

// 18g. Required Theme UI elements across all 3 pages
const requiredThemeUiMarkers = [
  'id="nav-theme-btn"',
  'id="theme-customizer-modal"',
  'id="theme-preset-grid"',
  'id="theme-custom-primary-picker"',
  'id="theme-custom-primary-hex"',
  'id="theme-custom-name-input"',
  'id="btn-save-custom-palette"',
  'id="theme-saved-custom-list"',
  'id="btn-reset-theme-default"',
  'id="admin-pane-theme"',
  'data-admin-tab="theme"',
  'id="ov-theme-val"'
];
for (const [pageName, pageSrc] of [['index.html', html], ['tai-lieu.html', taiLieuHtml], ['admin.html', adminHtml]]) {
  for (const marker of requiredThemeUiMarkers) {
    assert.ok(pageSrc.includes(marker), `${pageName} missing required theme UI element: ${marker}`);
  }
}

// 18h. Storage keys, cross-tab storage listener, "Xem Như Học Sinh" palette switch & Supabase themeConfig persistence
assert.ok(
  html.includes('WEB_THEME_STORAGE_KEY') &&
  html.includes('USER_THEME_OVERRIDE_KEY') &&
  html.includes('ADMIN_THEME_STORAGE_KEY') &&
  html.includes('CUSTOM_PALETTES_STORAGE_KEY'),
  'Missing one or more required theme localStorage keys'
);
assert.match(
  html,
  /window\.addEventListener\("storage"[\s\S]*?e\.key === WEB_THEME_STORAGE_KEY[\s\S]*?e\.key === USER_THEME_OVERRIDE_KEY[\s\S]*?e\.key === ADMIN_THEME_STORAGE_KEY[\s\S]*?e\.key === CUSTOM_PALETTES_STORAGE_KEY[\s\S]*?applyActiveThemeForCurrentMode\(\)/,
  'Cross-tab storage listener must react to all 4 theme storage keys and re-apply active theme'
);
assert.match(
  html,
  /btnAdminPreviewStudent\.addEventListener\("click"[\s\S]*?document\.body\.classList\.remove\("admin-studio-page"\)[\s\S]*?applyActiveThemeForCurrentMode\(false\)/,
  '"Xem Như Học Sinh" button must remove admin-studio-page and switch live to Web palette'
);
assert.match(
  html,
  /async function saveSiteStateToSupabase[\s\S]*?themeConfig:\s*getThemeConfigSnapshot\(\)/,
  'saveSiteStateToSupabase must persist themeConfig snapshot'
);
assert.match(
  html,
  /async function syncSiteStateFromSupabase[\s\S]*?row\.live_dom_data\.themeConfig[\s\S]*?saveCustomPalettes[\s\S]*?ADMIN_THEME_STORAGE_KEY[\s\S]*?WEB_THEME_STORAGE_KEY[\s\S]*?applyActiveThemeForCurrentMode\(\)/,
  'syncSiteStateFromSupabase must restore themeConfig (customPalettes, adminTheme, webTheme) and apply active theme'
);

// 19. Cross-site Theme Bridge, Footer #tai-lieu link rewrite & Hyphen-insensitive Search
assert.ok(taiLieuHtml.includes('href="./index.html#tai-lieu"'), 'tai-lieu.html footer must rewrite #tai-lieu to ./index.html#tai-lieu');
assert.ok(!taiLieuHtml.includes('href="#tai-lieu"'), 'tai-lieu.html must not contain broken bare href="#tai-lieu"');
assert.ok(adminHtml.includes('href="./index.html#tai-lieu"'), 'admin.html footer must rewrite #tai-lieu to ./index.html#tai-lieu');
assert.ok(!adminHtml.includes('href="#tai-lieu"'), 'admin.html must not contain broken bare href="#tai-lieu"');

assert.ok(html.includes('SHARED_THEME_BRIDGE_KEY = "ltac_shared_theme_v1"'), 'Must define cross-site SHARED_THEME_BRIDGE_KEY');
assert.ok(html.includes('writeSharedThemeBridge("web"') && html.includes('writeSharedThemeBridge("admin"'), 'selectThemeForScope must write cross-site theme bridge');
assert.ok(html.includes('e.key === SHARED_THEME_BRIDGE_KEY'), 'Cross-tab storage listener must react to SHARED_THEME_BRIDGE_KEY');
assert.ok(html.includes('let _cfSyncInFlight = null;'), 'syncDocsFromCloudflare must deduplicate concurrent requests');

const searchFnMatch = html.match(/function vnNorm\(str\) \{[\s\S]*?\n\}\n\nfunction vnSearchNorm\(str\) \{[\s\S]*?\n\}/);
assert.ok(searchFnMatch, 'vnSearchNorm helper must be defined next to vnNorm');
const searchCtx = vm.createContext({});
vm.runInContext(searchFnMatch[0], searchCtx);
const sampleHay = searchCtx.vnSearchNorm('01-toan-7-marie-curie-ha-noi Đề giữa kì 1');
const sampleTokens = searchCtx.vnSearchNorm('Marie Curie').split(' ').filter(Boolean);
assert.ok(sampleTokens.every(t => sampleHay.includes(t)), 'vnSearchNorm must match "Marie Curie" against hyphenated slug title');

// 20. admin.html zero-flash auth gate, ?tab= preservation, password leak removal & auth bypass closure
assert.ok(!/IS_ADMIN_STUDIO_PAGE\) \{[\s\S]{0,260}isAdminLoggedIn = true;/.test(html), 'admin.html must not auto-set isAdminLoggedIn = true');
assert.ok(html.includes('window.location.replace("./index.html?admin=1" + tabQuery)'), 'admin.html must redirect unauthenticated visitors to index.html?admin=1 with preserved tab');
assert.ok(
  html.includes('html:not([data-admin-authed="1"]) body.admin-studio-page #editor-modal { display: none !important; }'),
  'Must include zero-flash CSS auth gate rule hiding #editor-modal until data-admin-authed="1"'
);
assert.ok(!html.includes('isAdminLoggedIn || isOnAdminPage()'), 'Must not bypass admin auth using isOnAdminPage()');
assert.match(
  html,
  /function checkDirectAdminLink\(\)[\s\S]*?pendingAdminTabRedirect\s*=\s*params\.get\("tab"\)\s*\|\|\s*"";[\s\S]*?loginModal\.hidden\s*=\s*false;/,
  'checkDirectAdminLink() must set pendingAdminTabRedirect before showing loginModal'
);

for (const [pageName, pageSrc] of [['index.html', html], ['tai-lieu.html', taiLieuHtml], ['admin.html', adminHtml]]) {
  assert.ok(!pageSrc.includes('Mật khẩu mặc định là 123'), `${pageName} must not leak default password in wrong-password message`);
  assert.ok(!pageSrc.includes('Mật khẩu mặc định ban đầu là <b>123</b>'), `${pageName} must not leak default password in security pane hint`);
}

function runAdminAuthGateVm(scriptCode, { search = '', sessionData = {} } = {}) {
  const localStore = new Map();
  const sessionStore = new Map(Object.entries(sessionData));
  const props = new Map();
  const redirectedTo = [];
  const rootEl = {
    style: {
      setProperty(k, v) { props.set(k, String(v)); },
      getPropertyValue(k) { return props.get(k) || ''; }
    },
    dataset: {}
  };
  const windowMock = {
    location: {
      pathname: '/admin.html',
      search,
      replace(url) { redirectedTo.push(String(url)); }
    }
  };
  const documentMock = {
    documentElement: rootEl,
    body: null,
    getElementById() { return null; },
    querySelector() { return null; }
  };
  const ctx = {
    window: windowMock,
    document: documentMock,
    URLSearchParams,
    localStorage: {
      getItem(k) { return localStore.has(k) ? localStore.get(k) : null; },
      setItem(k, v) { localStore.set(k, String(v)); },
      removeItem(k) { localStore.delete(k); }
    },
    sessionStorage: {
      getItem(k) { return sessionStore.has(k) ? sessionStore.get(k) : null; },
      setItem(k, v) { sessionStore.set(k, String(v)); },
      removeItem(k) { sessionStore.delete(k); }
    },
    console
  };
  vm.runInNewContext(scriptCode, ctx);
  return { rootEl, redirectedTo };
}

const unauthAdminVm = runAdminAuthGateVm(adminHeadScripts[0][1], { search: '?tab=theme' });
assert.deepEqual(unauthAdminVm.redirectedTo, ['./index.html?admin=1&tab=theme'], 'Unauthenticated /admin.html?tab=theme must redirect to ./index.html?admin=1&tab=theme');
assert.notEqual(unauthAdminVm.rootEl.dataset.adminAuthed, '1', 'Unauthenticated /admin.html must not set data-admin-authed="1"');

const authAdminVm = runAdminAuthGateVm(adminHeadScripts[0][1], {
  search: '?tab=theme',
  sessionData: { lop_toan_anh_chi_admin_session: '1' }
});
assert.equal(authAdminVm.rootEl.dataset.adminAuthed, '1', 'Authenticated admin.html must set dataset.adminAuthed = "1"');
assert.deepEqual(authAdminVm.redirectedTo, [], 'Authenticated admin.html must not redirect');

// 21. Verify Full Theme Sync (Hero Sheet, Diagrams, Document Cards, Sample Canvas, Dark Mode), Paper/Backdrop Styles & Home/Back Navigation
// 21a. Diagram token contrast >= 4.5:1 across all 9 presets + extreme custom colors, dark sheetBg, and dynamic PDF watermark
const { deriveDiagramTokens, SHEET_STYLES, BACKDROP_STYLES } = indexThemeVm.exp;
for (const pal of THEME_PALETTES) {
  if (pal.dark) {
    assert.notEqual(pal.sheetBg.toLowerCase(), '#fffdf8', `Dark preset ${pal.id} must not use bright #fffdf8 sheetBg`);
  }
  const d = deriveDiagramTokens(pal.ink, pal.brandAccent, pal.dark, pal.sheetBg, pal);
  const bgRgb = hexToRgbTuple(d.sheetBg);
  for (const tok of ['diagPrimary', 'diagAccent', 'diagAux', 'diagTitle', 'diagInk', 'diagMuted']) {
    const ratio = contrastRatio(hexToRgbTuple(d[tok]), bgRgb);
    assert.ok(ratio >= 4.5, `Preset ${pal.id} ${tok} (${d[tok]}) on ${d.sheetBg} contrast ${ratio.toFixed(2)} must be >= 4.5`);
  }
}
assert.notEqual(darkCustom.sheetBg.toLowerCase(), '#fffdf8', 'Custom dark palette must derive dark sheetBg');
const yellowDiag = deriveDiagramTokens('#facc15', '#b50415', false, '#fffdf8', brightYellowLight);
assert.ok(
  contrastRatio(hexToRgbTuple(yellowDiag.diagPrimary), hexToRgbTuple(yellowDiag.sheetBg)) >= 4.5,
  'Bright yellow custom primary must clamp --diag-primary for >= 4.5 contrast on light sheet'
);
assert.ok(indexThemeVm.props.get('--diag-primary').toLowerCase() === '#0a5149', 'ch1_logo --diag-primary must be #0a5149');
assert.ok(indexThemeVm.props.get('--diag-accent').toLowerCase() === '#b50415', 'ch1_logo --diag-accent must be #b50415');
assert.ok(indexThemeVm.props.get('--pdf-watermark-bg').includes('rgba(10%2C%2081%2C%2073%2C0.06)'), 'applyThemePaletteToRoot must sync --pdf-watermark-bg with palette inkRgb');

// 21b. Zero hardcoded hex/rgba colors inside SHEET_SLIDES and getDocMiniSvg (except var(--btn-fg, #ffffff) fallback)
const sheetSlidesMatch = html.match(/const SHEET_SLIDES = \{[\s\S]*?\n\};/);
assert.ok(sheetSlidesMatch, 'SHEET_SLIDES block not found');
assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(sheetSlidesMatch[0]), 'SHEET_SLIDES must not contain any hardcoded HEX colors');
assert.ok(!/rgba?\(\s*\d/.test(sheetSlidesMatch[0]), 'SHEET_SLIDES must not contain any hardcoded rgb()/rgba() colors');

const docMiniSvgMatch = html.match(/function getDocMiniSvg\(type\) \{[\s\S]*?\n\}/);
assert.ok(docMiniSvgMatch, 'getDocMiniSvg block not found');
const docMiniStripped = docMiniSvgMatch[0].replace(/var\(--btn-fg,\s*#ffffff\)/g, '');
assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(docMiniStripped), 'getDocMiniSvg must not contain hardcoded HEX colors');
assert.ok(!/rgba?\(\s*\d/.test(docMiniStripped), 'getDocMiniSvg must not contain hardcoded numeric rgb()/rgba() colors');

// 21c. 5 Animated Paper Sheet styles & 5 Backdrop styles + pre-paint persistence + UI across all 3 pages + Admin Studio backdrop isolation
assert.deepEqual(Array.from(SHEET_STYLES, s => s.id), ['ruled', 'grid', 'dot', 'blueprint', 'chalkboard']);
assert.deepEqual(Array.from(BACKDROP_STYLES, b => b.id), ['notebook', 'coord_grid', 'dot_matrix', 'ambient_mesh', 'clean_canvas']);
const surfaceVm = runThemeHeadScriptInVm(indexHeadScripts[0][1], {
  pathname: '/index.html',
  initialStorage: {
    [indexThemeVm.exp.WEB_SHEET_STYLE_KEY]: 'grid',
    [indexThemeVm.exp.USER_SHEET_STYLE_OVERRIDE_KEY]: 'blueprint',
    [indexThemeVm.exp.WEB_BACKDROP_STYLE_KEY]: 'coord_grid',
    [indexThemeVm.exp.USER_BACKDROP_STYLE_OVERRIDE_KEY]: 'ambient_mesh'
  }
});
assert.equal(surfaceVm.rootEl.dataset.sheetStyle, 'blueprint', 'User sheet style override must apply before paint');
assert.equal(surfaceVm.rootEl.dataset.backdropStyle, 'ambient_mesh', 'User backdrop style override must apply before paint');
const snap = surfaceVm.exp.getThemeConfigSnapshot();
assert.equal(snap.sheetStyle, 'grid', 'getThemeConfigSnapshot must expose stored web sheetStyle');
assert.equal(snap.backdropStyle, 'coord_grid', 'getThemeConfigSnapshot must expose stored web backdropStyle');
for (const [pageName, pageSrc] of [['index.html', html], ['tai-lieu.html', taiLieuHtml], ['admin.html', adminHtml]]) {
  for (const marker of [
    'id="theme-surface-options-box"',
    'id="theme-sheet-style-grid"',
    'id="theme-backdrop-style-grid"',
    'id="admin-sheet-style-grid"',
    'id="admin-backdrop-style-grid"',
    'html[data-sheet-style="blueprint"]',
    'html[data-sheet-style="chalkboard"]',
    'html[data-backdrop-style="ambient_mesh"]',
    'html[data-backdrop-style="clean_canvas"]',
    'html[data-backdrop-style] body.admin-studio-page::before'
  ]) {
    assert.ok(pageSrc.includes(marker), `${pageName} missing surface style marker: ${marker}`);
  }
}

// 21d. Navbar "Thầy Huỳnh Thanh Chí" Home link across all 3 pages + mobile Home pill
for (const [pageName, pageSrc] of [['index.html', html], ['tai-lieu.html', taiLieuHtml], ['admin.html', adminHtml]]) {
  assert.ok(pageSrc.includes('<a class="brand" id="nav-brand-home" href="./index.html">'), `${pageName} navbar brand must link to ./index.html`);
  assert.ok(!pageSrc.includes('<a class="brand" href="#">'), `${pageName} must not have broken <a class="brand" href="#">`);
  assert.ok(pageSrc.includes('class="mobile-home-pill" href="./index.html"'), `${pageName} mobile quick nav must include Home pill`);
}
assert.ok(html.includes('function handleBrandHomeClick(') && html.includes('function navigateBackOrHome('), 'Must define Home & Back navigation handlers');

// 21e. Document Library & Protected PDF Viewer Back/Home Navigation + Escape key + popstate + no flash on index.html
assert.ok(html.includes('<div class="doc-lib-shell reveal" id="kho-tai-lieu" hidden>'), 'index.html must mark #kho-tai-lieu hidden to avoid flash');
assert.ok(taiLieuHtml.includes('<div class="doc-lib-shell reveal" id="kho-tai-lieu">'), 'tai-lieu.html must remove hidden from #kho-tai-lieu');
for (const marker of [
  'id="doc-lib-nav-bar"',
  'id="btn-doc-lib-back"',
  'id="btn-doc-lib-home"',
  'id="pdf-back-btn"',
  'id="pdf-home-btn"',
  'class="pdf-logo-pill"',
  'id="student-doc-login-home-btn"',
  'function closeProtectedPdfViewer(',
  'skipHistoryBack: true',
  '.pdf-ctrl-btn[hidden], .surface-style-box[hidden] { display: none !important; }',
  'pdfViewerOpen: true',
  'window.addEventListener("popstate"'
]) {
  assert.ok(html.includes(marker) && taiLieuHtml.includes(marker), `Missing doc viewer/library navigation marker: ${marker}`);
}

// 21f. Live computed CSS vars in drawSampleMathPageOnCanvas & zero inline color:var(--ink-deep) dark-mode bugs
const canvasFnMatch = html.match(/function drawSampleMathPageOnCanvas\([\s\S]*?\n\}/);
assert.ok(canvasFnMatch, 'drawSampleMathPageOnCanvas not found');
assert.ok(canvasFnMatch[0].includes('getComputedStyle(document.documentElement)'), 'drawSampleMathPageOnCanvas must read live computed theme tokens');
assert.ok(!canvasFnMatch[0].includes('#650f12') && !canvasFnMatch[0].includes('#a11e21'), 'drawSampleMathPageOnCanvas must not hardcode legacy maroon colors');
assert.ok(!/(?:^|[^-])color:\s*var\(--ink-deep\)/.test(html), 'Must not use unreadable color: var(--ink-deep) on surface backgrounds in Dark Mode');

// 22. Verify Smooth Moving Document Cards, Hover Bounce/Scale/Pause-Resume & Theme-Synced Tile Illustrations
// 22a. Safe non-clipping stage geometry, GPU spring bounce hover CSS, edge fade mask & paper-style synced tile surfaces
for (const [pageName, pageSrc] of [['index.html', html], ['tai-lieu.html', taiLieuHtml]]) {
  assert.ok(
    pageSrc.includes('height: calc(var(--bay-w) * 1.62); min-height: 398px;') &&
    pageSrc.includes('mask-image: linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%);') &&
    pageSrc.includes('display: flex; column-gap: var(--gap);') &&
    pageSrc.includes('transition: transform .46s cubic-bezier(.34, 1.56, .64, 1)') &&
    pageSrc.includes('transform: translate3d(0, -14px, 0) scale(1.075);') &&
    pageSrc.includes('z-index: 300 !important;') &&
    pageSrc.includes('.locker__bay.is-hovered .locker__cubby') &&
    pageSrc.includes('.locker__bay:focus-within .locker__cubby') &&
    pageSrc.includes('@media (hover: hover) and (pointer: fine)') &&
    pageSrc.includes('transform: translate3d(0, -6px, 0) scale(1.018);') &&
    pageSrc.includes('html[data-sheet-style="grid"] .doc-card__preview') &&
    pageSrc.includes('html[data-sheet-style="dot"] .doc-card__preview') &&
    pageSrc.includes('html[data-sheet-style="blueprint"] .doc-card__preview') &&
    pageSrc.includes('html[data-sheet-style="chalkboard"] .doc-card__preview') &&
    pageSrc.includes('--tile-pill-bg:') &&
    pageSrc.includes('--tile-pill-fg:') &&
    pageSrc.includes('class="doc-lib-card__preview-row"'),
    `${pageName} missing upgraded moving-card bounce/pause CSS or paper-synced tile illustration styles`
  );
}

// 22b. .locker__dim and .locker__haze rendered inside .locker__cubby + cached conveyor + hover pause/resume + reduced-motion JS guard
assert.match(
  html,
  /<div class="locker__cubby">\s*<span class="locker__dim"[\s\S]*?<span class="locker__haze"[\s\S]*?<button type="button" class="locker__doc"/,
  '.locker__dim and .locker__haze must be children inside .locker__cubby so hover scale/lift stays aligned'
);
assert.ok(
  html.includes('let cachedLockerDocs = [];') &&
  html.includes('let lockerBayCache = [];') &&
  html.includes('function measureLockerGapPx()') &&
  html.includes('function resetLockerHoverFocusState()') &&
  html.includes('Math.sqrt(d * d + 0.06)') &&
  html.includes('200 - Math.round(abs * 100) + (isAct ? 25 : 0)') &&
  html.includes('1 - Math.exp(-6.5 * dt)') &&
  html.includes('1 - Math.exp(-9.5 * dt)') &&
  html.includes('window.matchMedia("(prefers-reduced-motion: reduce)")') &&
  html.includes('new IntersectionObserver(') &&
  html.includes('stage.dataset.paused = "true"') &&
  html.includes('stage.addEventListener("pointerover"') &&
  html.includes('stage.addEventListener("pointerleave"') &&
  html.includes('stage.addEventListener("focusin"') &&
  html.includes('stage.addEventListener("focusout"') &&
  html.includes('stage.addEventListener("click"'),
  'Missing cached conveyor motion, smooth arc, hover/focus pause-resume, reduced-motion, or unified click handlers'
);

// 22c. Pure VM checks on resolveDocSvgVariant and getDocMiniSvg
const resolveVariantMatch = html.match(/function resolveDocSvgVariant\(doc\) \{[\s\S]*?\n\}/);
assert.ok(resolveVariantMatch && docMiniSvgMatch, 'resolveDocSvgVariant and getDocMiniSvg must both exist');
const tileSvgCtx = {};
vm.runInNewContext(
  `${vnNormMatch[0]}\n${resolveVariantMatch[0]}\n${docMiniSvgMatch[0]}\n__resolve=resolveDocSvgVariant;\n__svg=getDocMiniSvg;`,
  tileSvgCtx
);
assert.equal(tileSvgCtx.__resolve({ id: 'DOC01', title: 'Hàm số & Bảng biến thiên', cat: 'Khối 12', svgType: 'pdf_a4' }), 'pdf_a4:cubic');
assert.equal(tileSvgCtx.__resolve({ id: 'DOC02', title: 'Hình học Không gian Oxyz', cat: 'Khối 12', svgType: 'pdf_a4' }), 'pdf_a4:oxyz');
assert.equal(tileSvgCtx.__resolve({ id: 'DOC03', title: 'Đề thi vào 10 Đường tròn', cat: 'Khối 9', svgType: 'exam_sheet' }), 'exam_sheet:circle');
assert.equal(tileSvgCtx.__resolve({ id: 'DOC04', title: 'Hình Chóp & Đạo Hàm', cat: 'Toán 11', svgType: 'pdf_a4' }), 'pdf_a4:pyramid');
assert.equal(tileSvgCtx.__resolve({ id: 'DOC05', title: 'Nguyên hàm Tích phân', cat: 'Khối 12', svgType: 'pdf_a4' }), 'pdf_a4:integral');
assert.equal(tileSvgCtx.__resolve({ id: 'DOC06', title: 'Hàm số Bậc hai Parabol', cat: 'Toán 10', svgType: 'pdf_a4' }), 'pdf_a4:parabola');
assert.equal(tileSvgCtx.__resolve({ id: 'DOC07', title: 'Định lí Thales tam giác', cat: 'Toán THCS', svgType: 'pdf_a4' }), 'pdf_a4:geom');
assert.equal(tileSvgCtx.__resolve({ id: 'DOC08', title: 'Bất kì', svgType: 'custom_oxyz' }), 'custom_oxyz');
assert.equal(tileSvgCtx.__resolve({ id: 'DOC09', title: 'Bất kì', svgType: 'book_doc' }), 'book_doc');
const grade10ThptVar = tileSvgCtx.__resolve({
  id: 'CF168',
  title: 'Kiểm Tra Cuối Kì I Toán 10 — 168-toan-10-thpt-a-tran-hung-dao-ninh-binh',
  cat: 'Toán 10 · Nền tảng',
  svgType: 'exam_sheet'
});
assert.ok(
  ['exam_sheet:parabola', 'exam_sheet:circle', 'exam_sheet:geom'].includes(grade10ThptVar),
  `Grade 10 THPT school exam must not be misclassified as Grade 12 integral/oxyz (got ${grade10ThptVar})`
);
const grade11ThptVar = tileSvgCtx.__resolve({
  id: 'CF235',
  title: 'Kiểm Tra Cuối Kì I Toán 11 — 235-toan-11-thpt-chuyen-chu-van-an-ha-noi',
  cat: 'Toán 11 · Chuyên sâu',
  svgType: 'exam_sheet'
});
assert.ok(
  ['exam_sheet:pyramid', 'exam_sheet:cubic', 'exam_sheet:parabola'].includes(grade11ThptVar),
  `Grade 11 THPT school exam must not be misclassified as Grade 12 integral/oxyz (got ${grade11ThptVar})`
);

for (const sampleType of ['pdf_a4', 'exam_sheet', 'exam_sheet:cubic', 'exam_sheet:circle', 'exam_sheet:oxyz', 'book_doc', 'custom_oxyz', 'custom_cubic']) {
  const out = tileSvgCtx.__svg(sampleType);
  assert.ok(out.includes('viewBox="0 0 180 120"'), `getDocMiniSvg(${sampleType}) must use full-frame viewBox="0 0 180 120"`);
  assert.ok(out.includes('--diag-primary'), `getDocMiniSvg(${sampleType}) must use --diag-primary theme token`);
  const stripped = out.replace(/var\(--btn-fg,\s*#ffffff\)/g, '');
  assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(stripped), `getDocMiniSvg(${sampleType}) must not emit hardcoded HEX`);
  assert.ok(!/rgba?\(\s*\d/.test(stripped), `getDocMiniSvg(${sampleType}) must not emit hardcoded numeric rgb()/rgba()`);
}
const pdfA4Out = tileSvgCtx.__svg('pdf_a4');
assert.ok(pdfA4Out.includes('FILE · PDF') && pdfA4Out.includes('>A4</text>'), 'getDocMiniSvg(pdf_a4) must preserve FILE · PDF and >A4</text>');
const examCubicOut = tileSvgCtx.__svg('exam_sheet:cubic');
const examCircleOut = tileSvgCtx.__svg('exam_sheet:circle');
assert.ok(examCubicOut.includes('ĐỀ THI A4') && examCubicOut.includes('10đ'), 'getDocMiniSvg(exam_sheet:*) must preserve ĐỀ THI A4 and 10đ');
assert.notEqual(examCubicOut, examCircleOut, 'Distinct exam_sheet flavors must render distinct curriculum diagrams');

// 23. Verify exam portal summary only calls the kt_public RPC (never the locked khao_thi_* tables), counts correctly & survives server failures
async function runExamSummaryVm(pageSrc, respond, { configured = true, hasElements = true } = {}) {
  const fnMatch = pageSrc.match(/async function syncExamPortalSummaryFromSupabase\(\) \{[\s\S]*?\n\}/);
  assert.ok(fnMatch, 'syncExamPortalSummaryFromSupabase not found');
  const calls = [];
  const els = {
    'hero-live-exam-badge': { hidden: true },
    'hero-live-exam-text': { textContent: 'chữ gốc' },
    'live-btvn-summary-pill': { textContent: 'nút gốc' }
  };
  const ctx = {
    supabaseCfg: { url: 'https://may-chu-gia.example', anonKey: 'khoa-gia' },
    isSupabaseConfigured: () => configured,
    document: { getElementById: id => (hasElements && els[id]) || null },
    fetch: async (url, init) => {
      calls.push({ url: String(url), init: init || {} });
      return respond();
    }
  };
  const result = await vm.runInNewContext(`${fnMatch[0]}\nsyncExamPortalSummaryFromSupabase();`, ctx);
  return {
    result,
    calls,
    badgeHidden: els['hero-live-exam-badge'].hidden,
    heroText: els['hero-live-exam-text'].textContent,
    pillText: els['live-btvn-summary-pill'].textContent
  };
}
const rpcReply = (body, status = 200) => () => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const rpcCounts = (exams, homeworks, documents) => rpcReply({ ok: true, counts: { exams, homeworks, documents }, settings: {}, homeworks: [] });

for (const [pageName, pageSrc] of [['index.html', html], ['tai-lieu.html', taiLieuHtml], ['admin.html', adminHtml]]) {
  assert.ok(!/khao_thi_|khao-thi-pdfs/.test(pageSrc), `${pageName} must not touch exam portal tables/bucket directly`);
  assert.match(pageSrc, /\nsyncExamPortalSummaryFromSupabase\(\);\n/, `${pageName} must still sync exam portal summary on load`);

  // 23a. Exactly one POST /rest/v1/rpc/kt_public with an empty JSON object body and the public key headers
  const full = await runExamSummaryVm(pageSrc, rpcCounts(3, 2, 5));
  assert.equal(full.calls.length, 1, `${pageName} must call the server exactly once`);
  assert.equal(full.calls[0].url, 'https://may-chu-gia.example/rest/v1/rpc/kt_public');
  assert.equal(full.calls[0].init.method, 'POST');
  assert.equal(full.calls[0].init.body, '{}');
  assert.deepEqual({ ...full.calls[0].init.headers }, {
    'apikey': 'khoa-gia',
    'Authorization': 'Bearer khoa-gia',
    'Content-Type': 'application/json'
  });

  // 23b. Counts map to the unchanged Vietnamese wording
  assert.equal(full.result, true);
  assert.equal(full.badgeHidden, false);
  assert.equal(full.heroText, 'Đang mở: 3 đề thi · 2 BTVN');
  assert.equal(full.pillText, 'Giao & Nộp BTVN (3 đề thi · 2 BTVN)');
  assert.equal((await runExamSummaryVm(pageSrc, rpcCounts(4, 0, 9))).heroText, 'Đang mở: 4 đề thi');
  assert.equal((await runExamSummaryVm(pageSrc, rpcCounts(0, 6, 9))).heroText, 'Đang mở: 6 BTVN');
  assert.equal((await runExamSummaryVm(pageSrc, rpcCounts(0, 0, 9))).heroText, 'Đang mở: 9 chuyên đề');

  // 23c. Nothing open, or junk counts: keep the original text and hidden badge
  for (const reply of [rpcCounts(0, 0, 0), rpcCounts(null, 'abc', -4), rpcReply({ ok: true, counts: {} })]) {
    const none = await runExamSummaryVm(pageSrc, reply);
    assert.deepEqual([none.result, none.badgeHidden, none.heroText, none.pillText], [true, true, 'chữ gốc', 'nút gốc']);
  }

  // 23d. Server unreachable, not deployed yet, refusing, or replying garbage: resolve false, never throw, never touch the page
  const badReplies = {
    'network down': () => { throw new TypeError('Failed to fetch'); },
    'HTTP 404': rpcReply({ code: 'PGRST202' }, 404),
    'HTTP 500': rpcReply({ ok: true, counts: { exams: 1, homeworks: 1, documents: 1 } }, 500),
    'ok:false': rpcReply({ ok: false, error: 'invalid', counts: { exams: 1, homeworks: 1, documents: 1 } }),
    'missing counts': rpcReply({ ok: true }),
    'null body': rpcReply(null),
    'old table-style rows': rpcReply([{ exams: [{}], homeworks: [{}] }]),
    'not JSON': () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('Unexpected token <'); } })
  };
  for (const [caseName, reply] of Object.entries(badReplies)) {
    const bad = await runExamSummaryVm(pageSrc, reply);
    assert.deepEqual(
      [bad.result, bad.calls.length, bad.badgeHidden, bad.heroText, bad.pillText],
      [false, 1, true, 'chữ gốc', 'nút gốc'],
      `${pageName} must stay intact when server fails: ${caseName}`
    );
  }

  // 23e. Page without the summary elements must not break; unconfigured Supabase must not call the server
  assert.equal((await runExamSummaryVm(pageSrc, rpcCounts(3, 2, 5), { hasElements: false })).result, true);
  const off = await runExamSummaryVm(pageSrc, rpcCounts(3, 2, 5), { configured: false });
  assert.deepEqual([off.result, off.calls.length], [false, 0]);
}

console.log('PASS: All assertions passed (4-Col 10-Class Schedule, Timetable Parser, Admin Schedule Sync, Protected PDF Viewer, Optional/Pending Scores, 100% Vector Icons, Ch1 Math Logo & Admin Theme System, Paper/Backdrop Customizer, Home/Back Nav, Moving Cards Bounce/Pause & Synced Tile SVGs, Cross-Site Sync & Search, Exam Portal Summary via kt_public).');
