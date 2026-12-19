/* Maps, single lineups and one-man executes. Loaded by index.html before app.js; also require()-able from Node for the tests. */
/* ---------- maps ---------- */
const MAPS=[
 {id:'mirage',name:'Mirage',sub:'Desert town, mid-heavy',c1:'#a8742f',c2:'#e7c27a',sites:[['a','A site','Ramp, palace, stairs, jungle, CT'],['b','B site','Apartments, market, short, van'],['mid','Mid','Window, connector, short, top mid']]},
 {id:'inferno',name:'Inferno',sub:'Italian village, banana fights',c1:'#8f3520',c2:'#d9714a',sites:[['a','A site','Apartments, short, long, pit, arch'],['b','B site','Banana, car, coffins, CT, sandbags']]},
 {id:'dust2',name:'Dust II',sub:'Classic long-range duels',c1:'#98702f',c2:'#dcb46c',sites:[['a','A site','Long, short, cross, goose'],['b','B site','Tunnels, door, window, back plat'],['mid','Mid','Xbox, doors, CT mid, lower']]},
 {id:'nuke',name:'Nuke',sub:'Two-level reactor',c1:'#34525d',c2:'#7ea3ab',sites:[['a','A site','Hut, heaven, mini, main'],['b','B site','Ramp, decon, double doors'],['outside','Outside','Garage, mini, secret, main']]},
 {id:'ancient',name:'Ancient',sub:'Jungle temple ruins',c1:'#354d24',c2:'#7f9a55',sites:[['a','A site','Main, donut, temple, CT'],['b','B site','Ramp, cave, short, pillar'],['mid','Mid','Mid doors, red room, donut']]},
 {id:'anubis',name:'Anubis',sub:'Egyptian canals',c1:'#1b585c',c2:'#c49a4c',sites:[['a','A site','Main, heaven, walkway, connector'],['b','B site','Main, pillar, CT, connector'],['mid','Mid','Bridge, doors, canal']]},
 {id:'overpass',name:'Overpass',sub:'Urban canals and park',c1:'#4f575a',c2:'#9aa6a3',sites:[['a','A site','Long, truck, bank, divider'],['b','B site','Monster, heaven, pillar, barrels']]}
];
const TY={S:['smoke','Smoke'],F:['flash','Flash'],M:['molly','Molotov'],H:['he','HE']};

/* ---------- single lineups: [type, side, title, from, stand, aim, throw, note] ---------- */
const L={
'mirage-a':[
 ['S','T','CT smoke','T spawn','In the T spawn corner by the wall on the right side, back pressed into the corner.','Crosshair on the tip of the tall antenna on the building ahead, slightly to its left.','Jump-throw','Lands on CT spawn entrance; blocks the rotate from CT and Ticket.'],
 ['S','T','Jungle smoke','T spawn / top of ramp','On the A ramp side of T spawn, against the low wall next to the bush.','Small gap in the rooftop edge over the ramp, aligned with the left pole.','Jump-throw','Covers the jungle and connector exit; combine with the stairs smoke.'],
 ['S','T','Stairs smoke','T spawn','Against the left wall at the start of the ramp toward A.','Top-left corner of the wooden beam on the palace roofline.','Jump-throw','Blocks the stairs angle so ramp can push into the site.'],
 ['F','T','Palace pop-flash','Palace','Inside palace, two steps before the exit arch.','Upper edge of the arch, just above center.','Right click (underhand)','Pops as you swing; teammates on ramp should look away.'],
 ['M','T','Default plant molotov','A ramp','Top of the ramp at the edge of the wall to tetris.','Upper-right corner of the window frame over the site.','Left click','Burns the box behind the default plant spot.'],
 ['M','CT','Under palace molotov (retake)','Jungle','Behind the jungle cover at the corner closest to the site.','Lower edge of the palace balcony railing.','Left click','Denies the under-palace hide during a retake.']],
'mirage-b':[
 ['S','T','Market window smoke','Apartments','At the bottom of the apartments stairs, back against the wall.','Top corner of the chimney on the building across the site.','Jump-throw','Lands in front of market window; stops the AWP from window.'],
 ['S','T','Market door smoke','Apartments exit','In the doorway of apartments, against the left frame.','Corner where the roof meets the market wall.','Left click','Seals the market door rotate.'],
 ['S','T','Short (catwalk) smoke','B apartments','Against the right wall before the apartments drop.','Edge of the roof antenna above the short entrance.','Jump-throw','Cuts off the CT that pushes from short into B.'],
 ['F','T','B site flash over apartments','Apartments','In the last apartments room, by the window frame.','Top of the window opening, center.','Jump-throw','Blinds van and bench before entry.'],
 ['M','T','Van / bench molotov','Apartments','At the apartments exit, crouched on the left side.','Roof edge above the van.','Left click','Clears the van-bench default hiding spots.']],
'mirage-mid':[
 ['S','T','Window smoke','T spawn','On the left side of T spawn, against the corner of the small wall by the bench.','Top of the pole on the building ahead, slightly right of the tip.','Jump-throw','The classic mid control smoke: blinds the sniper window.'],
 ['S','T','Top mid / connector smoke','Top mid','At the start of top mid, back to the wall on the left.','Dark spot on the roof edge between the two windows.','Left click','Blocks connector and jungle sightline onto mid.'],
 ['S','T','Short / catwalk smoke','Top mid','In front of the stairs to top mid, against the box.','Crack in the arch over the catwalk.','Jump-throw','Lets your team take underpass and B short.'],
 ['F','T','Mid pop-flash','Top mid','Behind the corner at top mid.','Straight up above the corner edge.','Right click (underhand)','For the swing into mid when window and connector are smoked.']],
'inferno-a':[
 ['S','T','CT smoke','Second mid','On the left side of second mid, against the planter.','Top of the tower window to the left of the roof.','Jump-throw','Lands deep CT; cuts the CT rotate.'],
 ['S','T','Arch (library) smoke','Second mid','On the right side of second mid by the door frame.','Right roof edge above the arch.','Jump-throw','Blocks arch and library angles.'],
 ['S','T','Long / moto smoke','Apartments','At the end of apartments before the balcony drop.','Top-left of the wooden balcony post.','Left click','Covers the long-to-pit angle.'],
 ['M','T','Pit molotov','Apartments balcony','On the balcony, left of the window.','Upper corner of the far wall above pit.','Left click','Flushes the pit player.'],
 ['F','T','Short A pop-flash','Short','At the end of short, right side.','Above the corner of the arch.','Right click (underhand)','Swing out onto site after it pops.']],
'inferno-b':[
 ['M','T','Car molotov','Banana','In the middle of banana, behind the sandbags.','Top of the far roofline above car.','Jump-throw','Burns car so the site can be entered.'],
 ['S','T','Coffins smoke','Banana','Halfway up banana, right wall.','Tip of the church cross on the skyline.','Jump-throw','Blocks the coffins angle.'],
 ['S','T','CT smoke','Banana','Bottom of banana, against the left wall.','Right corner of the church tower roof.','Jump-throw','Seals the CT rotate into B.'],
 ['F','T','Banana flash','Banana','Bottom of banana near the corner.','High above the banana corner.','Left click','Clears the top banana defender.'],
 ['M','CT','Banana molotov','B site / CT','At the edge of B site toward banana.','Middle of the top of the banana wall.','Left click','Classic CT delay on banana.']],
'dust2-a':[
 ['S','T','CT smoke (from long)','Long A','At long corner, back against the wall by the blue container.','Top of the tall pole beyond the site.','Jump-throw','Lands at CT spawn entrance.'],
 ['S','T','Cross smoke','Long doors','Inside long doors, against the right side.','Left edge of the building roof across long.','Left click','Lets teammates cross from short to long.'],
 ['F','T','Long corner flash','Long doors','Behind long doors.','Up and over the doors toward the corner.','Right click (underhand)','For pushing the corner past long doors.'],
 ['M','T','Goose molotov','Long A','At the end of long near the pit.','Upper edge of the A site wall above goose.','Left click','Clears the goose position.'],
 ['S','T','CT smoke (from short)','Short A','Top of the short stairs, against the left wall.','Top of the antenna in the distance.','Jump-throw','Used for an A short execute.']],
'dust2-b':[
 ['S','T','B doors smoke','Upper tunnels','At the exit of upper tunnels, right wall.','Edge of the door frame above.','Left click','Blocks the B door rotate.'],
 ['S','T','B window smoke','Upper tunnels','Back corner of upper tunnels.','Top-left of the window ledge.','Jump-throw','Blinds the window position.'],
 ['F','T','Tunnels pop-flash','Upper tunnels','Inside tunnels, one step from the exit.','Top of the exit opening.','Right click (underhand)','Swing out right after it pops.'],
 ['M','T','Back plat molotov','Upper tunnels','At the tunnel exit, left side.','Top of the far wall over back plat.','Jump-throw','Clears back plat.']],
'dust2-mid':[
 ['S','T','Xbox smoke','T spawn / outside tunnels','Near the T spawn barrier on the mid side.','Top of the arch toward mid doors.','Jump-throw','Lands at xbox; covers the mid cross.'],
 ['S','T','Mid doors smoke','Top mid','At top mid, against the left wall.','Gap between the mid doors.','Left click','Blocks the AWP watching mid doors.'],
 ['F','T','Long corner flash','Outside long','Before the long doors.','Up over the doors.','Right click (underhand)','Helps take long control.'],
 ['M','CT','Lower tunnels molotov','CT mid','At the CT side of mid.','Lower tunnel entrance.','Left click','Delays a lower tunnels push.']],
'nuke-a':[
 ['S','T','Heaven smoke','Outside / lobby','At the edge of lobby by the squeaky door.','Top of the window above the site.','Jump-throw','Blinds heaven.'],
 ['S','T','CT smoke','Lobby','Against the wall in lobby near the stairs.','Top corner of the ceiling beam.','Jump-throw','Blocks the CT rotate onto A.'],
 ['S','T','Mini / main smoke','Lobby','At the entrance of lobby.','Edge of the roof hole.','Left click','Covers the mini angle.'],
 ['F','T','Hut flash','Hut','Inside the hut.','Above the hut door.','Right click (underhand)','For the hut exit push.']],
'nuke-b':[
 ['S','T','Ramp smoke','Ramp','Top of ramp, left side.','Top of the far ramp wall.','Left click','Blocks the ramp crossfire.'],
 ['F','T','Ramp flash','Ramp','Bottom of ramp, behind the box.','Up above the ramp corner.','Right click (underhand)','Used for taking ramp.'],
 ['M','T','B default molotov','Ramp','At the bottom of ramp.','Top of the doorway into B.','Left click','Clears the default spot.']],
'nuke-outside':[
 ['S','T','Garage smoke','T roof / outside','On T roof, by the edge.','Corner of the garage door.','Jump-throw','Part of the outside smoke wall.'],
 ['S','T','Mini smoke','T roof','On T roof, near the ladder.','Right edge of the silo.','Jump-throw','Blocks the mini angle.'],
 ['S','T','Secret smoke','T roof','On T roof, center.','Top of the far wall over secret.','Jump-throw','Final smoke of the outside wall.']],
'ancient-a':[
 ['S','T','CT smoke','A main','At the start of A main, against the right wall.','Top of the temple pillar.','Jump-throw','Lands in front of CT spawn.'],
 ['S','T','Donut smoke','A main','In A main, left of the stairs.','Gap in the vegetation above donut.','Left click','Blocks the donut rotate.'],
 ['F','T','A main pop-flash','A main','At the top of A main.','Above the main exit.','Right click (underhand)','Clears the site entry.']],
'ancient-b':[
 ['S','T','CT smoke (B)','B ramp','At the top of the B ramp, left side.','Top of the far pillar beyond B.','Jump-throw','Seals the CT rotate.'],
 ['S','T','Cave smoke','B ramp','Halfway up the ramp.','Edge of the roof over cave.','Left click','Blocks the cave angle.'],
 ['M','T','Pillar molotov','B ramp','Top of ramp.','Top-left corner of the pillar.','Left click','Clears the pillar spot.']],
'ancient-mid':[
 ['S','T','Mid doors smoke','T spawn / mid','At the start of mid, against the wall.','Top of the mid door arch.','Jump-throw','Lets your team cross mid.'],
 ['S','T','Red room smoke','Mid','In the middle of mid, right side.','Corner of the red room roof.','Left click','Blocks the red room angle.'],
 ['F','T','Mid pop-flash','Mid','Behind mid cover.','Up above the corner.','Right click (underhand)','For the mid push.']],
'anubis-a':[
 ['S','T','Heaven smoke','A main','In A main, against the left wall.','Top edge of the heaven balcony.','Jump-throw','Blinds heaven.'],
 ['S','T','CT smoke','A main','At the end of A main.','Top of the far roof.','Jump-throw','Seals the CT rotate.'],
 ['F','T','A main pop-flash','A main','Behind the main corner.','Above the corner.','Right click (underhand)','Site entry flash.']],
'anubis-b':[
 ['S','T','CT smoke','B main','At the start of B main.','Top of the far column.','Jump-throw','Seals the CT rotate onto B.'],
 ['S','T','B connector smoke','B main','In B main, right side.','Top of the connector arch.','Left click','Blocks the connector rotate.'],
 ['M','T','Pillar molotov','B main','At the exit of B main.','Top of the pillar.','Left click','Clears the pillar position.']],
'anubis-mid':[
 ['S','T','Mid doors smoke','Mid','At the start of mid.','Top of the door frame.','Jump-throw','Blocks the mid doors.'],
 ['F','T','Bridge flash','Mid','Under the bridge.','Above the bridge railing.','Right click (underhand)','For taking the bridge.']],
'overpass-a':[
 ['S','T','Bank smoke','Long A','At the end of long, against the wall.','Top of the bank building.','Jump-throw','Blocks the bank angle.'],
 ['S','T','Truck smoke','Long A','Mid-way down long.','Right edge of the truck roof.','Left click','Covers the truck spot.'],
 ['F','T','Long pop-flash','Long A','Behind the long corner.','Above the corner.','Right click (underhand)','Site entry flash.']],
'overpass-b':[
 ['S','T','Heaven smoke','Monster','At the exit of monster, left side.','Top of the heaven balcony.','Jump-throw','Blinds heaven.'],
 ['S','T','Bank smoke','Monster','In monster, against the right wall.','Top corner of the bank building.','Jump-throw','Blocks the bank rotate.'],
 ['M','T','Barrels molotov','Monster','At the monster exit.','Top of the barrels.','Left click','Clears the barrels spot.'],
 ['F','T','Monster pop-flash','Monster','Just inside monster.','Above the exit.','Right click (underhand)','Site entry flash.']]
};

/* ---------- one-man executes ----------
 [id, title, summary, what the team does, steps]
 a step is a lineup slug, or "slug|how to move to it from the previous spot" */
const EX={
'mirage-a':[['ramp-wall','A ramp wall','All smokes from T spawn, then the molotov from the top of ramp.','Ramp and palace players wait. When the stairs smoke blooms they swing together: palace clears default, ramp clears tetris and triple.',
 ['ct-smoke','jungle-smoke|Step to the ramp side of T spawn.','stairs-smoke|Walk to the left wall at the start of the ramp.','default-plant-molotov|Run up to the top of the ramp; throw as the team swings.']]],
'mirage-b':[['apps-b','Apartments B take','Everything from inside apartments, ending with the entry flash.','Two players stack at the apartments exit, one lurks short. Swing on the flash pop; short pushes when the short smoke lands.',
 ['market-window-smoke','market-door-smoke|Move to the apartments doorway.','short-catwalk-smoke|Step back to the right wall before the drop.','van-bench-molotov|Back to the exit, crouch on the left.','b-site-flash-over-apartments|Last room by the window: flash, team swings.']]],
'mirage-mid':[['mid-take','Mid control','One player takes all of mid’s sightlines so the team can walk out.','Team holds T spawn until the window smoke blooms, then takes top mid and underpass. Catwalk player waits for the short smoke.',
 ['window-smoke','top-mid-connector-smoke|Walk out to top mid, back to the left wall.','short-catwalk-smoke|Step in front of the stairs by the box.','mid-pop-flash|Behind the top-mid corner: flash and swing.']]],
'inferno-a':[['second-mid-a','A from second mid','Two smokes from second mid, then the short pop-flash.','Apartments group waits on the balcony; short group stacks. Everyone swings on the short flash pop.',
 ['ct-smoke','arch-library-smoke|Cross to the right side of second mid.','short-a-pop-flash|Run to the end of short, right side.']],
 ['apps-a','A from apartments','Long and pit utility from the balcony.','Short players push as the pit molotov lands; balcony drops after the smoke blooms.',
 ['long-moto-smoke','pit-molotov|Step onto the balcony, left of the window.']]],
'inferno-b':[['banana-b','Banana into B','Car first so the team can walk up banana, then seal the site.','Team walks up banana behind the car molotov, then swings onto B when the CT smoke blooms.',
 ['banana-flash','car-molotov|Move to the middle of banana behind sandbags.','coffins-smoke|Halfway up, right wall.','ct-smoke|Bottom of banana, left wall.']]],
'dust2-a':[['long-a','Long A execute','Take long, then smoke the site off from the long corner.','One player peeks the long corner after the flash; team runs long when the cross smoke blooms and enters on the CT smoke.',
 ['long-corner-flash','cross-smoke|Step inside long doors, right side.','ct-smoke-from-long|Run to long corner by the blue container.','goose-molotov|End of long by the pit.']]],
'dust2-b':[['tunnels-b','Tunnels B execute','All from upper tunnels.','Stack at the tunnel exit. Swing when the pop-flash goes off.',
 ['b-doors-smoke','b-window-smoke|Back corner of upper tunnels.','back-plat-molotov|Tunnel exit, left side.','tunnels-pop-flash|One step from the exit.']]],
'dust2-mid':[['mid-take','Mid control','Cut the mid sightlines for a split.','Team crosses to short or lower tunnels when the doors smoke blooms.',
 ['xbox-smoke','mid-doors-smoke|Walk to top mid, left wall.']]],
'nuke-a':[['lobby-a','Lobby A execute','Smokes from lobby, flash from hut.','Hut and main players wait. Swing on the hut flash.',
 ['heaven-smoke','ct-smoke|Wall near the lobby stairs.','mini-main-smoke|Lobby entrance.','hut-flash|Into the hut.']]],
'nuke-b':[['ramp-b','Ramp take','Flash, smoke, then clear default.','Ramp group swings on the flash and holds behind the smoke.',
 ['ramp-flash','ramp-smoke|Top of ramp, left side.','b-default-molotov|Bottom of ramp.']]],
'nuke-outside':[['outside-wall','Outside smoke wall','Three smokes from T roof that close outside.','Team runs to secret or the main door once the last smoke blooms.',
 ['garage-smoke','mini-smoke|Walk to the ladder side of T roof.','secret-smoke|Center of T roof.']]],
'ancient-a':[['main-a','A main execute','From A main.','Team stacks at main and swings on the flash.',
 ['ct-smoke','donut-smoke|Left of the stairs.','a-main-pop-flash|Top of main.']]],
'ancient-b':[['ramp-b','B ramp execute','From B ramp.','Team swings after the pillar molotov.',
 ['ct-smoke-b','cave-smoke|Halfway up the ramp.','pillar-molotov|Top of the ramp.']]],
'ancient-mid':[['mid-take','Mid control','Cut both mid angles.','Team walks out of mid on the flash.',
 ['mid-doors-smoke','red-room-smoke|Middle of mid, right side.','mid-pop-flash|Behind mid cover.']]],
'anubis-a':[['main-a','A main execute','From A main.','Swing on the flash.',['heaven-smoke','ct-smoke|End of A main.','a-main-pop-flash|Behind the main corner.']]],
'anubis-b':[['main-b','B main execute','From B main.','Swing after the pillar molotov.',['ct-smoke','b-connector-smoke|Right side of B main.','pillar-molotov|Exit of B main.']]],
'anubis-mid':[['mid-take','Mid control','Doors then bridge.','Take the bridge on the flash.',['mid-doors-smoke','bridge-flash|Under the bridge.']]],
'overpass-a':[['long-a','Long A execute','From long.','Swing on the long flash.',['truck-smoke','bank-smoke|End of long by the wall.','long-pop-flash|Behind the long corner.']]],
'overpass-b':[['monster-b','Monster execute','From monster.','Stack in monster, swing on the pop-flash.',['bank-smoke','heaven-smoke|Monster exit, left side.','barrels-molotov|At the exit.','monster-pop-flash|Just inside monster.']]]
};

if (typeof module !== 'undefined') module.exports = { MAPS, TY, L, EX };
