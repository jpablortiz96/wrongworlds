# Exploratory pilot analysis plan

No result exists until a validated response CSV contains consented participant rows. Run:

```bash
npm run pilot:analyze -- --input path/to/deidentified-responses.csv
```

The script reports, without an aggregate score:

- consented row count and locale counts;
- Signal and Bloom completion counts/rates;
- controlled-comparison selection counts/rates for each exhibit;
- unseen-transfer coding counts (`supported`, `partial`, `unsupported`, `unclear`);
- median elapsed minutes;
- each usability item separately (median and response count);
- optional comments separately, keyed only by anonymized participant ID.

Missing values remain missing and are excluded only from that field’s denominator. The analysis is descriptive; do not run significance tests, infer efficacy, compare demographic groups, or claim durable transfer. Preserve the raw de-identified CSV and generated analysis together. Review free text for accidental identifiers before any sharing.
