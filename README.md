# Hermes coding validation fixture: CSV Count

This public repository is a Hermes Agent validation fixture. Its small command-line tool reads CSV from standard input and counts how often each distinct value appears in a named column.

Requires Node.js 20 or later and npm. Install the locked dependency, then run the tests:

```sh
npm ci --ignore-scripts
npm test
```

Example:

```sh
printf 'city,score\nParis,1\nRome,2\nParis,3\n' | node csv-count.js city
```

```json
[{"value":"Paris","count":2},{"value":"Rome","count":1}]
```

An optional UTF-8 byte order mark at the start of the input is ignored. Column names match exactly. Values appear in first-seen order and empty values count as distinct values. Invalid CSV or an unknown column produces an error and a nonzero exit status.
