const JSONFILE="/Users/lena.razumnik/Terminology/allegro_glossary_terminologue.json";
const SQLITEFILE="../data/termbases/zp9684nwn.sqlite";

const fs=require("fs");
const saver=require("./saver.js");

console.log("Starting import of Allegro Glossary...");
console.log(`Reading from: ${JSONFILE}`);
console.log(`Importing to: ${SQLITEFILE}`);

var configs={};
var metadata=[];
var db=saver.openDB(SQLITEFILE, configs, metadata);

const entries = JSON.parse(fs.readFileSync(JSONFILE));
console.log(`Total entries to import: ${entries.length}`);

entries.forEach((entry, entryCount) => {
  if (entryCount % 100 === 0) {
    console.log(`Importing entry ${entryCount}/${entries.length}...`);
  }
  saver.saveEntry(db, configs, metadata, entry);
});

db.close();
console.log("Import finished successfully!");
console.log(`Total entries imported: ${entries.length}`);
