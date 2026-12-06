const fs = require('node:fs');
const Prism = require('prismjs');

const snippets = JSON.parse(fs.readFileSync(0, 'utf8'));
process.stdout.write(JSON.stringify(snippets.map(([language, source]) =>
	Prism.highlight(source, Prism.languages[language], language)
)));
