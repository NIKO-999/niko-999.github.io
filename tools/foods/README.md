# The foods that come with Solva Food

`fuel2/foods-eat.txt` (everyday food and places to eat) and `fuel2/foods-shop.txt` (packets, by barcode) are made here and
never edited by hand. What a line holds, and whose the figures are, is in `fuel2/foods-credits.txt`.

    mkdir raw
    python3 off.py raw          # Open Food Facts' export, the Australian and New Zealand part of it, to raw/off.tsv
    python3 -I aus.py raw       # from AUSNUT 2023's two spreadsheets, saved in raw as aus9.xlsx and aus4.xlsx
    python3 -I build.py raw     # both lists, and their fingerprints in fuel2/index.html

- `places.json`: what each place publishes, a row an item: `b` place, `n` name, `g` grams or ml in a serve (0 where it says
  nothing), `k` kJ, `p` `c` `f` grams, `s` its servings, `a` other names. A new place is more rows. Copy the figures from
  the place's own page, never from another site, and keep a row only where its energy agrees with its macros.
- `mcd.txt` and `kfc.txt`: McDonald's and KFC the same way. KFC prints kilojoules and nothing else.
- `picks.py` and `aka.py`: the everyday foods, their portions, and what people call them.
- A place whose name is an ordinary word (Crust, Schnitz) needs a line in `BK_AKA` and `BK_BRW` in the app, so that it is
  only heard as the place where it was said as one.
