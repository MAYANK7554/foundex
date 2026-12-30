const SITE_NAME = "FoundEX";
const SITE_URL = (process.env.SITE_URL || "https://foundex.mayanksingh.tech").replace(/\/+$/, "");

// Absolute link to a frontend page, for use in emails.
const siteLink = (path = "/") => `${SITE_URL}${path}`;

module.exports = { SITE_NAME, siteLink };
