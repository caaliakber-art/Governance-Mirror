/**
 * Governance Mirror: Google Sheet back end.
 *
 * What this does
 *  1. Holds the statements, areas, bands and settings in this Sheet, so you edit them here.
 *  2. Serves them to the web page (the page reads them each time it opens).
 *  3. Saves each founder's name and area scores in the Responses tab.
 *  4. Serves the class results to the class radar page.
 *
 * First time only: choose the function "setup" in the toolbar and press Run.
 * It creates the tabs and fills them with the founders v2 content. Running it
 * again later never overwrites tabs that already have content.
 */

var DEFAULTS = {
  "settings": {
    "title": "Governance Mirror",
    "subtitle": "A governance health check for founders, from idea stage onwards.",
    "programme": "MILES GRC · Live Class 1",
    "session": "LC1",
    "scale": "Never, Rarely, Sometimes, Frequently, Always",
    "allowSubmitAfterPart1": "Y",
    "intro": "Read each statement and tap what best describes how you actually work today. There are no right or wrong answers. Still at idea stage? Answer for how you handle these things right now: a side project, freelance work, a family business you help with, or your own money.",
    "insightNote": "This is a reading of your own answers, meant to start a conversation, not a verdict. A statement may not fit your venture, or you may read it differently. If so, bring it up in class."
  },
  "areas": [
    {
      "code": "A",
      "name": "Books & Numbers",
      "lowMeans": "You know your numbers only roughly, so pricing and cash decisions rest on guesswork.",
      "oneStep": "Pick one notebook, app or sheet and log every rupee in and out for the next 30 days.",
      "whoToCall": "A CA or a finance-minded mentor.",
      "means": "Knowing your real numbers: what you spend, what each sale really earns, and how much cash is left, kept apart from personal money."
    },
    {
      "code": "B",
      "name": "Controls & Approvals",
      "lowMeans": "Money and access move on trust alone. One mistake or one bad actor goes unnoticed.",
      "oneStep": "Set a rupee limit above which a second person checks every payment, and write it down.",
      "whoToCall": "A CA or an experienced operator.",
      "means": "A simple second check before money or account access leaves the venture, even with people you trust."
    },
    {
      "code": "C",
      "name": "Licences & Compliance",
      "lowMeans": "You may be trading without a registration you need, or relying on someone you have not checked.",
      "oneStep": "List every registration your business needs, with its renewal date and one owner.",
      "whoToCall": "A CA or company secretary, and your sector regulator's website.",
      "means": "Knowing which registrations and filings your business needs, and checking they are actually done."
    },
    {
      "code": "D",
      "name": "Data & Digital",
      "lowMeans": "Customer data and business know-how sit in places you do not control.",
      "oneStep": "Move customer lists and key files into one venture-owned drive, and turn on two-step login everywhere.",
      "whoToCall": "A data protection or IT adviser.",
      "means": "Keeping customer data, designs, recipes, code and logins somewhere the venture controls, and keeping them safe."
    },
    {
      "code": "E",
      "name": "Family & Friends Money",
      "lowMeans": "Family and friend money is blurring into business money, which causes disputes and tax trouble later.",
      "oneStep": "Write one page on every rupee family or friends have put in: loan, gift or share, and on what terms.",
      "whoToCall": "A CA, and a lawyer for anything involving shares.",
      "means": "Treating money from family and friends as business money with clear terms, and keeping it apart from personal spending."
    },
    {
      "code": "F",
      "name": "Risk & Fraud",
      "lowMeans": "You will meet risks as surprises instead of as items you were already watching.",
      "oneStep": "Write your top five 'this could sink us' risks and one early warning sign for each.",
      "whoToCall": "A mentor who has run a business in your sector.",
      "means": "Knowing what could hurt or shut down the venture before it happens, and not depending on one person."
    },
    {
      "code": "G",
      "name": "Co-founders & Decisions",
      "lowMeans": "Big decisions depend on mood and friendship rather than an agreed way of deciding.",
      "oneStep": "Write down who decides what among the founders, and book one outside review a quarter.",
      "whoToCall": "A lawyer for the founders' agreement; a mentor for the review.",
      "means": "Agreeing in writing who owns what and who decides what, and letting someone outside ask hard questions."
    },
    {
      "code": "H",
      "name": "Proof & Readiness",
      "lowMeans": "Each bank, investor or grant request will turn into a scramble, and it shows.",
      "oneStep": "Create one folder with your agreements, registrations and last six months of statements.",
      "whoToCall": "A CA, or your incubator's programme manager.",
      "means": "Being able to show your paperwork quickly when a bank, investor, incubator or customer asks for it."
    }
  ],
  "bands": [
    {
      "from": 4,
      "to": 5,
      "name": "Blind spot",
      "meaning": "You have not started on this. It is a blind spot today."
    },
    {
      "from": 6,
      "to": 10,
      "name": "Patchy",
      "meaning": "It happens sometimes, mostly when someone asks. Patchy, not yet reliable."
    },
    {
      "from": 11,
      "to": 14,
      "name": "Building",
      "meaning": "The basics are in place but depend on you remembering."
    },
    {
      "from": 15,
      "to": 17,
      "name": "Habit",
      "meaning": "It is a habit that runs most of the time."
    },
    {
      "from": 18,
      "to": 20,
      "name": "Moat",
      "meaning": "It runs without you. Investors and partners will notice. This is a moat."
    }
  ],
  "questions": [
    {
      "no": 1,
      "area": "A",
      "text": "For any month, I can show what the venture spent, separately from my personal or household spending.",
      "reverse": false,
      "part": 1,
      "why": "If venture and household spending are mixed, you cannot tell whether the business makes money."
    },
    {
      "no": 2,
      "area": "G",
      "text": "Who owns what, and who decides what, between the founders is written down and signed, not just agreed in conversation.",
      "reverse": false,
      "part": 1,
      "why": "Most co-founder fights start with an unwritten understanding about shares or roles."
    },
    {
      "no": 3,
      "area": "C",
      "text": "I know which registrations my business needs (for example GST, FSSAI for food, BIS for toys, a trade licence) before I start selling.",
      "reverse": false,
      "part": 1,
      "why": "Selling without a required registration can mean penalties, a forced shutdown or a blocked marketplace account."
    },
    {
      "no": 4,
      "area": "E",
      "text": "Money that family or friends put into the venture is on a handshake: nothing in writing says whether it is a loan, a gift or a share.",
      "reverse": true,
      "part": 1,
      "why": "Later, nobody agrees whether that money is a loan, a gift or a share. Relationships and tax both suffer."
    },
    {
      "no": 5,
      "area": "F",
      "text": "If one person, including me, were unavailable for a month, the venture would stall because the know-how is only in their head.",
      "reverse": true,
      "part": 1,
      "why": "If one person falls ill or leaves, everything stops. Writing things down protects the venture."
    },
    {
      "no": 6,
      "area": "D",
      "text": "Customer lists, designs, recipes or code sit on personal phones, personal email or WhatsApp groups, not in a place the venture controls.",
      "reverse": true,
      "part": 1,
      "why": "If the phone is lost or a person leaves, the venture loses its customers and know-how."
    },
    {
      "no": 7,
      "area": "B",
      "text": "Any payment above a limit I have fixed is checked by a second person before it goes, even if that person is my co-founder or a family member.",
      "reverse": false,
      "part": 1,
      "why": "A second look catches honest mistakes and fraud before the money is gone."
    },
    {
      "no": 8,
      "area": "H",
      "text": "Agreements with co-founders, suppliers, freelancers and customers are in one place where I can find any of them in minutes.",
      "reverse": false,
      "part": 1,
      "why": "When there is a dispute, you need the agreement in hand, not in someone's memory."
    },
    {
      "no": 9,
      "area": "A",
      "text": "I work out my real numbers (cost per piece, margin, cash left) only when someone asks me for them.",
      "reverse": true,
      "part": 1,
      "why": "Numbers worked out only when asked mean pricing and cash decisions rest on guesswork."
    },
    {
      "no": 10,
      "area": "C",
      "text": "I assume my CA, consultant or selling platform is handling compliance, without checking what has actually been filed.",
      "reverse": true,
      "part": 1,
      "why": "The legal responsibility stays with you, even when someone else does the filing."
    },
    {
      "no": 11,
      "area": "E",
      "text": "I pay business costs from personal money, or personal costs from business money, and plan to settle it later.",
      "reverse": true,
      "part": 1,
      "why": "Mixing the two hides the true cost of the business and creates tax and trust problems."
    },
    {
      "no": 12,
      "area": "G",
      "text": "Someone outside the venture (a mentor, CA or experienced founder) looks at my numbers and plans and asks me hard questions.",
      "reverse": false,
      "part": 1,
      "why": "An outside view spots blind spots before an investor or a bank does."
    },
    {
      "no": 13,
      "area": "D",
      "text": "Before I collect a customer's phone number, address or other details, I tell them what I will use them for.",
      "reverse": false,
      "part": 1,
      "why": "Customers trust you more, and data protection law expects it."
    },
    {
      "no": 14,
      "area": "F",
      "text": "When a supplier or customer says their bank details have changed, I confirm by calling a number I already have before paying.",
      "reverse": false,
      "part": 1,
      "why": "Fake 'bank details changed' messages are one of the most common frauds on small businesses."
    },
    {
      "no": 15,
      "area": "B",
      "text": "I relax my own rules for people I trust, like a long-time fabric supplier, a relative's shop or a friend helping out.",
      "reverse": true,
      "part": 1,
      "why": "Most frauds on small businesses come from people who are trusted, not strangers."
    },
    {
      "no": 16,
      "area": "H",
      "text": "Pulling together documents for a bank loan, investor, incubator or government scheme takes days of chasing invoices and agreements.",
      "reverse": true,
      "part": 1,
      "why": "Slow paperwork delays loans and funding, and makes the venture look unready."
    },
    {
      "no": 17,
      "area": "B",
      "text": "When someone stops working with me (a freelancer, intern or co-founder), I remove their access to bank, payment, marketplace and social media accounts the same week.",
      "reverse": false,
      "part": 2,
      "why": "Old access left open is an easy route for misuse, even by someone who meant no harm."
    },
    {
      "no": 18,
      "area": "E",
      "text": "When I buy from, hire or rent from a relative or friend, I check the price against at least one outside option.",
      "reverse": false,
      "part": 2,
      "why": "A good deal for a relative can quietly be a bad deal for the venture."
    },
    {
      "no": 19,
      "area": "A",
      "text": "I record every business expense within a week, including small cash and UPI payments like packaging, courier or ad spend.",
      "reverse": false,
      "part": 2,
      "why": "Small expenses add up and quietly eat the margin if they are not recorded."
    },
    {
      "no": 20,
      "area": "D",
      "text": "My team and I paste customer or business data into AI tools and free apps, each deciding for ourselves.",
      "reverse": true,
      "part": 2,
      "why": "Customer data pasted into free tools can leak, and you lose control of it."
    },
    {
      "no": 21,
      "area": "G",
      "text": "When we review the venture, it is a routine catch-up. Hard disagreements are avoided rather than raised and settled.",
      "reverse": true,
      "part": 2,
      "why": "Disagreements that are not raised grow into bigger fights later."
    },
    {
      "no": 22,
      "area": "C",
      "text": "One named person (me or someone else) tracks every filing and renewal date.",
      "reverse": false,
      "part": 2,
      "why": "Missed deadlines bring penalties, and nobody notices if nobody owns the dates."
    },
    {
      "no": 23,
      "area": "F",
      "text": "I keep a short list of what could shut my venture down (a key supplier, a platform blocking my account, a food safety complaint, a key person leaving) and look at it when something changes.",
      "reverse": false,
      "part": 2,
      "why": "A short list of what could sink you means fewer surprises."
    },
    {
      "no": 24,
      "area": "H",
      "text": "How we buy, make, sell and collect money is written down well enough that a new person could follow it.",
      "reverse": false,
      "part": 2,
      "why": "Written steps let the venture grow and let someone else help without you being there."
    },
    {
      "no": 25,
      "area": "E",
      "text": "When a deal involves me, my family or my other business, I write it down and tell my co-founder, mentor or investor.",
      "reverse": false,
      "part": 2,
      "why": "Deals with yourself or your family look unfair to others unless they are open."
    },
    {
      "no": 26,
      "area": "A",
      "text": "Before I fix a price, I add up the full cost: materials, my own time, packaging, delivery and platform or aggregator fees.",
      "reverse": false,
      "part": 2,
      "why": "Pricing without the full cost can mean losing money on every sale."
    },
    {
      "no": 27,
      "area": "F",
      "text": "I think about risk only when preparing a pitch or an application, not when something actually changes.",
      "reverse": true,
      "part": 2,
      "why": "Risks change when the business changes, not when you write a pitch."
    },
    {
      "no": 28,
      "area": "D",
      "text": "Our key accounts (bank, payment gateway, marketplace, Instagram) have OTP or two-step login on, and passwords are never sent over chat.",
      "reverse": false,
      "part": 2,
      "why": "Most account takeovers happen through weak or shared passwords."
    },
    {
      "no": 29,
      "area": "H",
      "text": "When a mentor, investor or customer points out a gap, I fix it and tell them, rather than waiting for them to raise it again.",
      "reverse": false,
      "part": 2,
      "why": "Fixing gaps quickly and saying so builds trust with mentors, investors and customers."
    },
    {
      "no": 30,
      "area": "C",
      "text": "I learn about a new rule for my sector only after a customer, competitor or officer brings it up.",
      "reverse": true,
      "part": 2,
      "why": "Learning about a rule late can mean fines or stopping sales."
    },
    {
      "no": 31,
      "area": "G",
      "text": "People who work with me can question my decisions, or raise a concern about me, without fearing what happens next.",
      "reverse": false,
      "part": 2,
      "why": "If people cannot question you, you hear about problems only when it is too late."
    },
    {
      "no": 32,
      "area": "B",
      "text": "Before paying a supplier, I match what I ordered, what arrived and what I was billed.",
      "reverse": false,
      "part": 2,
      "why": "Matching order, delivery and bill stops paying twice or paying for goods that never came."
    }
  ]
};

var TABS = {
  questions: ['No', 'Area', 'Statement', 'Reverse (Y or N)', 'Part (1 or 2)', 'Why it matters (shown when this pulls a score down)'],
  areas: ['Code', 'Area name', 'A low score usually means', 'One step this week', 'Who to call', 'What the area means (plain words)'],
  bands: ['From', 'To', 'Band name', 'What it means'],
  settings: ['Setting', 'Value', 'What it does'],
  responses: ['Timestamp', 'Session', 'Name', 'Statements answered', 'Statements in full set']
};

var SETTING_ROWS = [
  ['title', 'Page title shown to founders.'],
  ['subtitle', 'One line under the title.'],
  ['programme', 'Small text at the top right of the page.'],
  ['intro', 'Instructions shown above the Start button.'],
  ['scale', 'Answer options in order, lowest first, separated by commas. 5 options scores 1 to 5.'],
  ['allowSubmitAfterPart1', 'Y lets founders submit after Part 1 (scores scale to 20). N makes them finish all statements.'],
  ['insightNote', 'Disclaimer shown above the area-by-area results.'],
  ['session', 'Label saved with every response, for example LC1. Change it before a new class so the class radar starts fresh (for example LC6 for the rerun).']
];

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var q = tab_(ss, 'Questions', TABS.questions, DEFAULTS.questions.map(function (x) {
    return [x.no, x.area, x.text, x.reverse ? 'Y' : 'N', x.part, x.why || ''];
  }));
  tab_(ss, 'Areas', TABS.areas, DEFAULTS.areas.map(function (a) {
    return [a.code, a.name, a.lowMeans, a.oneStep, a.whoToCall, a.means || ''];
  }));
  tab_(ss, 'Bands', TABS.bands, DEFAULTS.bands.map(function (b) { return [b.from, b.to, b.name, b.meaning]; }));
  tab_(ss, 'Settings', TABS.settings, SETTING_ROWS.map(function (r) { return [r[0], DEFAULTS.settings[r[0]], r[1]]; }));
  var codes = DEFAULTS.areas.map(function (a) { return a.code; });
  tab_(ss, 'Responses', TABS.responses.concat(codes).concat(['Answers (statement:score)']), []);

  // Helpful drop downs on the Questions tab
  var areasRange = ss.getSheetByName('Areas').getRange('A2:A50');
  q.getRange('B2:B200').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(areasRange, true).build());
  q.getRange('D2:D200').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Y', 'N'], true).build());
  q.getRange('E2:E200').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['1', '2'], true).build());
  q.setColumnWidth(3, 520); q.setColumnWidth(6, 420); q.getRange('C:F').setWrap(true);
  var first = ss.getSheets()[0];
  if (first.getName() !== 'Questions' && first.getLastRow() === 0) ss.deleteSheet(first);
}

function tab_(ss, name, header, rows) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() > 1) return sh; // already has content: leave it alone
  sh.clear();
  sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold').setBackground('#084C61').setFontColor('#FFFFFF');
  if (rows.length) sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  sh.setFrozenRows(1);
  return sh;
}

function rows_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues()
    .filter(function (r) { return r.join('').toString().trim() !== ''; });
}

function readConfig_() {
  var settings = {};
  rows_('Settings').forEach(function (r) { if (r[0]) settings[String(r[0]).trim()] = String(r[1]); });
  return {
    settings: settings,
    areas: rows_('Areas').map(function (r) { return { code: r[0], name: r[1], lowMeans: r[2], oneStep: r[3], whoToCall: r[4], means: r[5] }; }),
    bands: rows_('Bands').map(function (r) { return { from: r[0], to: r[1], name: r[2], meaning: r[3] }; }),
    questions: rows_('Questions').map(function (r) { return { no: r[0], area: r[1], text: r[2], reverse: r[3], part: r[4], why: r[5] }; })
  };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'results') return json_(results_(p.session));
  return json_(readConfig_());
}

function results_(session) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Responses');
  if (!sh || sh.getLastRow() < 2) return { ok: true, sessions: [], responses: [] };
  var data = sh.getDataRange().getValues(), head = data.shift(), sessions = {}, latest = {};
  data.forEach(function (r) {
    var s = String(r[1]); sessions[s] = true;
    if (session && session !== '*' && s !== String(session)) return;
    var scores = {};
    for (var c = 5; c < head.length; c++) {
      var code = String(head[c]);
      if (code.length <= 3 && r[c] !== '' && r[c] !== null) scores[code] = Number(r[c]);
    }
    // keep each founder's latest submission only
    latest[s + '|' + String(r[2]).trim().toLowerCase()] = { name: r[2], session: s, answered: r[3], total: r[4], scores: scores };
  });
  return { ok: true, sessions: Object.keys(sessions), responses: Object.keys(latest).map(function (k) { return latest[k]; }) };
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Responses');
    var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    // add a column for any new area code (if you added an area to the Areas tab)
    Object.keys(d.scores || {}).forEach(function (code) {
      if (head.indexOf(code) === -1) {
        var at = head.indexOf('Answers (statement:score)');
        sh.insertColumnBefore(at + 1); sh.getRange(1, at + 1).setValue(code);
        head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
      }
    });
    var row = head.map(function (h) {
      switch (h) {
        case 'Timestamp': return new Date();
        case 'Session': return String(d.session || '');
        case 'Name': return String(d.name || '').slice(0, 80);
        case 'Statements answered': return d.answered;
        case 'Statements in full set': return d.total;
        case 'Answers (statement:score)': return String(d.answers || '');
        default: var v = (d.scores || {})[h]; return v === null || v === undefined ? '' : v;
      }
    });
    sh.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
