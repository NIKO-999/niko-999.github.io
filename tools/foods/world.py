"""Dishes AUSNUT has no row for, from two governments' tables: us = USDA's Food and Nutrient Database for Dietary Studies
2021-2023 (public domain), uk = McCance and Widdowson's Composition of Foods 2021 (Open Government Licence v3.0).
name | row | what it comes in, in grams | its other names. The US portions are that table's own"""
WORLD = """
Beef brisket|us:Beef, brisket|1 cup=135;1 thick slice=90;1 slice=60|brisket;smoked brisket;bbq brisket;slow cooked brisket
Pulled pork|us:Barbecue pork, with sauce|1 cup=240;1/2 cup=120|bbq pulled pork;slow cooked pork;pork carnitas;carnitas
Pulled pork roll|us:Barbecue pork sandwich, on white bun|1 roll=180;1 slider=90|pulled pork burger;pulled pork sandwich;pulled pork bun
Pulled beef roll|us:Barbecue beef sandwich, on white bun|1 roll=180;1 slider=90|brisket roll;brisket burger;pulled beef burger;brisket sandwich;pulled beef sandwich
Philly cheesesteak|us:Cheese steak sandwich or sub on white|1 sandwich=220;1 small sandwich=145|cheesesteak;philly cheese steak;steak and cheese sandwich;philly steak sandwich
Reuben|us:Reuben sandwich|1 sandwich=215|reuben sandwich;reuben toastie;pastrami sandwich;pastrami on rye
Meatball sub|us:Meatball sandwich or sub|1 sub=270;1 small sub=180|meatball sandwich;meatball roll
Sloppy joe|us:Sloppy joe sandwich, on white bun|1 sandwich=185|sloppy joes
Chicken kiev|us:Chicken kiev|1 kiev=258;1 small kiev=150|chicken kievs;garlic chicken kiev
Beef stroganoff|us:Beef stroganoff|1 cup=256;1 serve=350|stroganoff;beef strog
Beef bourguignon|us:Beef burgundy|1 cup=244;1 serve=350|beef burgundy;boeuf bourguignon;beef and red wine casserole;goulash;beef goulash;osso buco
Chilli con carne|us:Chili with meat and beans|1 cup=255;1 bowl=400|chili con carne;chilli;chili;chilli beef and beans;con carne
Enchiladas|us:Enchilada, chicken|1 enchilada=150;2 enchiladas=300|enchilada;chicken enchilada;chicken enchiladas;beef enchiladas;beef enchilada
Quesadilla|us:Quesadilla, chicken|1 quesadilla=140;1/2 quesadilla=70|chicken quesadilla;quesadillas;beef quesadilla
Cheese quesadilla|us:Quesadilla, cheese only|1 quesadilla=120;1/2 quesadilla=60|
Fajitas|us:Fajita, chicken|2 fajitas=190;1 fajita=95|fajita;chicken fajitas;chicken fajita;beef fajitas;beef fajita
Tamales|us:Tamale, pork|1 tamale=140;2 tamales=280|tamale;pork tamale;chicken tamale
Taquitos|us:Taquito, chicken|1 taquito=70;3 taquitos=210|taquito;chicken taquitos;beef taquitos;flautas
Empanada|us:Empanada, beef|1 empanada=130;1 mini empanada=35|empanadas;beef empanada;chicken empanada;chicken empanadas;beef empanadas
Chimichanga|us:Chimichanga, chicken|1 chimichanga=190|chimichangas
Taco salad|us:Taco or tostada salad with meat|1 salad=315;1 small salad=237|taco bowl;mexican salad
Breakfast burrito|us:Egg burrito, with bacon|1 burrito=190|brekky burrito;brekkie burrito;egg burrito;breakfast wrap;brekky wrap;egg and bacon wrap;bacon and egg wrap
Cornbread|us:Cornbread, made from home recipe|1 piece=65|corn bread
Mozzarella sticks|us:Mozzarella sticks, breaded, baked, or fried|3 sticks=132;1 stick=44|mozzarella stick;fried mozzarella
Jalapeno poppers|us:Stuffed jalapeno pepper|3 poppers=75;1 popper=25|jalapeno popper;stuffed jalapenos;jalapeno bites
Potato skins|us:Potato skins, with cheese|3 skins=135;1 skin=45|loaded potato skins
Potato bake|us:Potato, scalloped, NFS|1 cup=250;1 serve=200|scalloped potatoes;potato gratin;potatoes au gratin;creamy potato bake;cheesy potato bake;dauphinoise potatoes
Calzone|us:Calzone, with meat and cheese|1/2 calzone=212;1 calzone=424|calzones;folded pizza
Beef wellington|us:Beef wellington|1 slice=116|
Chicken cacciatore|us:Chicken or turkey cacciatore|1 cup=244|
Gumbo|us:Gumbo with rice|1 cup=244;1 bowl=400|seafood gumbo;chicken gumbo
Jambalaya|us:Jambalaya with meat and rice|1 cup=244;1 bowl=400|chicken jambalaya
Adobo|us:Adobo, with rice|1 cup=244;1 bowl=400|chicken adobo;pork adobo;filipino adobo
Orange chicken|us:Orange chicken|1 cup=252|
Sweet and sour pork|us:Sweet and sour pork|1 cup=226;1 takeaway container=450|sweet and sour pork from chinese;sweet n sour pork
Sweet and sour chicken|us:Sweet and sour chicken or turkey|1 cup=252;1 takeaway container=450|sweet n sour chicken
General Tso chicken|us:General Tso chicken|1 cup=146|general tsos chicken
Egg foo young|us:Chicken egg foo yung|1 patty=86;1 cup=175|egg foo yung;egg fu yung
Vegetable tempura|us:Vegetable tempura|1 cup=63;1 serve=150|tempura;tempura vegetables;tempura veggies;veggie tempura
Bibimbap|us:Bibimbap, Korean|1 bowl=400;1 cup=162|bibimbab;dolsot bibimbap
Tteokbokki|us:Dukboki or Tteokbokki, Korean|1 cup=250;1 bowl=300|tteokboki;rice cakes in spicy sauce;topokki;korean rice cakes
Congee|us:Congee, with meat, poultry, and/or seafood|1 bowl=400;1 cup=255|jook;rice porridge;chicken congee
Miso ramen bowl|us:Ramen bowl with meat and egg|1 bowl=600;1 cup=245|ramen with egg;pork ramen;shoyu ramen with egg;tonkotsu ramen with egg
Wonton soup|us:Soup, wonton|1 bowl=400;1 cup=245|short soup;wonton broth
Egg drop soup|us:Soup, egg drop|1 bowl=400;1 cup=245|egg flower soup
Dosa|us:Dosa, plain|1 medium=80;1 large=155|dosas;plain dosa;dosai
Masala dosa|us:Dosa, with filling|1 medium=267;1 large=523|filled dosa;potato dosa
Idli|us:Idli|2 idlis=76;1 idli=38|idlis;idly
Vada|us:Vada|1 vada=30;2 vadas=60|medu vada;vadai;vada pav
Puri|us:Bread, puri|1 puri=36|poori;bhatura;pani puri
Tzatziki|us:Tzatziki dip|1 tablespoon=15;1 tub=70|tzatziki dip;tatziki;cacik;yoghurt dip
Kibbeh|us:Kibby, Puerto Rican style|1 kibbeh=55;2 kibbeh=110|kibbe;kibbi;kibbeh balls
Baklava|us:Baklava|1 piece=80|baclava
Lamb skewers|us:Lamb shish kabob with vegetables, excluding potatoes|1 skewer=100;2 skewers=202|lamb kofta;kofta;koftas;lamb koftas;lamb skewer;shish kebab;lamb shish
Chicken skewers|us:Chicken or turkey shish kabob with vegetables, excluding potatoes|1 skewer=100;2 skewers=202|chicken skewer;shish tawook;shish taouk;chicken shish;yakitori;chicken yakitori
Beef skewers|us:Beef shish kabob with vegetables, excluding potatoes|1 skewer=100;2 skewers=202|beef skewer;beef kebabs on a stick
Crab cake|us:Crab, cake|1 cake=85|crab cakes
Ceviche|us:Ceviche|1 cup=250;1/2 cup=125|fish ceviche;kingfish ceviche
Bouillabaisse|us:Soup, bouillabaisse|1 bowl=400;1 cup=255|fish stew;seafood stew
Clam chowder|us:Soup, New England clam chowder|1 bowl=400;1 cup=255|seafood chowder;fish chowder;chowder;creamy seafood soup
Mushroom soup|us:Soup, cream of mushroom|1 bowl=400;1 cup=255|cream of mushroom soup;creamy mushroom soup
Broccoli soup|us:Soup, broccoli cheese|1 bowl=400;1 cup=255|broccoli and cheese soup;cream of broccoli soup;broccoli cheddar soup
Borscht|us:Soup, borscht|1 bowl=400;1 cup=245|borsch;beetroot soup
Gazpacho|us:Soup, gazpacho|1 bowl=400;1 cup=245|cold tomato soup
Pierogi|us:Pierogi|5 pierogi=200;1 pierogi=40|pierogis;perogies
Ravioli|us:Ravioli, meat-filled, with tomato sauce or meat sauce|1 cup=250;1 bowl=350|beef ravioli;ravioli with sauce;agnolotti
Cheese ravioli|us:Ravioli, cheese-filled, with tomato sauce|1 cup=250;1 bowl=350|spinach and ricotta ravioli;ricotta ravioli
Tortellini|us:Tortellini, meat-filled, with tomato sauce|1 cup=210;1 bowl=350|beef tortellini;chicken tortellini;tortelloni
Cheese tortellini|us:Tortellini, cheese-filled, meatless, with tomato sauce|1 cup=250;1 bowl=350|spinach and ricotta tortellini
Cannelloni|us:Manicotti, cheese-filled, with tomato sauce, meatless|1 cannelloni=143;2 cannelloni=286|ricotta cannelloni;beef cannelloni
Shrimp scampi|us:Shrimp scampi|1 cup=250;5 prawns=75|prawn scampi;garlic butter prawns
Pastrami|us:Pastrami, NFS|1 slice=28;1 serve=84|sliced pastrami
Beef jerky|us:Beef jerky|1 cup=90;1 packet=50|jerky;biltong
Chicken jerk|us:Chicken thigh, baked, broiled, or roasted, skin eaten, from raw|1 thigh=80;1 large thigh=105|jerk chicken
Red velvet cake|us:Cake or cupcake, red velvet|1 cupcake=90;1 slice=120|red velvet;red velvet cupcake
Pecan pie|us:Pie, pecan|1 slice=150|
Pumpkin pie|us:Pie, pumpkin|1 slice=150|
Key lime pie|us:Pie, key lime|1 slice=150|lime pie
Banana split|us:Banana split|1 banana split=490|
Creme brulee|us:Creme brulee|1 ramekin=130;1 cup=260|
Apple strudel|us:Strudel, apple|1 piece=125|strudel
Sangria|us:Sangria, red|1 glass=228|red sangria;white sangria
Margarita|us:Margarita|1 drink=225|margaritas;frozen margarita
Mojito|us:Mojito|1 drink=225|mojitos
Pina colada|us:Pina Colada|1 drink=225|pina coladas
Martini|us:Martini|1 drink=120|dry martini;dirty martini;gin martini;vodka martini
Daiquiri|us:Daiquiri|1 drink=225|strawberry daiquiri;frozen daiquiri
Bloody mary|us:Bloody Mary|1 drink=225|
Gin and tonic|us:Gin and tonic|1 drink=225|gin and tonics;g and t;gin tonic;vodka tonic;vodka and tonic;vodka and lemonade;gin and lemonade
White russian|us:White Russian|1 drink=225|
Yorkshire pudding|uk:Yorkshire pudding, made with whole milk|1 pudding=30|yorkshire puddings;yorkie pudding
Toad in the hole|uk:Toad in the hole, homemade|1 serve=250|
Bubble and squeak|uk:Bubble and squeak, fried in sunflower oil, homemade|1 cup=200|
Cauliflower cheese|uk:Cauliflower cheese, made with whole milk, homemade|1 cup=240;1 serve=200|cheesy cauliflower;cauliflower bake
Welsh rarebit|uk:Welsh rarebit, homemade|1 slice=80|cheese on toast;cheesy toast;rarebit
Haggis|uk:Haggis, boiled|1 serve=150|
Fish pie|uk:Pie, fish, white fish, homemade|1 serve=300|fishermans pie;seafood pie
Kedgeree|uk:Kedgeree, homemade|1 bowl=300|
Lancashire hotpot|uk:Lancashire hotpot, homemade|1 serve=300|hotpot
Coronation chicken|uk:Coronation chicken, homemade|1/2 cup=120|
Pork pie|uk:Pork pie, individual|1 pie=140|
Ratatouille|uk:Ratatouille, homemade|1 cup=215|
Cheese souffle|uk:Souffle, cheese, homemade|1 serve=120|souffle
Chicken balti|uk:Curry, chicken balti, retail|1 cup=275;1 serve=350|balti;chicken bhuna;bhuna;jalfrezi;chicken jalfrezi;chicken madras
Chicken biryani|uk:Biryani, chicken, takeaway|1 cup=200;1 takeaway container=450|biryani;beef biryani;goat biryani;vegetable biryani;hyderabadi biryani
Lamb biryani|uk:Curry, lamb biryani, homemade|1 cup=200;1 takeaway container=450|
Bombay potato|uk:Curry, Bombay potato, homemade|1 cup=200|bombay potatoes;aloo gobi;aloo;aloo matar;potato curry
Chana masala|uk:Curry, chick pea, whole and potato, homemade|1 cup=200;1 bowl=350|chickpea curry;chana;chole;channa masala
Pilau rice|uk:Rice, pilau, plain, homemade|1 cup=180|pilaf;rice pilaf;saffron rice;yellow rice
Raita|uk:Raita, homemade|1 tablespoon=20;1 small tub=100|cucumber raita;mint yoghurt
Lassi|uk:Lassi, sweetened|1 glass=300|mango lassi;sweet lassi
Papadum|uk:Papadums, takeaway|1 papadum=12;4 papadums=48|pappadum;pappadums;papadums;poppadom;poppadoms
Onion bhaji|uk:Pakora/bhajia, onion, fried in vegetable oil, homemade|1 bhaji=45;3 bhajis=135|onion bhajis;bhaji;bhajis
Peshwari naan|uk:Bread, naan, peshwari naan, takeaway and retail|1 naan=130|sweet naan
Flapjack|uk:Flapjacks, homemade|1 flapjack=60|oat slice;flapjacks;muesli slice
Shortbread|uk:Shortbread|1 finger=20|shortbread biscuit;shortbread finger
Bakewell tart|uk:Tart, bakewell, homemade|1 slice=100|frangipane tart;almond tart
Treacle tart|uk:Treacle tart, homemade|1 slice=100|golden syrup tart
Spotted dick|uk:Pudding, spotted dick, homemade|1 serve=120|suet pudding
Digestive biscuit|uk:Biscuits, digestive, plain|1 biscuit=15;2 biscuits=30|digestives;digestive;digestive biscuits;wheatmeal biscuit
Chocolate digestive|uk:Biscuits, digestive, half coated in chocolate|1 biscuit=17;2 biscuits=34|chocolate digestives;choc digestive;chocolate wheaten;chocolate wheatens
Jaffa cake|uk:Jaffa cakes|1 cake=12;3 cakes=36|jaffa cakes
"""
