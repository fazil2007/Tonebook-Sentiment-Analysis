# Tonebook 3.0

Compare review groups using a second CSV column. See sentiment distributions, mean scores, individual messages and an aggregate CSV.

The comparison includes up to 500 rows. Blank messages are skipped and blank group names appear as Unlabelled. The exported comparison includes counts and polarity means. English sentiment scoring uses the same VADER model.

## Demo in VS Code

Open this folder with Node.js 24 installed. Press F5 or run `node server.mjs`.

Expand Compare review groups and click Try team example, or load compare.csv.

**Expected result**

Support ranks above Orders. Expand each group to read the three support reviews and two order reviews.

## Verification

Run `node --test test.mjs` in this folder. Tests use temporary or sample records.
