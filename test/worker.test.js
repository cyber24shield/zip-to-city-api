import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

function makeRequest(path, method = "GET") {
  return new Request(`https://example.test${path}`, { method });
}

test("health endpoint returns healthy", async () => {
  const response = await worker.fetch(makeRequest("/health"), {}, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.equal(body.status, "healthy");
});

test("unknown route returns 404", async () => {
  const response = await worker.fetch(makeRequest("/unknown"), {}, {});
  assert.equal(response.status, 404);
});

test("missing ZIP returns 400", async () => {
  const response = await worker.fetch(makeRequest("/zip-to-city"), {}, {});
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "missing_zip");
});

test("invalid ZIP returns 400 without calling provider", async () => {
  const response = await worker.fetch(makeRequest("/zip-to-city?zip=ABCDE"), {}, {});
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "invalid_zip");
});

test("non-GET methods return 405", async () => {
  const response = await worker.fetch(makeRequest("/health", "POST"), {}, {});
  assert.equal(response.status, 405);
});
