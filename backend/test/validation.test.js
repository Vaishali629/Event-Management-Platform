const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateCredentials,
  validateEvent,
  validateOrganization
} = require("../utils/validation");
const { getImageExtension } = require("../middleware/imageUpload");

const future = (hours) => new Date(Date.now() + hours * 60 * 60 * 1000);

const inPersonEvent = () => ({
  title: "Community meetup",
  description: "An evening to meet people from the local community.",
  format: "in-person",
  venueName: "Town Hall",
  address: "10 Main Street",
  startsAt: future(2),
  endsAt: future(4),
  capacity: 30
});

test("accepts a complete in-person event", () => {
  assert.doesNotThrow(() => validateEvent(inPersonEvent()));
});

test("accepts organization profiles with a valid contact email and website", () => {
  assert.doesNotThrow(() => validateOrganization({
    name: "Community Events",
    description: "We bring local people together through events.",
    contactEmail: "events@example.com",
    website: "https://example.com"
  }));
});

test("rejects organizations with invalid contact details", () => {
  assert.throws(() => validateOrganization({
    name: "Community Events",
    description: "We bring local people together through events.",
    contactEmail: "not-an-email",
    website: "javascript:alert(1)"
  }), (error) => Boolean(error.details.contactEmail && error.details.website));
});

test("requires online meeting URLs and rejects unsupported protocols", () => {
  const event = {
    ...inPersonEvent(),
    format: "online",
    meetingUrl: "javascript:alert(1)"
  };
  assert.throws(() => validateEvent(event), (error) => error.details.meetingUrl !== undefined);
});

test("rejects events that start in the past or end before they start", () => {
  const startedEvent = { ...inPersonEvent(), startsAt: new Date(Date.now() - 1000) };
  assert.throws(() => validateEvent(startedEvent), (error) => error.details.startsAt !== undefined);

  const reversedEvent = { ...inPersonEvent(), endsAt: future(1) };
  assert.throws(() => validateEvent(reversedEvent), (error) => error.details.endsAt !== undefined);
});

test("rejects passwords that exceed bcrypt's supported byte length", () => {
  assert.throws(
    () => validateCredentials({ name: "Example", email: "person@example.com", password: "a".repeat(73) }, true),
    (error) => error.details.password !== undefined
  );
});

test("accepts supported image signatures and rejects unsupported image contents", () => {
  assert.equal(getImageExtension(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), "png");
  assert.equal(getImageExtension(Buffer.from([0xff, 0xd8, 0xff])), "jpg");
  assert.equal(getImageExtension(Buffer.from("RIFFxxxxWEBP")), "webp");
  assert.equal(getImageExtension(Buffer.from("not an image")), null);
});
