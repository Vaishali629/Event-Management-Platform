require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Event = require("../models/Event");
const Organization = require("../models/Organization");
const Registration = require("../models/Registration");
const User = require("../models/User");

const demoEvents = [
  {
    title: "Community Meetup [Demo]",
    description: "A sample community meetup to demonstrate event discovery and registration.",
    daysAhead: 7
  },
  {
    title: "Creative Workshop [Demo]",
    description: "A sample creative workshop to demonstrate event management and registration.",
    daysAhead: 14
  }
];

const futureDate = (daysAhead) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  date.setHours(18, 0, 0, 0);
  return date;
};

const createDemoEvent = async (template, organization) => {
  const organizerId = organization.owner._id;
  let event = await Event.findOne({
    title: template.title,
    organizer: organizerId,
    organization: organization._id
  });

  if (event) return { event, created: false };

  const startsAt = futureDate(template.daysAhead);
  event = await Event.create({
    title: template.title,
    description: template.description,
    format: "in-person",
    venueName: "Eventful Demo Hall",
    address: "100 Demo Street, Demo City",
    startsAt,
    endsAt: new Date(startsAt.getTime() + 2 * 60 * 60 * 1000),
    capacity: 30,
    status: "published",
    organizer: organizerId,
    organization: organization._id
  });
  return { event, created: true };
};

const ensureDemoRegistration = async (event, attendee) => {
  let registration = await Registration.findOne({
    event: event._id,
    attendee: attendee._id
  });

  if (registration && registration.status === "active") return false;
  if (event.registrationCount >= event.capacity) {
    throw new Error(`Cannot add a demo registration: "${event.title}" is at capacity.`);
  }

  if (registration) {
    registration.status = "active";
    registration.registeredAt = new Date();
    registration.cancelledAt = null;
    await registration.save();
  } else {
    await Registration.create({ event: event._id, attendee: attendee._id });
  }

  event.registrationCount += 1;
  await event.save();
  return true;
};

const seedDemoData = async () => {
  const attendeeEmail = (process.argv[2] || "").trim().toLowerCase();
  if (!attendeeEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attendeeEmail)) {
    throw new Error("Pass the active attendee email: npm run seed:demo -- attendee@example.com.");
  }

  await connectDB();

  const organization = await Organization.findOne({ status: "active" })
    .sort({ createdAt: 1 })
    .populate("owner");
  if (!organization || !organization.owner || organization.owner.role !== "organizer" || !organization.owner.isActive) {
    throw new Error("Create an active organization owned by an active organizer before seeding demo data.");
  }

  const attendee = await User.findOne({
    email: attendeeEmail,
    role: "attendee",
    isActive: true
  });
  if (!attendee) {
    throw new Error("No active attendee account was found for that email. Register the account or check its role.");
  }

  console.log(`Adding non-destructive demo data to MongoDB database "${mongoose.connection.name}".`);
  let createdEvents = 0;
  let createdRegistrations = 0;

  for (const template of demoEvents) {
    const result = await createDemoEvent(template, organization);
    if (result.created) createdEvents += 1;
    if (await ensureDemoRegistration(result.event, attendee)) createdRegistrations += 1;
  }

  console.log(`Demo data complete: ${createdEvents} events created and ${createdRegistrations} registrations added.`);
  console.log("Existing records were not deleted. Demo events are marked [Demo].");
};

seedDemoData()
  .catch((error) => {
    console.error(`Demo data setup failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
