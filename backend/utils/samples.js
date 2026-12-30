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
// [key, type, person, category, place, days ago, description, question, answer]
const REPORTS = [
  ["keys-lost", "lost", "zoya", "Keys", "Girls Hostel", 1, "Room keys on a red ribbon with a small brass bell"],
  ["keys-found", "found", "dev", "Keys", "Main Gate", 2, "Two keys on a steel ring with a red tag", "What number is on the tag?", "27"],
  ["idcard-found", "found", "ananya", "ID Card", "Admin Block", 1, "Student ID card in a clear holder with a red lanyard", "What is tucked behind the card?", "A bus pass"],
  ["charger-lost", "lost", "kabir", "Charger / Cable", "Block 4", 5, "Laptop charger, 65W USB-C, with blue tape on the cable"],
  ["bag-found", "found", "rohan", "Bag / Backpack", "Auditorium", 2, "Blue backpack with a yellow front pocket, left in the back row", "What badge is on the strap?", "A small rocket"],
  ["book-lost", "lost", "meera", "Books / Stationery", "Block 2", 6, "Data structures textbook with yellow notes on the pages"],
  ["hoodie-found", "found", "zoya", "Clothing / Accessories", "Block 6", 4, "Red hoodie, size M, left hanging on a chair", "What is in the pocket?", "A pack of mint gum"],
  ["umbrella-lost", "lost", "dev", "Other", "Main Gate", 3, "Blue umbrella with a curved black handle"],
  ["earbuds-lost", "lost", "rohan", "Electronics (phone, earbuds, etc.)", "Main Canteen", 4, "White wireless earbuds in a scratched black silicone case"],
  ["earbuds-found", "found", "meera", "Electronics (phone, earbuds, etc.)", "Main Canteen", 3, "White wireless earbuds in a black silicone case, under a corner table", "What is written inside the lid?", "The initials RD"],
  ["bottle-lost", "lost", "ananya", "Water Bottle", "Sports Complex", 3, "Blue steel water bottle with a dent near the base and a football sticker"],
  ["bottle-found", "found", "kabir", "Water Bottle", "Sports Complex", 3, "Blue steel water bottle with a football sticker, near the courts", "Which club is on the sticker?", "Kerala Blasters"],
  ["wallet-lost", "lost", "arjun", "Wallet / Purse", "Central Library", 2, "Brown leather wallet with a metro card and two photos inside"],
  ["wallet-found", "found", "priya", "Wallet / Purse", "Central Library", 1, "Brown leather wallet with a metro card and photos inside, left on a table", "Who is in the photos inside?", "Two kids and a golden retriever"],
];

function sampleItems(now = Date.now()) {
  const today = Math.floor(now / DAY) * DAY; // report dates are midnight UTC
  return REPORTS.map(([key, type, person, category, location, daysAgo, description, question, answer]) => ({
    person,
    fields: {
      sampleKey: key, type, category, location, description,
      date: new Date(today - daysAgo * DAY),
      verificationQuestion: question || null,
      verificationAnswer: answer || null,
      status: "active", photoUrl: null, hasPhoto: false,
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
