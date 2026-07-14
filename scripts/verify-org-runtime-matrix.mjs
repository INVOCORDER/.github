#!/usr/bin/env node

import fs from "node:fs";

const matrix = JSON.parse(
  fs.readFileSync(
    "ORG_RUNTIME_MATRIX.json",
    "utf8"
  )
);

const failures = [];

const required = [
  "INVOCORDER/INVOCORDER",
  "INVOCORDER/CAPTURE-CONTRACT",
  "INVOCORDER/EVIDENCE-SCHEMAS",
  "INVOCORDER/HOSTILE-FIXTURES",
  "INVOCORDER/INTEGRATIONS",
  "INVOCORDER/.github"
];

const names = matrix.repositories.map(
  (record) => record.repository
);

for (const repository of required) {
  if (!names.includes(repository)) {
    failures.push(
      `missing repository: ${repository}`
    );
  }
}

for (const record of matrix.repositories) {
  if (
    typeof record.main_sha !== "string" ||
    record.main_sha.length !== 40
  ) {
    failures.push(
      `invalid main SHA: ${record.repository}`
    );
  }

  if (
    typeof record.status !== "string" ||
    record.status.includes("placeholder")
  ) {
    failures.push(
      `invalid runtime status: ${record.repository}`
    );
  }
}

for (const value of Object.values(
  matrix.non_claims ?? {}
)) {
  if (value !== false) {
    failures.push(
      "all non-claims must remain false"
    );
  }
}

console.log(JSON.stringify({
  status:
    failures.length === 0
      ? "INVOCORDER_ORG_RUNTIME_MATRIX_VERIFIED"
      : "INVOCORDER_ORG_RUNTIME_MATRIX_FAILED",
  repository_count:
    matrix.repositories.length,
  failures_count: failures.length,
  failures
}, null, 2));

if (failures.length > 0) {
  process.exit(1);
}

console.log(
  "INVOCORDER_ORG_RUNTIME_MATRIX_VERIFY_PASS=true"
);
