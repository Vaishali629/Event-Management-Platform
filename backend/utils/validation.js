const HttpError = require("./HttpError");

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const validateCredentials = ({ name, email, password }, includeName) => {
  const errors = {};

  if (includeName && (typeof name !== "string" || name.trim().length < 2)) {
    errors.name = "Name must be at least 2 characters.";
  }
  if (typeof email !== "string" || !isEmail(email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (typeof password !== "string" || password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (Buffer.byteLength(password, "utf8") > 72) {
    errors.password = "Password must be no more than 72 bytes.";
  }

  if (Object.keys(errors).length) {
    throw new HttpError(400, "Please correct the highlighted fields.", errors);
  }
};

const validateEvent = (input, partial = false) => {
  const errors = {};
  const has = (key) => Object.prototype.hasOwnProperty.call(input, key);
  const required = ["title", "description", "format", "startsAt", "endsAt", "capacity"];

  if (!partial) {
    for (const key of required) {
      if (!has(key) || input[key] === "" || input[key] === null) {
        errors[key] = "This field is required.";
      }
    }
  }

  const title = input.title;
  if (has("title") && (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 160)) {
    errors.title = "Title must be between 3 and 160 characters.";
  }

  const description = input.description;
  if (has("description") && (typeof description !== "string" || description.trim().length < 10 || description.trim().length > 10000)) {
    errors.description = "Description must be between 10 and 10,000 characters.";
  }

  if (has("format") && !["in-person", "online"].includes(input.format)) {
    errors.format = "Choose in-person or online.";
  }

  for (const key of ["venueName", "address", "meetingUrl"]) {
    if (has(key) && typeof input[key] !== "string") {
      errors[key] = "This field must be text.";
    }
  }

  if (has("capacity") && (!Number.isInteger(Number(input.capacity)) || Number(input.capacity) < 1 || Number(input.capacity) > 100000)) {
    errors.capacity = "Capacity must be a whole number between 1 and 100,000.";
  }

  const startsAt = has("startsAt") ? new Date(input.startsAt) : null;
  const endsAt = has("endsAt") ? new Date(input.endsAt) : null;
  if (has("startsAt") && (!startsAt || Number.isNaN(startsAt.getTime()))) {
    errors.startsAt = "Enter a valid start date and time.";
  }
  if (has("endsAt") && (!endsAt || Number.isNaN(endsAt.getTime()))) {
    errors.endsAt = "Enter a valid end date and time.";
  }
  if (startsAt && !Number.isNaN(startsAt.getTime()) && startsAt <= new Date()) {
    errors.startsAt = "Event must start in the future.";
  }
  if (
    startsAt &&
    endsAt &&
    !Number.isNaN(startsAt.getTime()) &&
    !Number.isNaN(endsAt.getTime()) &&
    endsAt <= startsAt
  ) {
    errors.endsAt = "Event end must be after its start.";
  }

  if (input.format === "in-person") {
    if (!partial && (!input.venueName || !input.address)) {
      errors.venueName = "Venue name and address are required for an in-person event.";
      errors.address = "Venue name and address are required for an in-person event.";
    }
    if (has("venueName") && !String(input.venueName || "").trim()) {
      errors.venueName = "Venue name is required for an in-person event.";
    }
    if (has("address") && !String(input.address || "").trim()) {
      errors.address = "Address is required for an in-person event.";
    }
  }

  if (input.format === "online" && has("meetingUrl")) {
    try {
      const url = new URL(input.meetingUrl);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid URL protocol.");
    } catch {
      errors.meetingUrl = "Enter a valid online meeting URL.";
    }
  } else if (input.format === "online" && !partial) {
    errors.meetingUrl = "Meeting URL is required for an online event.";
  }

  if (Object.keys(errors).length) {
    throw new HttpError(400, "Please correct the event details.", errors);
  }
};

const validateOrganization = (input) => {
  const errors = {};

  if (typeof input.name !== "string" || input.name.trim().length < 2 || input.name.trim().length > 120) {
    errors.name = "Organization name must be between 2 and 120 characters.";
  }
  if (
    typeof input.description !== "string" ||
    input.description.trim().length < 10 ||
    input.description.trim().length > 3000
  ) {
    errors.description = "Description must be between 10 and 3,000 characters.";
  }
  if (typeof input.contactEmail !== "string" || !isEmail(input.contactEmail.trim())) {
    errors.contactEmail = "Enter a valid contact email address.";
  }
  if (input.website !== undefined && typeof input.website !== "string") {
    errors.website = "Website must be text.";
  } else if (input.website !== undefined && input.website !== "") {
    try {
      const url = new URL(input.website);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid URL protocol.");
    } catch {
      errors.website = "Enter a valid website URL.";
    }
  }

  if (Object.keys(errors).length) {
    throw new HttpError(400, "Please correct the organization details.", errors);
  }
};

module.exports = { validateCredentials, validateEvent, validateOrganization };
