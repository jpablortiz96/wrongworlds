# AI Evidence Fixtures

This directory contains synthetic, sanitized fixtures for deterministic tests and offline demos. No fixture contains a real learner record, API key, response ID, or raw production prompt.

Each JSON file must validate against the current Zod schemas through:

```bash
npm run validate:ai-fixtures
```

Fixture outputs demonstrate schema conformance and failure handling. They are not evidence that live model interpretation is correct, fair, bilingual-equivalent, or educationally valid.
