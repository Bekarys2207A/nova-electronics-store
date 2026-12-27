import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialRegistration,
  createRegistrationSummary,
  validateRegistration,
} from "../src/lib/registration.js";

function validRegistration(overrides = {}) {
  return {
    name: "  Айдана  ",
    email: "  AIDANA@example.com  ",
    password: "test12",
    age: "18",
    country: "kz",
    gender: "female",
    skills: ["HTML", "React"],
    about: "",
    ...overrides,
  };
}

test("registration identifies every required field while about remains optional", () => {
  assert.deepEqual(
    Object.keys(validateRegistration(createInitialRegistration())),
    ["name", "email", "password", "age", "country", "gender", "skills"],
  );
  assert.deepEqual(validateRegistration(validRegistration()), {});
  assert.ok(validateRegistration(validRegistration({ name: "   " })).name);
});

test("registration enforces real email, password length and adult integer age boundaries", () => {
  for (const email of [
    "",
    "plain",
    "a@b",
    "a b@example.com",
    "a@@example.com",
  ]) {
    assert.ok(validateRegistration(validRegistration({ email })).email, email);
  }
  for (const password of ["", "12345", "      "]) {
    assert.ok(validateRegistration(validRegistration({ password })).password);
  }
  for (const age of ["", " ", "17", "18.5", "121", "Infinity", "invalid"]) {
    assert.ok(validateRegistration(validRegistration({ age })).age, age);
  }
  for (const age of ["18", "120"]) {
    assert.equal(
      validateRegistration(validRegistration({ age })).age,
      undefined,
    );
  }
});

test("registration validates select, radio and checkbox values", () => {
  assert.ok(
    validateRegistration(validRegistration({ country: "unknown" })).country,
  );
  assert.ok(
    validateRegistration(validRegistration({ gender: "unknown" })).gender,
  );
  assert.ok(validateRegistration(validRegistration({ skills: [] })).skills);
  assert.ok(
    validateRegistration(validRegistration({ skills: ["unknown"] })).skills,
  );
  assert.deepEqual(
    validateRegistration(validRegistration({ skills: ["React"] })),
    {},
  );
});

test("successful summary excludes the raw password and copies public values", () => {
  const original = validRegistration({ about: "  Люблю музыку.  " });
  const summary = createRegistrationSummary(original);
  assert.equal(summary.name, "Айдана");
  assert.equal(summary.email, "aidana@example.com");
  assert.equal(summary.age, 18);
  assert.equal(summary.about, "Люблю музыку.");
  assert.equal(Object.hasOwn(summary, "password"), false);
  assert.equal(JSON.stringify(summary).includes(original.password), false);
  summary.skills.push("CSS");
  assert.deepEqual(original.skills, ["HTML", "React"]);
});

test("fresh form values clear all eight inputs without reusing checked skills", () => {
  const previous = createInitialRegistration();
  previous.skills.push("React");
  previous.name = "Айдана";
  const reset = createInitialRegistration();
  assert.deepEqual(reset.skills, []);
  assert.equal(reset.name, "");
  assert.ok(
    Object.values(reset).every((value) =>
      Array.isArray(value) ? !value.length : value === "",
    ),
  );
});
