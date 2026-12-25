# Getting It Wrong Gets You There Faster

A first-week-at-work job simulator, also known as **Spreadsheet Archaeology**. You train with a mentor, then put right the messy files left behind by **the Predecessor**, the person who had the desk before you. Every step is a click or a tap: nothing to install, nothing to type.

| Track | Open it | What you practice |
|---|---|---|
| Excel | [Excel track](https://michaelnocito.github.io/spreadsheet-archaeology/) | Reading a sheet, finding the real header, numbers stored as text, working on a copy, naming and documenting files, answering a request |
| SQL | [SQL track](https://michaelnocito.github.io/spreadsheet-archaeology/sql/) | Reading a query, WHERE and ORDER BY, totals and GROUP BY, NULLs, joins, checking a result before you send it |
| Tableau | [Tableau track](https://michaelnocito.github.io/spreadsheet-archaeology/tableau/) | The canvas, dimensions and measures, aggregation, the Marks card, choosing a chart, filters, honest dashboards |

## What each track holds

- **Training:** 10 short modules with Sam, your mentor. Each one shows a worked example, then a guided try, then a try on your own.
- **On the job:** 5 of the Predecessor's files. Same skills, more mess, and backup only when you ask for it.
- **Curriculum button:** jump to any module or file, or show the answer to the current step.

Progress is saved in the browser on your device.

## How it's built

- Plain HTML, CSS and JavaScript with no build step, served by GitHub Pages.
- `academy.js` and `engine.js` play the lessons and the job files. They know no specific lesson.
- `core.js` checks answers and draws the spreadsheet, the SQL console (`sql/`) or the Tableau picture (`tableau/`).
- `lessons.js` and `waves.js` hold all the content as data. To add a lesson, add an object.
- `assets/look.css` is the shared look. It loads last on every track.
- In the SQL track, every result shown comes from the small tables described at the top of `sql/lessons.js` and `sql/waves.js`. Change them together.

When you change a script or style, raise the `?v=` number in all three `index.html` files.

## Run it on your computer

```bash
python -m http.server 8000
```

Then open http://localhost:8000 for Excel, `/sql/` for SQL or `/tableau/` for Tableau.

## Credits

Built by [Michael Nocito](https://michaelnocito.github.io). Content design by Michael Nocito, drafted with Claude (AI). Names and data are fictional. Pictures: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft, MIT license (`assets/art/LICENSE_fluent-emoji.txt`).
