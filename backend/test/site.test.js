const test = require("node:test");
const assert = require("node:assert/strict");

function loadWith(url) {
  if (url === undefined) delete process.env.SITE_URL;
  else process.env.SITE_URL = url;
  delete require.cache[require.resolve("../utils/site")];
  return require("../utils/site");
}

test("email links point at the live site by default", () => {
  assert.equal(loadWith(undefined).siteLink("/item/1"), "https://foundex.mayanksingh.tech/item/1");
  assert.equal(loadWith("").siteLink("/feed"), "https://foundex.mayanksingh.tech/feed");
});

test("SITE_URL overrides the address, with or without a trailing slash", () => {
  assert.equal(loadWith("http://localhost:5173/").siteLink("/mine"), "http://localhost:5173/mine");
});
