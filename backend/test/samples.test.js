const test = require("node:test");
const assert = require("node:assert/strict");
const Item = require("../models/Item");
const { findMatches } = require("../utils/matching");
const { CAMPUS_LOCATIONS } = require("../utils/locations");
const { parsePhotoDataUrl } = require("../utils/photo");
const { sampleItems, isSampleEmail, PEOPLE } = require("../utils/samples");

const REPORTER = "507f1f77bcf86cd799439011";
const samples = sampleItems();

test("every sample is a valid report with a unique key", () => {
  for (const { person, fields } of samples) {
    assert.equal(new Item({ ...fields, reporter: REPORTER }).validateSync(), undefined, fields.sampleKey);
    assert.ok(CAMPUS_LOCATIONS.includes(fields.location), fields.location);
    assert.ok(PEOPLE[person], person);
    assert.equal(Boolean(fields.verificationQuestion && fields.verificationAnswer), fields.type === "found", fields.sampleKey);
  }
  const withPhoto = samples.filter((s) => s.fields.hasPhoto);
  assert.equal(withPhoto.length, 7);
  for (const { fields } of withPhoto) {
    assert.ok(parsePhotoDataUrl(fields.photoUrl), fields.sampleKey);
    assert.ok(fields.photoCredit.author && fields.photoCredit.url, fields.sampleKey);
  }
  assert.equal(new Set(samples.map((s) => s.fields.sampleKey)).size, samples.length);
});

test("the wallet, bottle and earbuds samples match their pair", () => {
  const items = samples.map((s) => new Item({ ...s.fields, reporter: REPORTER }));
  for (const name of ["wallet", "bottle", "earbuds"]) {
    const lost = items.find((i) => i.sampleKey === `${name}-lost`);
    assert.equal(findMatches(lost, items)[0]?.item.sampleKey, `${name}-found`);
  }
});

test("samples are marked in the API and their addresses are recognised", () => {
  const json = new Item({ ...samples[0].fields, reporter: REPORTER }).toJSON();
  assert.equal(json.sample, true);
  assert.equal(json.sampleKey, undefined);
  assert.ok(isSampleEmail("priya@samples.foundex.example"));
  assert.ok(!isSampleEmail("priya@gmail.com"));
});
