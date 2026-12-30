const fs = require("node:fs");
const path = require("node:path");
const User = require("../models/User");
const Item = require("../models/Item");
const Claim = require("../models/Claim");

// Example reports, so the board isn't empty for someone trying the site. They
// show as "Sample" and belong to made-up people nobody can log in as.
const SAMPLE_DOMAIN = "samples.foundex.example"; // .example addresses can't exist
const DAY = 24 * 60 * 60 * 1000;

const isSampleEmail = (email = "") => email.endsWith(`@${SAMPLE_DOMAIN}`);

const PEOPLE = {
  priya: "Priya Nair", arjun: "Arjun Mehta", kabir: "Kabir Sethi", ananya: "Ananya Rao",
  rohan: "Rohan Das", meera: "Meera Iyer", zoya: "Zoya Khan", dev: "Dev Malhotra",
};

// The board shows the newest first, so the last ones here come first.
// [key, type, person, category, place, days ago, description, question, answer, photo]
const REPORTS = [
  ["keys-lost", "lost", "zoya", "Keys", "Girls Hostel", 1, "Room keys on a red ribbon with a small brass bell"],
  ["keys-found", "found", "dev", "Keys", "Main Gate", 2, "Bunch of keys with a pink bird keychain and a red tag", "What does the oldest key open?", "A hostel trunk", "keys"],
  ["idcard-found", "found", "ananya", "ID Card", "Admin Block", 1, "Student ID card in a clear holder with a red lanyard", "What is tucked behind the card?", "A bus pass"],
  ["charger-lost", "lost", "kabir", "Charger / Cable", "Block 4", 5, "Laptop charger, 65W USB-C, with blue tape on the cable"],
  ["bag-found", "found", "rohan", "Bag / Backpack", "Auditorium", 2, "Dark grey backpack with a black and red label, left in the back row", "What is in the front pocket?", "A pack of blue pens", "backpack"],
  ["book-lost", "lost", "meera", "Books / Stationery", "Block 2", 6, "Data structures textbook with yellow notes on the pages"],
  ["hoodie-found", "found", "zoya", "Clothing / Accessories", "Block 6", 4, "Dark green hoodie with white prints on the chest, left on a chair", "What is in the pocket?", "A pack of mint gum", "hoodie"],
  ["umbrella-lost", "lost", "dev", "Other", "Main Gate", 3, "Blue umbrella with a curved black handle"],
  ["calculator-lost", "lost", "priya", "Electronics (phone, earbuds, etc.)", "Block 4", 2, "Black scientific calculator, left on a desk after class", null, null, "calculator"],
  ["earbuds-lost", "lost", "rohan", "Electronics (phone, earbuds, etc.)", "Main Canteen", 4, "White and blue Bluetooth earphones with a flat black cable"],
  ["earbuds-found", "found", "meera", "Electronics (phone, earbuds, etc.)", "Main Canteen", 3, "White and blue Bluetooth earphones with a black cable, under a corner table", "What colour is their pouch?", "Grey", "earphones"],
  ["bottle-lost", "lost", "ananya", "Water Bottle", "Sports Complex", 3, "Clear glass water bottle with a blue lid and a brown logo"],
  ["bottle-found", "found", "kabir", "Water Bottle", "Sports Complex", 3, "Clear glass water bottle with a blue lid and a printed logo, near the courts", "What is scratched on the base?", "The letter A", "bottle"],
  ["wallet-lost", "lost", "arjun", "Wallet / Purse", "Central Library", 2, "Slim tan leather wallet with white stitching and a metro card inside"],
  ["wallet-found", "found", "priya", "Wallet / Purse", "Central Library", 1, "Slim tan leather wallet with white stitching, left on a table", "What is behind the metro card?", "A library card", "wallet"],
];

// Creative Commons photos in backend/samples, credited on the item page. Titles
// and licences are in backend/samples/CREDITS.md.
const PHOTO_CREDITS = {
  wallet: { author: "hegyessy", url: "https://www.flickr.com/photos/hegyessy/7606454034" },
  bottle: { author: "Sam Howzit", url: "https://www.flickr.com/photos/aloha75/9593400223" },
  earphones: { author: "Yanki01", url: "https://www.flickr.com/photos/yanki01/8480752236" },
  keys: { author: "ms.akr", url: "https://www.flickr.com/photos/msakr/6669362701" },
  backpack: { author: "larsjuh", url: "https://www.flickr.com/photos/larsjuh/4101335212" },
  hoodie: { author: "Vincent Li", url: "https://www.flickr.com/photos/hunter0405/6481480775" },
  calculator: { author: "Soutaro Matsumoto", url: "https://www.flickr.com/photos/soutaro/6240207133" },
};

function photoDataUrl(name) {
  const file = path.join(__dirname, "..", "samples", `${name}.jpg`);
  return `data:image/jpeg;base64,${fs.readFileSync(file, "base64")}`;
}

function sampleItems(now = Date.now()) {
  const today = Math.floor(now / DAY) * DAY; // report dates are midnight UTC
  return REPORTS.map(([key, type, person, category, location, daysAgo, description, question, answer, photo]) => ({
    person,
    fields: {
      sampleKey: key, type, category, location, description,
      date: new Date(today - daysAgo * DAY),
      verificationQuestion: question || null,
      verificationAnswer: answer || null,
      status: "active",
      photoUrl: photo ? photoDataUrl(photo) : null,
      hasPhoto: Boolean(photo),
      photoCredit: photo ? PHOTO_CREDITS[photo] : null,
    },
  }));
}

// Runs on every start, so the samples match this file and keep recent dates.
// SAMPLE_REPORTS=off removes them, along with any claims made on them.
async function syncSamples() {
  const items = process.env.SAMPLE_REPORTS === "off" ? [] : sampleItems();

  const old = await Item.find({ sampleKey: { $type: "string", $nin: items.map((i) => i.fields.sampleKey) } }).distinct("_id");
  if (old.length) {
    await Claim.deleteMany({ foundItem: { $in: old } });
    await Item.deleteMany({ _id: { $in: old } });
  }

  for (const { person, fields } of items) {
    const email = `${person}@${SAMPLE_DOMAIN}`;
    const user = await User.findOneAndUpdate({ email }, { $set: { name: PEOPLE[person] } }, { upsert: true, new: true });
    await Item.updateOne({ sampleKey: fields.sampleKey }, { $set: { ...fields, reporter: user._id } }, { upsert: true });
  }
}

module.exports = { syncSamples, sampleItems, isSampleEmail, PEOPLE };
