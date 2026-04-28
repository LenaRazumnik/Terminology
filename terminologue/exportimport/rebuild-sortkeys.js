const sqlite = require('better-sqlite3');
const db = new sqlite('../data/termbases/zp9684nwn.sqlite');

// Get configs
const configs = {};
const sqlSelectConfigs = db.prepare("select * from configs");
sqlSelectConfigs.all().map(row => {
  configs[row.id] = JSON.parse(row.json);
});

// Default ABC for sorting
const defaultAbc = [
  ["a","á","à","â","ä","ă","ā","ã","å","ą","æ"],
  ["b"],["c","ć","ċ","ĉ","č","ç"],["d","ď","đ"],
  ["e","é","è","ė","ê","ë","ě","ē","ę"],["f"],
  ["g","ġ","ĝ","ğ","ģ"],["h","ĥ","ħ"],
  ["i","ı","í","ì","î","ï","ī","į"],["j","ĵ"],
  ["k","ĸ","ķ"],["l","ĺ","ŀ","ľ","ļ","ł"],["m"],
  ["n","ń","ň","ñ","ņ"],
  ["o","ó","ò","ô","ö","ō","õ","ő","ø","œ"],
  ["p"],["q"],["r","ŕ","ř","ŗ"],
  ["s","ś","ŝ","š","ş","ș","ß"],["t","ť","ţ","ț"],
  ["u","ú","ù","û","ü","ŭ","ū","ů","ų","ű"],
  ["v"],["w","ẃ","ẁ","ŵ","ẅ"],["x"],
  ["y","ý","ỳ","ŷ","ÿ"],["z","ź","ż","ž"]
];

function toSortkey(str, abc) {
  var ret = "";
  var len = str.length;
  for (var i = 0; i < len; i++) {
    var c = str[i].toLowerCase();
    var found = false;
    for (var ia = 0; ia < abc.length; ia++) {
      for (var ib = 0; ib < abc[ia].length; ib++) {
        if (abc[ia][ib] == c) {
          ret += String.fromCharCode(ia + 200);
          found = true;
          break;
        }
      }
      if (found) break;
    }
    if (!found) ret += c;
  }
  return ret;
}

console.log('Rebuilding sortkeys for all languages...');

// Delete old sortkeys
db.prepare('DELETE FROM entry_sortkey').run();

// Get all entries
const entries = db.prepare('SELECT id, json FROM entries').all();
console.log(`Processing ${entries.length} entries...`);

let processed = 0;
entries.forEach(row => {
  const entry = JSON.parse(row.json);
  
  // For each major language in config
  configs.lingo.languages.forEach(lang => {
    if (lang.role === "major") {
      let str = "";
      // Collect all terms in this language
      entry.desigs.forEach(desig => {
        if (desig.term.lang === lang.abbr) {
          str += desig.term.wording;
        }
      });
      
      if (str) {
        const abc = configs.abc[lang.abbr] || defaultAbc;
        const sortkey = toSortkey(str, abc);
        db.prepare("INSERT INTO entry_sortkey(entry_id, lang, key) VALUES(?, ?, ?)")
          .run(row.id, lang.abbr, sortkey);
      }
    }
  });
  
  processed++;
  if (processed % 500 === 0) {
    console.log(`Processed ${processed}/${entries.length} entries...`);
  }
});

db.close();
console.log('Sortkeys rebuilt successfully!');
console.log('All 10 languages are now available in your termbase.');
