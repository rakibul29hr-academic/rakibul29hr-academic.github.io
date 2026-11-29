/* UML Package Diagram renderer (custom SVG) + diagram specifications.
   Mermaid has no package-diagram type, so package diagrams are drawn
   with this small, dependency-free SVG builder that follows UML notation:
   - package = folder shape (small tab + body)
   - dependency = dashed line with open arrowhead (client -> supplier)
   - «import» / «access» / «merge» keywords written next to the arrow */
(function (w) {
  'use strict';
  var COL = {
    ui: ['#e8f0ff', '#2b5cd9'], biz: ['#e7f7ee', '#1f8a4c'], data: ['#fff1de', '#c26a00'],
    dom: ['#f3e8ff', '#7c3aed'], infra: ['#fde8ec', '#c0304f'], ext: ['#eef1f5', '#475569'],
    plain: ['#ffffff', '#334155'], sec: ['#fefce8', '#a16207']
  };
  var FONT = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function tw(s, px) { return String(s).length * px * 0.6; }
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-family="' + FONT +
      '" font-size="' + (o.s || 13) + '" font-weight="' + (o.b ? 700 : 400) + '"' + (o.i ? ' font-style="italic"' : '') +
      ' fill="' + (o.f || '#0f172a') + '"' + (o.halo ? ' stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round"' : '') +
      '>' + esc(s) + '</text>';
  }
  function pkg(p) {
    var c = COL[p.c || 'plain'], tabH = 22, o = [];
    var lines = p.lines || [];
    var named = p.box || p.tabName;
    var tabW = named ? Math.max(76, tw(p.name, 13) + 24) : Math.min(72, p.w * 0.45);
    o.push('<rect x="' + p.x + '" y="' + (p.y + tabH) + '" width="' + p.w + '" height="' + (p.h - tabH) + '" rx="2" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1.7"/>');
    o.push('<rect x="' + p.x + '" y="' + p.y + '" width="' + tabW + '" height="' + tabH + '" rx="2" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1.7"/>');
    if (p.box) {
      o.push(T(p.x + tabW / 2, p.y + 16, p.name, { b: 1, s: 13 }));
      if (p.stereo) o.push(T(p.x + p.w - 10, p.y + tabH + 16, '«' + p.stereo + '»', { a: 'end', i: 1, s: 11.5, f: '#334155' }));
    } else if (p.tabName) {
      o.push(T(p.x + tabW / 2, p.y + 16, p.name, { b: 1, s: 13 }));
      var yy = p.y + tabH + 22;
      if (p.stereo) { o.push(T(p.x + 12, yy, '«' + p.stereo + '»', { a: 'start', i: 1, s: 11.5, f: '#334155' })); yy += 17; }
      lines.forEach(function (l) { o.push(T(p.x + 12, yy, l, { a: 'start', s: 12.5, f: '#1e293b' })); yy += 17; });
    } else {
      var n = (p.stereo ? 1 : 0) + 1 + lines.length, lh = 16.5;
      var y = p.y + tabH + (p.h - tabH - n * lh) / 2 + 12;
      if (p.stereo) { o.push(T(p.x + p.w / 2, y, '«' + p.stereo + '»', { i: 1, s: 11.5, f: '#334155' })); y += lh; }
      o.push(T(p.x + p.w / 2, y, p.name, { b: 1, s: 13.5 })); y += lh;
      lines.forEach(function (l) { o.push(T(p.x + p.w / 2, y, l, { s: 11.8, f: '#475569' })); y += lh; });
    }
    return o.join('\n');
  }
  function dep(d, uid) {
    var pts = d.pts.map(function (q) { return q[0] + ',' + q[1]; }).join(' ');
    var s = '<polyline points="' + pts + '" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="6 4" marker-end="url(#' + uid + '-ah)"/>';
    if (d.label) s += '\n' + T(d.lx, d.ly, d.label, { s: 12, i: 1, a: d.a || 'middle', f: '#0f172a', halo: 1 });
    return s;
  }
  function note(n) {
    var o = [], f = 12;
    o.push('<path d="M' + n.x + ' ' + n.y + ' H' + (n.x + n.w - f) + ' L' + (n.x + n.w) + ' ' + (n.y + f) + ' V' + (n.y + n.h) + ' H' + n.x + ' Z" fill="#fffbe6" stroke="#b7791f" stroke-width="1.3"/>');
    o.push('<path d="M' + (n.x + n.w - f) + ' ' + n.y + ' V' + (n.y + f) + ' H' + (n.x + n.w) + '" fill="none" stroke="#b7791f" stroke-width="1.3"/>');
    n.lines.forEach(function (l, i) { o.push(T(n.x + 10, n.y + 22 + i * 17, l, { a: 'start', s: 12, f: '#3b2f05' })); });
    return o.join('\n');
  }
  function build(spec, uid) {
    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + spec.w + ' ' + spec.h + '" width="' + spec.w + '" height="' + spec.h + '" role="img" aria-label="' + esc(spec.title || 'UML package diagram') + '">');
    out.push('<defs><marker id="' + uid + '-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="#1e293b" stroke-width="1.6"/></marker></defs>');
    out.push('<rect width="' + spec.w + '" height="' + spec.h + '" fill="#ffffff"/>');
    spec.items.forEach(function (it) {
      if (it.t === 'pkg') out.push(pkg(it)); else if (it.t === 'note') out.push(note(it));
    });
    spec.items.forEach(function (it) { if (it.t === 'dep') out.push(dep(it, uid)); });
    out.push('</svg>');
    return out.join('\n');
  }

  var P = function (x, y, w, h, name, c, o) { var r = { t: 'pkg', x: x, y: y, w: w, h: h, name: name, c: c }; for (var k in (o || {})) r[k] = o[k]; return r; };
  var D = function (pts, label, lx, ly, a) { return { t: 'dep', pts: pts, label: label, lx: lx, ly: ly, a: a }; };
  var N = function (x, y, w, h, lines) { return { t: 'note', x: x, y: y, w: w, h: h, lines: lines }; };

  var SPECS = {
    /* ---------- THEORY ---------- */
    'pkg-notation': { w: 700, h: 190, title: 'Package notation', items: [
      P(30, 30, 170, 90, 'Orders', 'ui'),
      P(250, 30, 190, 120, 'Orders', 'ui', { tabName: 1, lines: ['+ Order', '+ Invoice', '- PriceCalculator'] }),
      P(490, 30, 180, 90, 'persistence', 'data', { stereo: 'layer' }),
      N(30, 135, 190, 40, ['Name inside the body']),
      N(250, 160, 190, 24, ['Members listed, with visibility'].slice(0, 1))
    ].filter(function (i) { return i.t !== 'note' || i.y !== 160; }) },
    'pkg-nested': { w: 560, h: 290, title: 'Nested packages', items: [
      P(20, 20, 520, 250, 'shop', 'plain', { box: 1 }),
      P(50, 74, 190, 70, 'cart', 'ui'),
      P(270, 74, 240, 170, 'catalog', 'biz', { box: 1 }),
      P(295, 126, 190, 70, 'search', 'biz'),
      N(50, 175, 190, 60, ['Fully qualified names:', 'shop::cart', 'shop::catalog::search'])
    ] },
    'pkg-relations': { w: 780, h: 400, title: 'Package dependency kinds', items: [
      P(30, 20, 150, 60, 'Checkout', 'ui'), P(300, 20, 150, 60, 'Pricing', 'biz'),
      D([[180, 50], [300, 50]], '', 0, 0), N(490, 20, 270, 60, ['Plain dependency: Checkout needs', 'Pricing; change Pricing, re-check', 'Checkout.']),
      P(30, 110, 150, 60, 'Web', 'ui'), P(300, 110, 150, 60, 'Services', 'biz'),
      D([[180, 140], [300, 140]], '«import»', 240, 133), N(490, 110, 270, 60, ['Public import: Services\' public names', 'enter Web\'s namespace, and are', 're-exported to Web\'s importers.']),
      P(30, 200, 150, 60, 'Reports', 'ui'), P(300, 200, 150, 60, 'SalesData', 'data'),
      D([[180, 230], [300, 230]], '«access»', 240, 223), N(490, 200, 270, 60, ['Private import (access): names are', 'usable inside Reports only; they', 'are not re-exported.']),
      P(30, 290, 150, 60, 'Extended', 'dom'), P(300, 290, 150, 60, 'Base', 'dom'),
      D([[180, 320], [300, 320]], '«merge»', 240, 313), N(490, 290, 270, 70, ['Merge: same-named classifiers of', 'Base are combined into Extended', '(used mostly in meta-modelling).'])
    ] },
    'pkg-layers': { w: 660, h: 340, title: 'Layered packages', items: [
      P(100, 20, 230, 70, 'Presentation', 'ui', { lines: ['views, controllers'] }),
      P(100, 130, 230, 70, 'Business', 'biz', { lines: ['services, rules'] }),
      P(100, 240, 230, 70, 'Data Access', 'data', { lines: ['repositories'] }),
      D([[215, 90], [215, 130]], '', 0, 0), D([[215, 200], [215, 240]], '', 0, 0),
      N(380, 125, 260, 80, ['Dependencies point DOWN only.', 'Business must never depend on', 'Presentation (no upward arrows).'])
    ] },

    /* ---------- DIAGRAM TAB ---------- */
    'pkg-basic': { w: 780, h: 270, title: 'Address book application packages', items: [
      P(30, 30, 210, 130, 'view', 'ui', { lines: ['ContactListWindow', 'ContactForm'] }),
      P(285, 30, 210, 130, 'control', 'biz', { lines: ['ContactController'] }),
      P(540, 30, 210, 130, 'model', 'dom', { lines: ['Contact', 'AddressBook'] }),
      D([[240, 95], [285, 95]], '', 0, 0), D([[495, 95], [540, 95]], '', 0, 0),
      D([[135, 160], [135, 230], [645, 230], [645, 160]], '', 0, 0),
      N(300, 190, 190, 52, ['view → model: direct reads', 'of data for display'])
    ].filter(function (i) { return i.t !== 'note'; }) },
    'pkg-3tier': { w: 700, h: 560, title: 'Three-tier architecture', items: [
      P(60, 20, 580, 130, 'Presentation Layer', 'ui', { box: 1, stereo: 'layer' }),
      P(90, 72, 240, 60, 'web.views', 'ui', { lines: ['pages, templates'] }),
      P(370, 72, 240, 60, 'web.controllers', 'ui', { lines: ['REST controllers'] }),
      P(60, 210, 580, 130, 'Business Layer', 'biz', { box: 1, stereo: 'layer' }),
      P(90, 262, 240, 60, 'services', 'biz', { lines: ['OrderService, UserService'] }),
      P(370, 262, 240, 60, 'domain', 'dom', { lines: ['Order, User, Money'] }),
      P(60, 400, 580, 130, 'Data Access Layer', 'data', { box: 1, stereo: 'layer' }),
      P(90, 452, 240, 60, 'repositories', 'data', { lines: ['OrderRepository'] }),
      P(370, 452, 240, 60, 'persistence', 'data', { lines: ['SQL mappings, DB config'] }),
      D([[350, 150], [350, 210]], '«import»', 362, 185, 'start'),
      D([[350, 340], [350, 400]], '«import»', 362, 375, 'start'),
      D([[330, 292], [370, 292]], '', 0, 0),
      D([[330, 482], [370, 482]], '', 0, 0)
    ] },
    'pkg-ecom': { w: 900, h: 690, title: 'E-commerce application architecture', items: [
      P(40, 20, 560, 130, 'Presentation', 'ui', { box: 1, stereo: 'layer' }),
      P(70, 72, 240, 60, 'storefront', 'ui', { lines: ['customer web UI'] }),
      P(330, 72, 240, 60, 'admin', 'ui', { lines: ['back-office UI'] }),
      P(660, 20, 210, 110, 'common', 'sec', { lines: ['util, config, security'] }),
      P(40, 210, 560, 170, 'Application', 'biz', { box: 1, stereo: 'layer' }),
      P(70, 262, 150, 100, 'ordering', 'biz', { lines: ['checkout', 'order workflow'] }),
      P(245, 262, 150, 100, 'catalog', 'biz', { lines: ['search', 'product browse'] }),
      P(420, 262, 150, 100, 'payment', 'biz', { lines: ['payment use cases'] }),
      P(40, 440, 560, 130, 'Domain', 'dom', { box: 1, stereo: 'layer' }),
      P(70, 492, 240, 60, 'model', 'dom', { lines: ['Order, Product, Customer'] }),
      P(330, 492, 240, 60, 'ports', 'dom', { lines: ['repository interfaces'] }),
      P(660, 210, 210, 330, 'Infrastructure', 'infra', { box: 1, stereo: 'layer' }),
      P(680, 262, 170, 70, 'persistence', 'infra', { lines: ['SQL repositories'] }),
      P(680, 352, 170, 70, 'gateway', 'infra', { lines: ['payment adapter'] }),
      P(680, 442, 170, 70, 'messaging', 'infra', { lines: ['email, events'] }),
      P(660, 595, 210, 70, 'Payment Provider', 'ext', { stereo: 'external', lines: [] }),
      D([[320, 150], [320, 210]], '«import»', 332, 185, 'start'),
      D([[320, 380], [320, 440]], '«import»', 332, 415, 'start'),
      D([[660, 500], [600, 500]], '«import»', 630, 492),
      D([[600, 85], [660, 85]], '«access»', 630, 76),
      D([[765, 540], [765, 595]], '«use»', 777, 572, 'start')
    ] },

    /* ---------- REAL WORLD ---------- */
    'pkg-bank': { w: 840, h: 520, title: 'Banking application', items: [
      P(30, 20, 580, 130, 'Channels', 'ui', { box: 1, stereo: 'layer' }),
      P(60, 72, 250, 60, 'web.banking', 'ui', { lines: ['internet banking UI'] }),
      P(330, 72, 250, 60, 'mobile.api', 'ui', { lines: ['mobile REST API'] }),
      P(30, 210, 580, 130, 'Services', 'biz', { box: 1, stereo: 'layer' }),
      P(60, 262, 160, 60, 'accounts', 'biz', { lines: ['balances, statements'] }),
      P(235, 262, 160, 60, 'payments', 'biz', { lines: ['transfers, bills'] }),
      P(410, 262, 160, 60, 'loans', 'biz', { lines: ['applications'] }),
      P(30, 400, 580, 90, 'domain', 'dom', { lines: ['Account, Customer, Transaction, Money'] }),
      P(660, 20, 160, 190, 'security', 'sec', { lines: ['authentication', 'authorisation', 'audit trail'] }),
      P(660, 290, 160, 200, 'integration', 'infra', { lines: ['core-banking adapter', 'card-network adapter', 'SWIFT gateway'] }),
      D([[320, 150], [320, 210]], '«import»', 332, 185, 'start'),
      D([[320, 340], [320, 400]], '«import»', 332, 375, 'start'),
      D([[610, 85], [660, 85]], '«access»', 635, 76),
      D([[610, 255], [635, 255], [635, 195], [660, 195]], '«access»', 622, 270, 'end'),
      D([[610, 320], [660, 320]], '«use»', 635, 312),
      D([[660, 450], [610, 450]], '«import»', 635, 442)
    ] },
    'pkg-shop-modules': { w: 820, h: 500, title: 'E-commerce platform modules', items: [
      P(30, 30, 200, 110, 'catalog', 'biz', { lines: ['Product, Category', 'search'] }),
      P(310, 30, 200, 110, 'ordering', 'biz', { lines: ['Cart, Order', 'OrderItem'] }),
      P(590, 30, 200, 110, 'payment', 'biz', { lines: ['PaymentService', 'Refund'] }),
      P(30, 250, 200, 110, 'identity', 'ui', { lines: ['Customer, Address', 'login'] }),
      P(590, 250, 200, 110, 'shipping', 'infra', { lines: ['Shipment, Carrier'] }),
      P(310, 410, 200, 70, 'kernel', 'dom', { lines: ['Money, Events, Ids'] }),
      D([[310, 85], [230, 85]], '«import»', 270, 76),
      D([[510, 85], [590, 85]], '«import»', 550, 76),
      D([[350, 140], [350, 215], [130, 215], [130, 250]], '«import»', 240, 208),
      D([[690, 250], [690, 180], [470, 180], [470, 140]], '«import»', 580, 173),
      D([[130, 360], [130, 445], [310, 445]], '«access»', 215, 438),
      D([[690, 360], [690, 445], [510, 445]], '«access»', 605, 438)
    ] },
    'pkg-university': { w: 800, h: 500, title: 'University management system', items: [
      P(30, 20, 740, 130, 'Portals', 'ui', { box: 1, stereo: 'layer' }),
      P(60, 72, 200, 60, 'student.portal', 'ui', { lines: ['register, grades'] }),
      P(290, 72, 200, 60, 'faculty.portal', 'ui', { lines: ['rosters, grading'] }),
      P(520, 72, 220, 60, 'admin.portal', 'ui', { lines: ['setup, reports'] }),
      P(30, 210, 480, 170, 'Academic', 'biz', { box: 1, stereo: 'subsystem' }),
      P(55, 262, 140, 100, 'enrollment', 'biz', { lines: ['sections', 'registration'] }),
      P(205, 262, 140, 100, 'courses', 'biz', { lines: ['catalog', 'prerequisites'] }),
      P(355, 262, 135, 100, 'grading', 'biz', { lines: ['marks', 'transcripts'] }),
      P(560, 210, 210, 70, 'people', 'dom', { lines: ['students, faculty'] }),
      P(560, 310, 210, 70, 'finance', 'sec', { lines: ['tuition, billing'] }),
      P(30, 430, 740, 60, 'persistence', 'data', { lines: ['database access'] }),
      D([[270, 150], [270, 210]], '«import»', 282, 185, 'start'),
      D([[665, 150], [665, 210]], '«import»', 677, 185, 'start'),
      D([[510, 245], [560, 245]], '', 0, 0),
      D([[510, 345], [560, 345]], '«use»', 535, 337),
      D([[270, 380], [270, 430]], '', 0, 0),
      D([[665, 380], [665, 430]], '', 0, 0)
    ] },
    'pkg-hospital': { w: 820, h: 500, title: 'Hospital management system', items: [
      P(30, 20, 580, 130, 'Presentation', 'ui', { box: 1, stereo: 'layer' }),
      P(60, 72, 250, 60, 'patient.portal', 'ui', { lines: ['book, view results'] }),
      P(330, 72, 250, 60, 'clinician.app', 'ui', { lines: ['charts, orders'] }),
      P(30, 210, 580, 170, 'Clinical', 'biz', { box: 1, stereo: 'subsystem' }),
      P(50, 262, 120, 100, 'appointments', 'biz', { lines: ['scheduling'] }),
      P(180, 262, 120, 100, 'records', 'dom', { lines: ['patient charts'] }),
      P(310, 262, 120, 100, 'pharmacy', 'biz', { lines: ['prescriptions'] }),
      P(440, 262, 150, 100, 'laboratory', 'biz', { lines: ['tests, results'] }),
      P(660, 20, 140, 130, 'interop', 'infra', { lines: ['HL7 / FHIR', 'adapters'] }),
      P(660, 210, 140, 170, 'administration', 'sec', { lines: ['billing', 'insurance', 'staffing'] }),
      P(30, 430, 770, 60, 'datastore', 'data', { lines: ['patient database, document store'] }),
      D([[320, 150], [320, 210]], '«import»', 332, 185, 'start'),
      D([[610, 295], [660, 295]], '', 0, 0),
      D([[610, 230], [635, 230], [635, 100], [660, 100]], '«use»', 622, 215, 'end'),
      D([[320, 380], [320, 430]], '', 0, 0),
      D([[730, 380], [730, 430]], '', 0, 0)
    ] },
    'pkg-enterprise': { w: 830, h: 560, title: 'Enterprise web application', items: [
      P(30, 20, 430, 90, 'web', 'ui', { lines: ['controllers, filters, views'] }),
      P(30, 160, 430, 90, 'service', 'biz', { lines: ['business services, validators'] }),
      P(30, 300, 430, 90, 'domain', 'dom', { lines: ['entities, value objects, repository interfaces'] }),
      P(30, 440, 430, 90, 'repository', 'data', { lines: ['JPA / SQL implementations'] }),
      P(540, 20, 250, 90, 'common', 'sec', { lines: ['util, config, security'] }),
      P(540, 160, 250, 90, 'integration', 'infra', { lines: ['REST clients, message consumers'] }),
      P(540, 300, 250, 90, 'External Systems', 'ext', { stereo: 'external', lines: ['CRM, ERP, e-mail'] }),
      D([[245, 110], [245, 160]], '«import»', 257, 141, 'start'),
      D([[245, 250], [245, 300]], '«import»', 257, 281, 'start'),
      D([[245, 440], [245, 390]], '«import»', 257, 421, 'start'),
      D([[460, 65], [540, 65]], '«access»', 500, 56),
      D([[460, 205], [540, 205]], '«use»', 500, 196),
      D([[665, 250], [665, 300]], '«use»', 677, 280, 'start')
    ] }
  };
  w.UMLPackage = { build: build, specs: SPECS };
})(window);
