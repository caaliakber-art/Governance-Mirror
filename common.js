/* Shared helpers for the Governance Mirror pages. No content lives here:
   statements, areas, bands and settings come from the Google Sheet (or questions.json). */
(function () {
  var GM = {};

  // Load the content. Google Sheet first (if connected), questions.json as the fallback.
  GM.loadConfig = function () {
    var url = window.GM_SCRIPT_URL;
    var local = function () {
      return fetch('questions.json', { cache: 'no-store' }).then(function (r) { return r.json(); })
        .then(function (c) { c._source = 'file'; return c; });
    };
    if (!url) return local().then(GM.normalise);
    return fetch(url + '?action=config&t=' + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (c) { if (!c || !c.questions || !c.questions.length) throw new Error('empty'); c._source = 'sheet'; return c; })
      .catch(function () { return local(); })
      .then(GM.normalise);
  };

  function yes(v) { return /^(y|yes|true|1)$/i.test(String(v == null ? '' : v).trim()); }

  // Tidy whatever came in, so small typing slips in the Sheet do not break the page.
  GM.normalise = function (c) {
    var s = c.settings || {};
    var scale = String(s.scale || 'Never, Rarely, Sometimes, Frequently, Always').split(',')
      .map(function (x) { return x.trim(); }).filter(Boolean);
    var areas = (c.areas || []).filter(function (a) { return a.code && a.name; }).map(function (a) {
      return { code: String(a.code).trim().toUpperCase(), name: String(a.name).trim(),
        lowMeans: a.lowMeans || '', oneStep: a.oneStep || '', whoToCall: a.whoToCall || '', means: a.means || '' };
    });
    var codes = areas.map(function (a) { return a.code; });
    var qs = (c.questions || []).filter(function (q) {
      return q.text && String(q.text).trim() && codes.indexOf(String(q.area).trim().toUpperCase()) > -1;
    }).map(function (q, i) {
      return { no: Number(q.no) || i + 1, area: String(q.area).trim().toUpperCase(), text: String(q.text).trim(),
        reverse: q.reverse === true || yes(q.reverse), part: Number(q.part) === 2 ? 2 : 1, why: q.why ? String(q.why).trim() : '' };
    }).sort(function (a, b) { return a.part - b.part || a.no - b.no; });
    var bands = (c.bands || []).map(function (b) {
      return { from: Number(b.from), to: Number(b.to), name: String(b.name || '').trim(), meaning: b.meaning || '' };
    }).filter(function (b) { return !isNaN(b.from) && b.name; }).sort(function (a, b) { return a.from - b.from; });
    return {
      source: c._source,
      title: s.title || 'Governance Mirror', subtitle: s.subtitle || '', programme: s.programme || '',
      session: String(s.session || '').trim(), intro: s.intro || '', insightNote: s.insightNote || '', adminPin: String(s.adminPin || 'GRC2026').trim(),
      minSeconds: s.minSecondsPerStatement === undefined || s.minSecondsPerStatement === '' ? 8 : Math.max(0, Number(s.minSecondsPerStatement) || 0),
      maxSeconds: s.maxSecondsPerStatement === undefined || s.maxSecondsPerStatement === '' ? 20 : Math.max(0, Number(s.maxSecondsPerStatement) || 0),
      allowSubmitAfterPart1: s.allowSubmitAfterPart1 == null ? true : yes(s.allowSubmitAfterPart1),
      scale: scale, areas: areas, bands: bands, questions: qs
    };
  };

  // Score one area out of 20 from whatever was answered. Part 1 only doubles naturally.
  GM.score = function (cfg, answers) {
    var n = cfg.scale.length, out = {};
    cfg.areas.forEach(function (a) {
      var vals = [];
      cfg.questions.forEach(function (q) {
        var v = answers[q.no];
        if (q.area === a.code && v) vals.push(q.reverse ? n + 1 - v : v);
      });
      if (!vals.length) { out[a.code] = null; return; }
      var avg = vals.reduce(function (s, v) { return s + v; }, 0) / vals.length;
      out[a.code] = Math.round(avg / n * 20);
    });
    return out;
  };

  GM.band = function (cfg, score) {
    if (score == null) return null;
    var hit = null;
    cfg.bands.forEach(function (b) { if (score >= b.from) hit = b; });
    return hit || cfg.bands[0] || null;
  };

  GM.esc = function (t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };

  // Radar as inline SVG. series: [{scores:{A:12,...}, cls:'me'|'avg'|'ghost'|'compare'}]
  GM.radar = function (cfg, series, opts) {
    opts = opts || {};
    var size = 400, cx = 200, cy = 200, R = 128, N = cfg.areas.length;
    var ang = function (i) { return -Math.PI / 2 + i * 2 * Math.PI / N; };
    var pt = function (i, v) { var r = R * Math.max(0, Math.min(20, v)) / 20; return [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))]; };
    var poly = function (v) { return cfg.areas.map(function (_, i) { return pt(i, v).join(','); }).join(' '); };
    var h = '<svg viewBox="-75 -22 550 448" class="radar" role="img" aria-label="Governance Mirror radar">';
    // band rings, faint fills from the outside in
    var edges = cfg.bands.map(function (b) { return b.to; }).filter(function (x) { return x <= 20; });
    edges.slice().reverse().forEach(function (e, k) {
      h += '<polygon points="' + poly(e) + '" class="ring ring' + (k % 2) + '"/>';
    });
    cfg.areas.forEach(function (a, i) {
      var p = pt(i, 20);
      h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" class="spoke"/>';
    });
    edges.forEach(function (e) {
      if (e >= 20) return;
      var a0 = -Math.PI / 2 + Math.PI / N, r = R * e / 20 * Math.cos(Math.PI / N);
      h += '<text x="' + (cx + r * Math.cos(a0)) + '" y="' + (cy + r * Math.sin(a0) + 3) + '" text-anchor="middle" class="tick">' + e + '</text>';
    });
    series.forEach(function (s) {
      var pts = cfg.areas.map(function (a, i) { var v = s.scores[a.code]; return pt(i, v == null ? 0 : v).join(','); }).join(' ');
      h += '<polygon points="' + pts + '" class="shape ' + s.cls + '"' + (s.op ? ' style="stroke-opacity:' + s.op + '"' : '') + '/>';
      if (s.cls !== 'ghost') cfg.areas.forEach(function (a, i) {
        var v = s.scores[a.code]; if (v == null) return; var p = pt(i, v);
        h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (opts.big ? 4.5 : 4) + '" class="dot ' + s.cls + '"/>';
      });
    });
    cfg.areas.forEach(function (a, i) {
      var c = Math.cos(ang(i)), p = pt(i, Math.abs(c) < 0.2 ? 22.5 : 21.5);
      var anchor = Math.abs(c) < 0.2 ? 'middle' : (c > 0 ? 'start' : 'end');
      var lead = series.filter(function (x) { return x.cls === 'avg' || x.cls === 'me'; })[0] || series[0], main = lead && lead.scores[a.code];
      var LH = 18, lines = GM.split(a.name), s = Math.sin(ang(i));
      var y0 = p[1] + (s < -0.5 ? -(lines.length - 1) * LH - (opts.showValues ? LH : 0) : (s > 0.5 ? 12 : 5 - (lines.length - 1) * LH / 2));
      lines.forEach(function (ln, k) {
        h += '<text x="' + p[0] + '" y="' + (y0 + k * LH) + '" text-anchor="' + anchor + '" class="lab">' + GM.esc(ln) + '</text>';
      });
      if (opts.showValues && main != null)
        h += '<text x="' + p[0] + '" y="' + (y0 + lines.length * LH) + '" text-anchor="' + anchor + '" class="val">' + main + ' / 20</text>';
    });
    return h + '</svg>';
  };

  // Break a long area name into at most two balanced lines for the radar.
  GM.split = function (name) {
    var w = String(name).split(' ');
    if (name.length <= 12 || w.length < 2) return [name];
    var best = 1, diff = 1e9;
    for (var k = 1; k < w.length; k++) {
      var d = Math.abs(w.slice(0, k).join(' ').length - w.slice(k).join(' ').length);
      if (d < diff) { diff = d; best = k; }
    }
    return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
  };

  // Save a radar as a PNG image (works on phones and laptops, no extra libraries).
  var RADAR_CSS = '.ring{stroke:#D5DEE0;stroke-width:1}.ring0{fill:#fff}.ring1{fill:#EEF3F4}.spoke{stroke:#D5DEE0}' +
    '.tick{font:11px Arial;fill:#8A9799}.lab{font:500 16px Arial;fill:#084C61}.val{font:700 16px Arial;fill:#ED8146}' +
    '.shape{stroke-width:2.5;stroke-linejoin:round}.shape.me,.shape.avg{fill:rgba(237,129,70,.22);stroke:#ED8146}' +
    '.shape.compare{fill:rgba(23,126,137,.12);stroke:#177E89;stroke-dasharray:6 4}.shape.ghost{fill:none;stroke:#177E89;stroke-width:1.2;stroke-opacity:.35}' +
    '.dot.me,.dot.avg{fill:#ED8146}.dot.compare{fill:#177E89}';

  // Turn an SVG string into a PNG blob, optionally stamping the Manipal logo at [x, y, h].
  GM.svgToPng = function (svg, W, H, logo) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = W; c.height = H;
        var g = c.getContext('2d'); g.drawImage(img, 0, 0);
        var done = function () { c.toBlob(function (b) { b ? resolve(b) : reject(new Error('no image')); }, 'image/png'); };
        if (!logo) return done();
        var L = new Image();
        L.onload = function () { g.drawImage(L, logo[0], logo[1], L.width * logo[2] / L.height, logo[2]); done(); };
        L.onerror = done;
        L.src = 'manipal-logo.png';
      };
      img.onerror = reject;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  };

  GM.saveBlob = function (blob, filename) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };

  // A 16:9 slide in the MILES GRC deck style: white, Manipal logo, teal eyebrow, navy title.
  GM.classSlide = function (cfg, series, avg, count, session, compareLabel) {
    var ghostNote = series.some(function (x) { return x.cls === 'ghost'; });
    var W = 1920, H = 1080, M = 110;
    var radar = GM.radar(cfg, series, { showValues: true }).replace('<svg ', '<svg x="40" y="250" width="1000" height="815" ');
    var o = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><style>' + RADAR_CSS + '</style>' +
      '<rect width="100%" height="100%" fill="#FFFFFF"/>' +
      '<text x="' + M + '" y="205" style="font:500 22px Arial;letter-spacing:4px;fill:#177E89">' + GM.esc(('Governance Mirror · ' + (session || 'Class')).toUpperCase()) + '</text>' +
      '<text x="' + M + '" y="262" style="font:700 52px Arial;fill:#084C61">The room’s mirror</text>' + radar;
    var ranked = cfg.areas.filter(function (x) { return avg[x.code] != null; }).sort(function (x, y) { return avg[x.code] - avg[y.code]; });
    var X = 1080, y = 330;
    var call = function (k, v, cx) {
      return '<rect x="' + cx + '" y="' + y + '" width="350" height="110" rx="14" fill="#FFFFFF" stroke="#D5DEE0" stroke-width="2"/>' +
        '<text x="' + (cx + 24) + '" y="' + (y + 40) + '" style="font:700 16px Arial;letter-spacing:3px;fill:#ED8146">' + k + '</text>' +
        '<text x="' + (cx + 24) + '" y="' + (y + 82) + '" style="font:500 26px Arial;fill:#084C61">' + GM.esc(v) + '</text>';
    };
    if (ranked.length) o += call('ROOM’S LOWEST', ranked[0].name, X) + call('ROOM’S HIGHEST', ranked[ranked.length - 1].name, X + 380);
    y += 170;
    cfg.areas.forEach(function (a) {
      var v = avg[a.code], b = GM.band(cfg, v == null ? null : Math.round(v));
      o += '<text x="' + X + '" y="' + y + '" style="font:500 24px Arial;fill:#222A2E">' + GM.esc(a.name) + '</text>' +
        '<text x="' + (X + 730) + '" y="' + y + '" text-anchor="end" style="font:700 24px Arial;fill:#084C61">' + (v == null ? 'n/a' : v.toFixed(1)) +
        '<tspan style="font:500 16px Arial;fill:#177E89">  ' + (b ? GM.esc(b.name.toUpperCase()) : '') + '</tspan></text>' +
        '<rect x="' + X + '" y="' + (y + 12) + '" width="730" height="8" rx="4" fill="#EEF3F4"/>' +
        '<rect x="' + X + '" y="' + (y + 12) + '" width="' + (v == null ? 0 : 730 * v / 20) + '" height="8" rx="4" fill="#177E89"/>';
      y += 58;
    });
    o += '<text x="' + M + '" y="' + (H - 40) + '" style="font:20px Arial;fill:#595959">' + count + ' founders · orange: class average out of 20' + (ghostNote ? ' · thin lines: each founder' : '') +
      (compareLabel ? ' · dashed line: ' + GM.esc(compareLabel) : '') + '</text></svg>';
    return GM.svgToPng(o, W, H, [M, 60, 90]);
  };

  GM.downloadPng = function (cfg, series, title, sub, rows, filename) {
    var W = 1080, H = 1350 + Math.max(0, rows.length - 8) * 56;
    var css = '.ring{stroke:#D5DEE0;stroke-width:1}.ring0{fill:#fff}.ring1{fill:#EEF3F4}.spoke{stroke:#D5DEE0}' +
      '.tick{font:11px Arial;fill:#8A9799}.lab{font:500 16px Arial;fill:#084C61}.val{font:700 16px Arial;fill:#ED8146}' +
      '.shape{stroke-width:2.5;stroke-linejoin:round}.shape.me,.shape.avg{fill:rgba(237,129,70,.22);stroke:#ED8146}' +
      '.shape.compare{fill:rgba(23,126,137,.12);stroke:#177E89;stroke-dasharray:6 4}.shape.ghost{fill:none;stroke:#177E89;stroke-width:1.2;stroke-opacity:.35}' +
      '.dot.me,.dot.avg{fill:#ED8146}.dot.compare{fill:#177E89}';
    var radar = GM.radar(cfg, series, { showValues: true }).replace('<svg ', '<svg x="40" y="190" width="1000" height="815" ');
    var o = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><style>' + css + '</style>' +
      '<rect width="100%" height="100%" fill="#F6F8F8"/><rect width="100%" height="10" fill="#ED8146"/>' +
      '<text x="60" y="80" style="font:700 18px Arial;letter-spacing:3px;fill:#ED8146">' + GM.esc((cfg.programme || 'MILES GRC').toUpperCase()) + '</text>' +
      '<text x="60" y="130" style="font:700 44px Arial;fill:#084C61">' + GM.esc(title) + '</text>' +
      '<text x="60" y="170" style="font:22px Arial;fill:#595959">' + GM.esc(sub) + '</text>' + radar;
    var y = 1040;
    rows.forEach(function (r) {
      o += '<text x="60" y="' + y + '" style="font:500 24px Arial;fill:#222A2E">' + GM.esc(r[0]) + '</text>' +
        '<text x="1020" y="' + y + '" text-anchor="end" style="font:700 24px Arial;fill:#084C61">' + GM.esc(r[1]) + '</text>';
      y += 36;
    });
    o += '<text x="60" y="' + (H - 30) + '" style="font:16px Arial;fill:#8A9799">For discussion and self-reflection only. Not an assessment or certification.</text></svg>';
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      c.getContext('2d').drawImage(img, 0, 0);
      c.toBlob(function (b) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = filename;
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      }, 'image/png');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o);
  };

  GM.store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  window.GM = GM;
})();
