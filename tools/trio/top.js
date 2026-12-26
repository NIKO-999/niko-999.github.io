/* THE TOP ROW'S PHONES (Splits, Coach, Progress), drawn in two layers so each phone can have its own light behind it; pieces.js puts them together (SET=top).
   LAYER=back DIR=work/lb LIST=top node stage.js   and   LAYER=front DIR=work/lf LIST=top node stage.js     (both folders with the same screens/) */
const P = (s, x, top, front) => ({ s, x: x + 44, top, k: 520, r: 15, l: -7, z: front ? 120 : 0, dim: front ? 1 : .72, front: !!front });
const all = [P('goals', -10, 262), P('plan', 540, 138, 1), P('home', 1080, 262), P('lift', 1620, 138, 1), P('cal', 2160, 262), P('up', 2700, 138, 1), P('friends', 3245, 262)];
module.exports = { W: 1080, H: 1440, out: 'top', lock: 0, h1: 132, sub: 41, phones: all.filter((p) => p.front === (process.env.LAYER === 'front')), list: [1, 2, 3].map((n) => ({ n: '' + n, h: ['', ''], up: [] })) };
