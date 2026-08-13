"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { createServer } = require("../cloudfunctions/retirement-age-api/index");

async function withServer(run) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") {
    server.close();
    throw new Error("Test server did not expose a TCP address.");
  }

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test("health endpoint reports the policy effective date", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`);
    const payload = await response.json();
    assert.equal(response.status, 200);
    assert.equal(payload.ok, true);
    assert.equal(payload.policyEffectiveDate, "2025-01-01");
  });
});

test("calculation endpoint returns an official-table result", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/calculate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: "male", birthMonth: "1972-09" }),
    });
    const payload = await response.json();
    assert.equal(response.status, 200);
    assert.equal(payload.ok, true);
    assert.equal(payload.data.reformedRetirementMonth, "2034-09");
    assert.equal(payload.data.delayMonths, 24);
  });
});

test("calculation endpoint rejects malformed input", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/calculate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: "male", birthMonth: "1972-99" }),
    });
    const payload = await response.json();
    assert.equal(response.status, 400);
    assert.equal(payload.ok, false);
  });
});
