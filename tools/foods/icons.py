"""Packets people name without saying who makes them: "a mint slice", "burger rings", "a splice". The figures are the
packet's own row out of Open Food Facts, by its barcode. barcode | name | maker | what it comes in | its other names"""
ICONS = """
9310072013312|Mint Slice|Arnott\u2019s|1 biscuit=15.4;2 biscuits=30.8|mint slices;mint slice biscuit
9310072001777|Scotch Finger|Arnott\u2019s|1 biscuit=17;2 biscuits=34|scotch fingers;scotch finger biscuit
9310072002095|Kingston|Arnott\u2019s|1 biscuit=13.3;2 biscuits=26.6|kingston biscuit;kingstons;kingston biscuits
9310072001005|Monte Carlo|Arnott\u2019s|1 biscuit=20.8;2 biscuits=41.6|monte carlos;monte carlo biscuit
9310072023496|Iced Vovo|Arnott\u2019s|1 biscuit=13;2 biscuits=26|iced vovos;iced vo vo
9310072020945|Wagon Wheel|Arnott\u2019s|1 wagon wheel=48;1 mini=24|wagon wheels
9310072029597|Tiny Teddy Honey|Arnott\u2019s|1 packet=25|tiny teddies;tiny teddy;tiny teddys;teddy biscuits
9310072032245|TeeVee Snacks|Arnott\u2019s|1 serve=25|teevee snack;tee vee snacks;tv snacks
9310072000862|Delta Cream|Arnott\u2019s|1 biscuit=18;2 biscuits=36|delta creams
9310072032542|Tina Wafer|Arnott\u2019s|1 serve=16.7|tina wafers
9310072001579|Choc Ripple|Arnott\u2019s|1 serve=17.8|choc ripple biscuit;choc ripples;choc ripple biscuits
9310072000954|Milk Arrowroot|Arnott\u2019s|2 biscuits=24.3|arrowroot biscuit;milk arrowroot biscuit;arrowroot biscuits
9310072026404|Jatz|Arnott\u2019s|6 biscuits=25|jatz crackers
9310072026428|Savoy|Arnott\u2019s|6 biscuits=25|savoys;savoy crackers;savoy biscuits
9310072024127|Shapes, BBQ|Arnott\u2019s|1 serve=25|shapes;arnotts shapes;bbq shapes;barbecue shapes;barbeque shapes
9310072028903|Shapes, Pizza|Arnott\u2019s|1 serve=25|pizza shapes
9310072026312|Shapes, Chicken Crimpy|Arnott\u2019s|6 biscuits=25|chicken crimpy;chicken crimpy shapes;chicken crimpies;chicken shapes
9310072026282|Shapes, Cheddar|Arnott\u2019s|1 serve=25|cheddar shapes;cheese shapes
9310072023205|Shapes, Nacho Cheese|Arnott\u2019s|1 serve=25|nacho cheese shapes;nacho shapes
9310072004051|Vita-Weat Original|Arnott\u2019s|4 biscuits=23|vita weat crackers;vita weat original
9310072013602|Cruskits|Arnott\u2019s|2 biscuits=11.4|cruskit
9310015248757|Burger Rings|Smith\u2019s|1 serve=27;1 bag=90;1 small bag=45|burger ring
9310015257704|Cheese and Bacon Balls|Cheetos|1 small packet=17;1 bag=90|cheese and bacon ball;cheese n bacon balls
9310988006781|Cheezels|Cheezels|1 serve=25;1 box=125|cheezel;cheesels;cheezles
9310015243653|Twisties, Cheese|Twisties|1 serve=27;1 bag=90|twisties;cheese twisties;twistie
9310015248771|Twisties, Chicken|Twisties|1 serve=27;1 bag=90|chicken twisties
9310988014014|CC\u2019s, Tasty Cheese|CC\u2019s|1 serve=25;1 bag=175|ccs;tasty cheese ccs;cc chips
9310015248849|Grain Waves, Sour Cream and Chives|Sunbites|12 chips=28;1 bag=170|grain waves;grainwaves;grain wave chips
9310015241888|Smith\u2019s Original|Smith\u2019s|1 serve=27;1 bag=170;1 small bag=45|smiths original;smiths original chips;smiths crinkle cut
9310015241895|Smith\u2019s Salt and Vinegar|Smith\u2019s|1 serve=27;1 bag=170;1 small bag=45|smiths salt and vinegar;smiths salt and vinegar chips
9310015240614|Red Rock Deli Sea Salt|Red Rock Deli|1 serve=28;1 bag=165|red rock deli chips;red rock deli;red rock chips
9310015240645|Red Rock Deli Sweet Chilli and Sour Cream|Red Rock Deli|1 serve=28;1 bag=165|red rock deli sweet chilli;sweet chilli and sour cream chips;sweet chilli red rock deli
9310988019200|Kettle Sea Salt|Kettle|1 serve=25;1 bag=175|kettle chips;kettle sea salt;kettles
9310015241925|Doritos, Cheese Supreme|Doritos|1 serve=27;1 bag=170|doritos;cheese supreme;dorito;doritos cheese supreme
8886467103414|Pringles, Original|Pringles|1 serve=25;1 small tube=53;1 tube=134|pringles;pringle;original pringles
8886467103421|Pringles, Sour Cream and Onion|Pringles|1 serve=25;1 small tube=53;1 tube=134|sour cream and onion pringles;sour cream pringles
9300682035767|M&M\u2019s, Peanut|M&M\u2019s|1 serve=25;1 bag=46|peanut m and ms;peanut m and m s
9300682057660|M&M\u2019s, Milk Chocolate|M&M\u2019s|1 serve=25;1 bag=49|m and ms;m and m s;m and m;milk chocolate m and ms
9300613105460|Skittles|Skittles|1 serve=25;1 bag=45|skittle
93685061|Freddo|Cadbury|1 small frog=12;1 frog=35|freddo frog;freddo frogs;freddos;freddo the frog
93685559|Caramello Koala|Cadbury|1 koala=15;1 large koala=35|caramello koalas;caramel koala
9300617322863|Crunchie|Cadbury|1 bar=50;1 small bar=15|crunchies;crunchie bar
9300617045182|Cherry Ripe|Cadbury|1 bar=47|cherry ripes;cherry ripe bar
93617406|Flake bar|Cadbury|1 bar=30;1 small bar=14|cadbury flake;chocolate flake
9300617408710|Twirl|Cadbury|1 packet=39;1 finger=19.5|twirl bar;twirls
9300617301448|Boost bar|Cadbury|1 bar=50|cadbury boost;boost chocolate bar;boost bars
9300617408642|Picnic|Cadbury|1 bar=46;1 small bar=15|picnic bar;cadbury picnic
9300617301530|Turkish Delight|Fry\u2019s|1 bar=50|frys turkish delight;turkish delight bar;chocolate turkish delight
93685740|Furry Friends|Cadbury|1 bar=20|furry friend;cadbury furry friends
9300617304043|Cadbury Favourites|Cadbury|2 pieces=25|cadbury favourite;box of favourites
9300617293767|Caramilk|Cadbury|1 bar=45;1 serve=25|caramilk bar;caramilk chocolate
9300617065074|Top Deck|Cadbury|1 serve=25;1 bar=45|topdeck;cadbury top deck
9300617065173|Black Forest chocolate|Cadbury|4 squares=25|cadbury black forest
9300617065029|Fruit and Nut chocolate|Cadbury|1 serve=25|cadbury fruit and nut;fruit and nut chocolate
9300605151161|Fantales|Allen\u2019s|1 serve=25|fantale
9300605012554|Minties|Allen\u2019s|1 serve=20|mintie
9300617042884|Clinkers|Pascall|4 clinkers=25|clinker
9300684111032|Golden Rough|Nestl\u00e9|1 golden rough=20|golden roughs
9300605042360|Allen\u2019s Party Mix|Allen\u2019s|1 serve=25|allens party mix;allen s party mix
9300605042391|Snakes Alive|Allen\u2019s|2 snakes=25|allens snakes;snake lollies;snakes lollies;lolly snakes;snakes alive;killer pythons;killer python;natural confectionery snakes
49814521|Chupa Chup|Chupa Chups|1 lollipop=12|chupa chups;chupa chup lollipop;lollipop
9300698502444|Kinder Bueno|Kinder|1 packet=43;1 finger=21.5|bueno;kinder buenos
34000405688|Reese\u2019s Peanut Butter Cups|Reese\u2019s|2 cups=31|reeses;reeses peanut butter cups;reeses cups;reeses pieces;peanut butter cups
80050278|Ferrero Rocher|Ferrero|1 chocolate=12.5;3 chocolates=37.5|ferrero rochers;ferrero;rocher
4008400180724|Raffaello|Ferrero|1 piece=10|raffaellos
76145513|Toblerone|Toblerone|1 bar=50;1 serve=25|toblerones
9300682051385|Twix|Mars|1 packet=46;1 finger=23|twix bar;twixes
9300682060929|Snickers|Mars|1 bar=44|snickers bar;snicker;snickers bars
93682459|Mars Bar|Mars|1 bar=47;1 small bar=18|mars;mars bars
9300682059091|Milky Way|Mars|1 bar=22.5|milky way bar;milky ways
9300605158290|KitKat Chunky|Nestl\u00e9|1 bar=48|kit kat chunky;chunky kit kat;chunky kitkat
9300605048522|Roll-Ups|Uncle Tobys|1 roll up=15.6|roll up;rollups;roll ups;fruit roll up;uncle tobys roll ups
9300605148338|Le Snak|Uncle Tobys|1 le snak=22|le snack;le snaks;cheese dip and crackers;cheese and biscuit dip
9300652802542|Up & Go Energize, choc|Sanitarium|1 carton=250;1 big carton=350|up and go energize;up and go energise;protein up and go;up and go protein
9300652804539|Up & Go|Sanitarium|1 carton=250;1 big carton=350|up and go;up n go;up and goes;chocolate up and go;vanilla up and go;banana up and go;strawberry up and go
9300605120693|Nesquik powder|Nestl\u00e9|2 teaspoons=11|nesquik;nesquick;strawberry nesquik;chocolate nesquik
9300830037452|Cup a Soup, pumpkin|Continental|1 cup=250|cup a soup;cuppa soup;cup a soups;packet soup
9300830061662|Splice|Streets|1 splice=57|splice ice cream;pine lime splice;splices
9300830089222|Paddle Pop, rainbow|Streets|1 paddle pop=52|paddle pop;paddle pops;rainbow paddle pop;banana paddle pop
9300830060733|Paddle Pop, chocolate|Streets|1 paddle pop=63|chocolate paddle pop
9310016801098|Golden Gaytime|Streets|1 gaytime=78|gaytime;gay time;golden gay time;golden gaytimes
9300830025343|Magnum, almond|Streets|1 magnum=83|almond magnum;magnum almond
9310016800701|Magnum, mini classic|Streets|1 mini magnum=47|mini magnum;magnum mini;mini magnums
9300830000968|Cornetto|Streets|1 cornetto=75|cornettos;vanilla cornetto
9310080031933|Drumstick ice cream|Peters|1 drumstick=74|vanilla drumstick;chocolate drumstick
9347043002570|Maxibon|Peters|1 maxibon=94|maxibons;maxi bon;vanilla maxibon
9310016803054|Calippo|Streets|1 calippo=105|calippos;calipo
9300648340300|Zooper Dooper|Zooper Dooper|1 zooper dooper=70|zooper doopers;zuper duper;super dooper
9310080104026|Frosty Fruits|Peters|1 frosty fruit=83|frosty fruit;frosty fruits ice block
8714100895252|Viennetta|Streets|1 slice=80|vienetta
9310653104071|Chobani Fit|Chobani|1 tub=170|chobani fit yoghurt;chobani fit yogurt
9344962001738|YoPRO, vanilla|Danone|1 tub=160;1 cup=250|yopro;yo pro;yopro yoghurt;yo pro yoghurt;vanilla yopro;yopro vanilla
9344962001745|YoPRO, strawberry|Danone|1 tub=160;1 cup=250|strawberry yopro;yopro strawberry
9310354980202|Jalna Greek yoghurt|Jalna|1 serve=60;1 cup=250|jalna;jalna yoghurt;jalna yogurt;jalna greek
9310036017691|Vaalia vanilla yoghurt|Vaalia|1 serve=150|vaalia;vaalia yoghurt;vaalia yogurt
9344962000021|Activia|Danone|1 tub=125|activia yoghurt;activia yogurt
9300658228537|Farmers Union Greek yoghurt|Farmers Union|1 serve=125;1 cup=250|farmers union yoghurt;farmers union greek;farmers union yogurt;farmers union greek yogurt
888849001538|Quest bar|Quest|1 bar=60|quest protein bar;quest bars
722252100900|Clif bar|Clif|1 bar=68|cliff bar;clif bars
5060811383292|Grenade bar|Grenade|1 bar=60|grenade protein bar;grenade bars;carb killa
9314549903953|Musashi high protein bar|Musashi|1 bar=90|musashi bar;musashi protein bar;musashi bars
9330171021940|BSc low carb bar|BSc|1 bar=60|bsc bar;bsc protein bar;body science bar
9319133332010|Carman\u2019s muesli bar|Carman\u2019s|1 bar=45|carmans muesli bar;carmans bar;carmans muesli bars
8410076601636|Nature Valley bar|Nature Valley|1 packet=42;1 bar=21|nature valley;nature valley bars
8852756304015|LCMs|Kellogg\u2019s|1 bar=26|lcm;lcm bar;lcms bar;rice bubble bar
89686170726|Indomie Mi Goreng|Indomie|1 packet=80;1 jumbo packet=120|indomie;indomie noodles;mi goreng;mi goreng noodles;migoreng;indomie mi goreng
9310114022937|Four\u2019n Twenty pie|Four\u2019N Twenty|1 pie=175|four n twenty pie;four and twenty pie;four n twenty;4 n 20 pie;footy pie
9310663406905|Mrs Mac\u2019s beef pie|Mrs Mac\u2019s|1 pie=175|mrs macs pie;mrs macs;mrs mac pie
9310081760092|Chiko Roll|Chiko|1 roll=162|chiko;chiko rolls;chico roll
9310081403081|Birds Eye fish fingers|Birds Eye|3 fingers=75|birds eye fish finger
9311594019745|Primo chicken dippers|Primo|1 packet=50|chicken dippers;chicken dipper;le snak chicken dippers
9300650431812|Philadelphia cream cheese|Philadelphia|1 serve=25|philadelphia;philly;philly cheese;philly cream cheese
3073781180237|The Laughing Cow|The Laughing Cow|1 triangle=16|laughing cow;laughing cow cheese;laughing cow triangle
3073780968508|Mini Babybel|Babybel|1 babybel=20|babybel;baby bel;babybels;mini babybel
9310264910009|Bega Stringers|Bega|1 stick=20|bega stringer;stringers;cheese stringers;bega cheese stick
93248549|VB|Victoria Bitter|1 stubby=375;1 schooner=425;1 pint=570;1 pot=285|victoria bitter;v b;vb stubby;can of vb
9320000504393|Carlton Dry|Carlton|1 bottle=330;1 can=375;1 schooner=425|carlton dry beer;carlton dry stubby
75032715|Corona|Corona|1 bottle=355|coronas;corona beer;corona extra
4901004006813|Asahi Super Dry|Asahi|1 bottle=330;1 can=500|asahi;asahi beer;asahi super dry
9329982025728|Hard Rated, alcoholic lemon zero sugar|Hard Rated|1 can=330|hard rated zero;hard rated zero sugar
9329982024684|Vodka Cruiser, zero sugar|Vodka Cruiser|1 bottle=275|vodka cruiser zero;cruiser zero;vodka cruiser zero sugar
9310495075805|Smirnoff Ice|Smirnoff|1 bottle=300|smirnoff ice red;smirnoff ice original
9316417002294|Jim Beam and Cola|Jim Beam|1 can=375|jim beam and cola can;jim beam can;jim beam and coke can
9310733001399|Jack Daniel\u2019s and no sugar cola|Jack Daniel\u2019s|1 can=375|jack daniels no sugar;jack daniels zero;jack daniels and coke zero
9316417009002|Canadian Club and Dry|Canadian Club|1 can=375|canadian club and dry;canadian club;cc and dry;canadian club can;canadian club and dry can
"""
