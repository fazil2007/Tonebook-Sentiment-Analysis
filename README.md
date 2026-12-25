# Tonebook · Sentiment Analysis

Compare the tone of a review or a batch of messages.

[Version 3 demo and expected output](UPGRADE.md)

## Start in VS Code

1. Extract the whole project. Open this folder in VS Code.
2. Install Node.js 24 LTS if needed ([Node.js](https://nodejs.org/)). Use a recent Chrome or Edge browser.
3. In Terminal → New Terminal, run `node server.mjs` and open http://127.0.0.1:5305. On Windows you can also double-click `Start-Windows.cmd`.
4. Run `node --test test.mjs` to run the automated tests. Stop the server with Ctrl+C.

All required runtime files for the default mode are bundled. No npm install is needed. The local server binds only to this computer. Do not serve the project root with a generic web server.

## Version 3.0

Compare review groups using a second CSV column. See sentiment distributions, mean scores, individual messages and an aggregate CSV.

The comparison includes up to 500 rows. Blank messages are skipped and blank group names appear as Unlabelled. The exported comparison includes counts and polarity means. English sentiment scoring uses the same VADER model.

Use the moon or sun button to change the theme.

## Version 2 features

Import a CSV with a header and choose the review column. Filter by tone, search by word, sort by score or select a frequent word. Export all results or the filtered rows. A sample CSV is included in the ZIP.

CSV imports support up to 500 data rows and 150 KB. Line breaks within a review become spaces. The word list counts distinct English reviews containing each word and excludes a small set of common terms. Sentiment is still computed by VADER.

## Try it

Use Single text to see the polarity score and sentiment weights. Try “The service was not good.”
Switch to Batch and choose Try sample. Review the counts, filter by class, then export all rows.
Everything is processed in memory on this device. Uploaded text is not saved by the app.

## Classifier

[VADER for JavaScript](https://github.com/vaderSentiment/vaderSentiment-js) 1.1.3 is included in web/vendor. The upstream bundle is wrapped in a browser ES module. See the VADER licence and notice files. The lexicon-based classifier handles many common intensifiers and negations. Scores of 0.05 or more are positive, scores of −0.05 or less are negative and the rest are neutral. The single result shows weighted polarity fractions. Batch charts count predicted classes instead.

Input is plain text, one comment per line in batch mode. Download a UTF-8 CSV with text, class, compound, positive, neutral and negative scores. The output helper quotes cells and prefixes formula-like text with an apostrophe. Check complex or sarcastic examples manually.


## Code map

- `web/index.html` and `web/app.js` contain the interface. The other JavaScript modules contain the reusable algorithms.
- `web/base.css` and `web/app.css` control the responsive layout.
- `server.mjs` serves only the web directory and routes API calls to `backend.mjs`.
- `test.mjs` exercises the main logic and checks file serving.

The icons are from [Lucide](https://lucide.dev/). See `Lucide-LICENSE.txt`. This is an educational application. Review privacy, reliability and access controls before adapting it to production.
