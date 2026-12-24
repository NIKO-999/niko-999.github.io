/* Every look the two apps can wear. Solva's seven are LF_SKN in
   lift/index.html and Solvas is its theme; the food app's accents are the
   stops of its own colour bar, the neutrals, and Cream (none chosen). */
const both = (list) => list.flatMap((x) => ['dark', 'light'].map((mode) => Object.assign({ mode, id: x.key + '-' + mode }, x)));
const lift = both(['Violet', 'Gold', 'Graphite', 'Ember', 'Green', 'Teal', 'Pink', 'Solvas'].map((n) => ({ key: n.toLowerCase(), name: n })));
const food = both([{ key: 'cream', name: 'Cream', acc: null }]
  .concat(['Red', 'Orange', 'Yellow', 'Lime', 'Green', 'Teal', 'Cyan', 'Blue', 'Indigo', 'Violet', 'Pink', 'Rose'].map((n, i) => ({ key: n.toLowerCase(), name: n, acc: i * 30 })))
  .concat(['White', 'Grey', 'Black'].map((n) => ({ key: n.toLowerCase(), name: n, acc: n.toLowerCase() }))));
module.exports = { LOOKS: { lift, food } };
