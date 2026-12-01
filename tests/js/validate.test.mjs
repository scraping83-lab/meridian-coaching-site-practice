import test from "node:test";
import assert from "node:assert/strict";
import { validateContact } from "../../site/js/validate.js";

const valid = {
  name: "Dana Price",
  email: "dana@example.com",
  message: "I would like help preparing for a leadership interview next month.",
};

test("complete, well-formed input passes", () => {
  assert.deepEqual(validateContact(valid), {});
});

test("a name shorter than the limit is rejected", () => {
  const errors = validateContact({ ...valid, name: "D" });
  assert.equal(errors.name, "Please enter your name.");
  assert.equal(errors.email, undefined);
});

test("a malformed email is rejected", () => {
  const errors = validateContact({ ...valid, email: "dana@nowhere" });
  assert.match(errors.email, /valid email/);
});

test("a message under the minimum length is rejected", () => {
  const errors = validateContact({ ...valid, message: "Too short." });
  assert.match(errors.message, /at least 20 characters/);
});

test("empty input reports every field", () => {
  const errors = validateContact({});
  assert.deepEqual(Object.keys(errors).sort(), ["email", "message", "name"]);
});

test("whitespace-only input counts as empty", () => {
  const errors = validateContact({ name: "   ", email: " ", message: "\n\t" });
  assert.deepEqual(Object.keys(errors).sort(), ["email", "message", "name"]);
});
