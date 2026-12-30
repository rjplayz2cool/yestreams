/* id, title, guests, era, kind (Grail / Wanted / Rumored / Snippet), base price, what the tracker says (reworded) */
const FILES=[
['loop10','Loop 10','','¥$','Snippet',90,'First Lester Nowhere loop given to Ye. It grew into Love Me The Most.'],
['witl','WHERE IS THE LOVE','','DONDA 2','Snippet',120,'Rough freestyle over an AllDay beat.'],
['sml','SO MUCH LOVE','','DONDA 2','Snippet',140,'Rough freestyle over an AllDay beat.'],
['gskit','Graduation (Skit)','','Graduation','Wanted',160,'Listed on an early Graduation tracklist.'],
['broke','Even More Broke Phi Broke (Skit)','DeRay Davis','Graduation','Wanted',190,'Likely follow-up to the Late Registration skits.'],
['again','Love Again [V2]','','¥$','Snippet',220,'Reference vocals from an unknown artist. Played on a Ty stream.'],
['hurry',"CAN'T HURRY LOVE [V8]",'','BULLY','Wanted',240,'The version sent off to be mixed.'],
['atl','ALL THE LOVE [V30]','Tony Williams','IN A PERFECT WORLD','Snippet',260,'Tony Williams reference with his own take on the hook.'],
['true7','TRUE LOVE [V7]','XXXTENTACION','DONDA 2','Wanted',290,'Early Ojivolta version, known from a filename.'],
['ily','I Love You','Leon Thomas & Ant Clemons','¥$','Rumored',320,'A voice memo said to exist by el gusto.'],
['easy','TOO EASY [V10]','DaBaby & Dem Jointz','DONDA 2','Wanted',390,'A second DaBaby version, known from a filename.'],
['lll5','Love Love Love [V5]','','YEBU','Wanted',650,'Track 1 on a July copy of YEBU made in Japan.'],
['ail','All In Love [V3]','James Blake','YEBU','Wanted',720,'Uses James Blake vocals from the WAR sessions.'],
['lmtm14','Love Me The Most [V14]','','¥$','Snippet',820,'Leon Thomas remix, played on a Ty stream.'],
['green','Green Eggs & Ham','State Of Mind','Before The College Dropout','Wanted',900,'His first studio track, written at 13.'],
['wly','We Love You [V4]','','¥$','Snippet',920,'Later version with Camper production.'],
['valley','Through The Valley','Momo Boyd','JESUS IS KING','Wanted',960,'Momo Boyd says a version with a Kanye verse exists.'],
['remote','Remote Control [V20]','ref. Lil Nas X','Donda','Wanted',1000,'One of four Lil Nas X references.'],
['lll10','LOVE LOVE LOVE [V10]','','BULLY','Rumored',1200,'According to Hogan, brought back for BULLY over a Fat Money reference.'],
['ulie','Ultimate Lie [V4]','ref. Young Thug','SWISH','Wanted',1300,'Played by Che Pope on a live in 2020.'],
['thug','??? (Young Thug)','Young Thug','JESUS IS KING','Wanted',1450,'Thug asked if his verse was still on the album.'],
['herbo',"Don't Let Me Down [V9]",'Ant Clemons & G Herbo','Yandhi','Wanted',1550,'Only a studio snippet has been seen.'],
['madonna','Highlights [V4]','Madonna','SWISH','Wanted',1700,'Early version with Madonna.'],
['devil',"Devil's Watchin",'Desiigner & 070 Shake','KIDS SEE GHOSTS','Wanted',1800,'Track 6 on an early tracklist, replaced by Fire.'],
['robo','Robocop [V19]','Soulja Boy','808s & Heartbreak','Wanted',1900,'Soulja Boy says his vocals were taken off later.'],
['mama',"Mama's Boy [V16]",'Soulja Boy','MBDTF','Wanted',2100,'Mentioned by Q-Tip in an interview.'],
['flag','Flagstaff','Baby Keem','Donda','Wanted',2300,'Named after the Arizona city where it was recorded.'],
['done','I Done Did It All','Common','Graduation','Wanted',2500,'Toomp says it would have been a favorite.'],
['cops','Cops Shot The Kid [V4]','André 3000','LOVE EVERYONE','Wanted',2700,'Has the André verse that was cut.'],
['leave',"Wouldn't Leave [V1]",'PARTYNEXTDOOR','LOVE EVERYONE','Wanted',2900,'Finished March 2018 version.'],
['lmtm17','LOVE ME THE MOST [V17]','','VULTURES 2','Grail',3300,'Probably the last time the song was worked on.'],
['bobby','BOBBY DIGITAL [V11]','James Blake & Ty Dolla $ign','BULLY','Grail',4300,'According to Hogan, worked on in November 2024.'],
['robin','Mrs. Robinson','','LOVE EVERYONE','Grail',4600,'On the final LOVE EVERYONE tracklist.'],
['match','Never Met My Match [V4]','2 Chainz & Kendrick Lamar','Yandhi','Wanted',4900,'Had a Kanye verse that became the hook.'],
['candy','CANDYLAND [V21]','Future','DONDA 2','Grail',5300,'Fya Man talked about the Future version.'],
['onsite','Onsite [V9]','Travi$ Scott','Yeezus','Wanted',5600,'Version with a Travis feature.'],
['fourth','4th Dimension [V6]','Travis Scott','KIDS SEE GHOSTS','Wanted',6600,'Travis says he turned in a verse.'],
['lift3','Lift Yourself [V3]','','LOVE EVERYONE','Grail',7200,'Pusha T says a version with real lyrics exists.'],
['awk','Awkward [V3]','Tyler, The Creator & Frank Ocean','Yeezus','Wanted',7600,'Tyler confirmed a Kanye feature.'],
['weeknd','Why Feel Bad [V11]','The Weeknd','Yeezus','Wanted',8200,'Weeknd feature scrapped in May 2013.'],
['trash','Trash Bags [V4]','Big Sean, Pusha T & 2 Chainz','Cruel Winter','Grail',8700,'Described as Mercy part 2.'],
['pure','Pure [V4]','Mr Hudson','MBDTF','Grail',9200,'Listed as an MBDTF deluxe bonus track.'],
['thirty','Thirtyfivehunna [V5]','Travi$ Scott','So Help Me God','Grail',9800,'Started as a Kanye song before Travis took it.'],
['mpb','My Perfect Bitch [V3]','','Yeezus','Grail',11000,'A later version once meant for Yeezus.'],
['para','Paranoid (Remix)','Rihanna, Mr Hudson & Kid Cudi','808s & Heartbreak','Grail',12500,'Recorded in 2008 and planned as a single.'],
['champ','Champion [V4]','','Graduation','Grail',13500,'Original with two different finished verses.'],
['thirtyh','30 Hours [V20]','André 3000','The Life Of Pablo','Grail',14500,'Karriem Riggins says André had some verses.'],
['liftoff','Lift Off [V12]','Beyoncé & Bruno Mars','Watch The Throne','Grail',16000,'Version with Bruno Mars on the hook.'],
['nice','Nice For What [V4]','Drake','LOVE EVERYONE','Grail',17000,'Ebro says there is a version with Ye on it.'],
['yikes','Yikes [V2]','Drake','LOVE EVERYONE','Grail',19000,'Different production, with both Kanye and Drake.'],
['sing','SingSing [V3] (Runaway)','','Good Ass Job','Grail',21000,'Lighter Runaway with a completely different beat.'],
['aali','??? (Aaliyah)','Aaliyah','Yeezus','Grail',23000,'Said to be on her unreleased 2012 album.'],
['ferrari','White Ferrari [V5]','Frank Ocean','The Life Of Pablo','Grail',25000,'Rumored Kanye verse, based on the magazine lyrics.']
];
const ERA={'¥$':'#3b3b44','DONDA 2':'#22314f','Graduation':'#7b3fa6','BULLY':'#8f8a80','IN A PERFECT WORLD':'#3f7d86','YEBU':'#5c6b3a','Before The College Dropout':'#8a5a2b','JESUS IS KING':'#2746c7','Donda':'#26262b','SWISH':'#c77b4a','Yandhi':'#5a3fb0','KIDS SEE GHOSTS':'#c2477f','808s & Heartbreak':'#6f8fae','MBDTF':'#b3202c','LOVE EVERYONE':'#3f7d57','VULTURES 2':'#4a4a4f','Yeezus':'#b9322d','Cruel Winter':'#4f6f94','So Help Me God':'#8c7440','The Life Of Pablo':'#e08a4f','Watch The Throne':'#b08d2f','Good Ass Job':'#9c4a34'};
/* people. Buyers: budget and favorite eras. Sellers: price range they carry. When = what it takes to meet them. */
const PEOPLE={
sam:{pic:1,buy:1,c:'#5865a8',budget:700,likes:['CUCK','IN A PERFECT WORLD','DONDA 2'],sales:0,hi:"yo, heard you got files. i'm not picky, send me what you have"},
fish:{pic:1,buy:1,c:'#2f8f9d',budget:950,likes:['BULLY','YEBU','DONDA 2','IN A PERFECT WORLD'],sales:0,hi:'hey. looking for stuff that never leaked. what do you got?'},
spider:{pic:1,buy:1,c:'#a33b3b',budget:1900,likes:['Yeezus','SWISH','Donda','So Help Me God'],sales:2,hi:'sam said you\'re legit. i pay more for yeezus and swish era'},
kan:{pic:'kan2',buy:1,c:'#7a55c7',budget:5200,likes:['Yeezus','Yandhi','LOVE EVERYONE','MBDTF'],only:1,earn:2500,hi:'Yeezus, Yandhi, LOVE EVERYONE, MBDTF. I don\'t buy anything else.|Show me something worth my time.'},
'el gusto':{sell:[2200,8200],c:'#c08a2d',earn:7000,hi:'been watching you move files. i only keep the good ones, so bring real money'},
'emerald-318':{pic:1,sell:[80,1500],c:'#1f8f63',sales:2,hi:'saw you in the zoo. i got og files for cheap, all real|check the prices, nobody else is this low'},
stone:{pic:1,sell:[60,1500],eras:['CUCK','Yandhi','Yeezus'],c:'#5b3fc4',sales:3,hi:'saw you in the zoo. i do cuck, yandhi and yeezus, nothing else|everything i have is clean'},
fart10554:{pic:1,sell:[80,1400],c:'#5f8f3a',sales:1,hi:'got a few cheap ones if you want to stock up'},
'Yebu #1 fan':{pic:'yebu1',buy:1,c:'#5c6b3a',budget:1300,likes:['YEBU','BULLY','DONDA 2'],sales:2,hi:'you have yebu files?|bully and donda 2 also work. but yebu'},
astro:{pic:1,sell:[80,2000],eras:['DONDA 2','¥$','SWISH'],c:'#8a6a4a',sales:3,hi:'hiii i\'m astro. i got donda 2, bad bitch playbook and swish|most of it is in good condition'},
lyra:{pic:1,sell:[100,2800],eras:['So Help Me God'],c:'#6f7784',sales:4,hi:'i only have so help me god files.|it should have come out. i think about that a lot'},
yzyjohnny:{pic:1,post:1,c:'#e0a52e',tag:'Posts leaks on X',sales:3,hi:'yo i run the leak page on x. i post what you leak|if you got a groupbuy going, dm me and i\'ll promo it'},
WifeByHusband:{pic:1,post:1,c:'#5d6b7a',tag:'Posts leaks on X, for less',sales:4,hi:'hey. i post leaks on x too. smaller page than johnny, smaller price|need promo for a groupbuy, i\'m your guy'},
voulchers:{pic:1,sell:[80,2900],eras:['WAR'],c:'#4a6a8f',sales:4,hi:'yo. i sell war files. just war|don\'t ask me for anything else, i don\'t have it and i don\'t want it'},
GucciTunes:{pic:1,sell:[2200,6000],eras:['WAR','Donda','VULTURES 2'],top:2200,c:'#0b5aa2',earn:12000,hi:'i carry war, donda and vultures 2. only the expensive ones|if you have to ask if it\'s worth it, it\'s not for you'},
lukedajager:{pic:1,sell:[1700,12000],grail:1,tag:'HYJGRAILER',c:'#3f6fd1',earn:3000,hi:'luke. i only sell grails. peace and quiet, petch, that level|if it leaked already i don\'t want to hear about it'},
Eddie:{pic:1,sell:[600,2800],c:'#3d6fb5',earn:2500,hi:'You move files fast. I have better stuff than what you\'re selling.'},
yzydean:{pic:1,sell:[1000,3800],c:'#c77f8f',earn:5500,hi:'yo it\'s dean. been watching you sell, i got some you\'ll want'},
emilyineed2pee:{pic:1,sell:[1500,5400],c:'#c2558f',earn:9000,hi:'hiii people keep telling me about you. want to see my folder?'},
crave:{pic:1,sell:[2600,7700],c:'#6b6f86',earn:15000,hi:'heard you\'re the one buying everything. i got a few you haven\'t seen'},
menace:{pic:1,sell:[3500,10000],c:'#444b57',earn:25000,hi:'No lowballs. These are real.'},
Orpheus:{pic:1,tag:'Every Young Moose reference',sell:[8500,26000],c:'#2c7a6b',earn:70000,hi:'I keep the ones nobody believes exist. Let\'s talk.|I also own every Young Moose reference. All of them.'}};
/* yedits: real fan edits found online. emerald-318 sells them as original files.
   [id, what he calls it, era, what he says it's worth, what it really is, who made it] */
const YED=[
['yd_gospel','Use This Gospel [V9] (feat. Big Sean)','JESUS IS KING',850,'Use This Gospel x The One','toasty digital'],
['yd_mercy','Mercy [V7]','Cruel Winter',900,"Mama's Boyfriend x Mercy",'toasty digital'],
['yd_gods','City Of Gods [V6]','DONDA 2',650,'Last Call x City Of Gods','toasty digital'],
['yd_part','FSMH [V12]','The Life Of Pablo',700,'FSMH x THat Part','toasty digital'],
['yd_follow','Follow God [V9]','JESUS IS KING',600,'Security x Follow God','toasty digital'],
['yd_level','God Level [V6] (feat. Pardison Fontaine)','LOVE EVERYONE',750,'God Level x Yikes','toasty digital'],
['yd_vory','God Breathed [V8] (feat. Vory)','Donda',700,'Freestyle 4 x God Breathed','toasty digital'],
['yd_imfa','Illest Motherfucker Alive [V4]','Watch The Throne',950,"Heard 'Em Say x Illest Motherfucker Alive",'toasty digital'],
['yd_kid','We Did It Kid [V8] (feat. Pusha T)','DONDA 2',650,'Tell The Vision x We Did It Kid','toasty digital'],
['yd_praise','Praise God [V13]','Donda',800,'Cudi Montage x Praise God','toasty digital'],
['yd_hours','30 Hours [V14]','The Life Of Pablo',850,'I Wonder x 30 Hours','toasty digital'],
['yd_preach','PREACHER MAN [V16] (feat. Skepta)','BULLY',900,'PREACHER MAN (feat. Skepta)',"toasty's burner account"],
['yd_run','Runaway [V12] (20 minute version)','MBDTF',1400,'RUNAWAY if it was produced by God','YeReimagined'],
['yd_love','Find Your Love [V3] (Kanye reference)','Good Ass Job',1100,'Find Your Love Remix, Cowboy Bebop','KaizerRev'],
['yd_wire','Through The Wire [V5]','Before The College Dropout',1000,'Through The Wire edit','YeFan911'],
['yd_ghost','Ghost Town [V15]','LOVE EVERYONE',1200,'the Ghost Town edit with millions of views',''],
['yd_canube','CAN U BE [V24] (final mix)','VULTURES 2',1300,'CAN U BE edit','']];
/* mashups Orpheus slips in with his real files now and then. Every one has UNCLE in it. The version numbers don't exist on the tracker.
   [id, what he calls it, era, what he says it's worth, the song it really is] */
const MASH=[['yd_um1','Father Stretch My Hands Pt. 1 [V31]','The Life Of Pablo',5200,'Father Stretch My Hands'],
['yd_um2','Black Skinhead [V14]','Yeezus',4600,'Black Skinhead'],
['yd_um3','Devil In A New Dress [V9]','MBDTF',5800,'Devil In A New Dress'],
['yd_um4','Flashing Lights [V7]','Graduation',4900,'Flashing Lights'],
['yd_um5','Ultralight Beam [V7]','The Life Of Pablo',5500,'Ultralight Beam'],
['yd_um6','Bound 2 [V13]','Yeezus',3800,'Bound 2'],
['yd_um7','CARNIVAL [V27]','VULTURES 1',3200,'CARNIVAL'],
['yd_um8','Jail [V52]','Donda',3500,'Jail'],
['yd_um9','Heartless [V5]','808s & Heartbreak',5000,'Heartless'],
['yd_um10','Hurricane [V146]','Donda',3900,'Hurricane'],
['yd_um11','POWER [V16]','MBDTF',5600,'POWER'],
['yd_um12','Violent Crimes [V10]','ye',3000,'Violent Crimes']];
/* real groupbuys from the tracker's Groupbuys tab (goal, item, date) */
const GB=[[25000,'2x Pressure (CAN U BE)','May 2024'],[23000,'Living So Italian','Sep 2026'],[10000,'MELROSE','Jul 2024'],[10000,'Never Let Me Go','Jun 2021'],[10000,'Welcome To My Life','Dec 2022'],[8000,'Skeletons','Jun 2022'],[8000,'Diamonds & Dollars','Jul 2025'],[7000,'God Got Me','Aug 2023'],[7000,'Karate Kid','Dec 2022'],[6000,'Bobby Digital','Nov 2025'],[5000,'Last Name','Oct 2019'],[5000,'24','Apr 2022'],[4500,'Unlock','Oct 2024'],[4500,'FML (Travis Scott)','Feb 2025']];
/* people who talk in #the-zoo. They don't buy or sell. */
const ZOO={"Super Kind Hogan 1.1":{"pic":"z-hogan","c":"#2f7be0"},"braingriffer":{"pic":"z-braingriffer","c":"#55555c"},"1hari":{"pic":"z-1hari","c":"#a8a02c"},"Jolly Furry Niz #5":{"pic":"z-niz","c":"#77717f"},"Niz":{"pic":"z-niz2","c":"#8a4a24"},"Erick NTRS":{"pic":"z-erick","c":"#6b5a48"},"Mateo":{"pic":"z-mateo","c":"#a89878"},"evanspop1":{"pic":"z-evanspop1","c":"#c9737c"},"hqax":{"pic":"z-hqax","c":"#1f9d63"},"fabian #freee":{"pic":"z-fabian","c":"#5b5b60"},"yzyalbo":{"pic":"z-yzyalbo","c":"#8d8a5c"},"slafkart":{"pic":"z-slafkart","c":"#8a8a94"},"bailey":{"pic":"z-bailey","c":"#b3121d"},"PREDATOR (DNI)":{"pic":"z-predator","c":"#2f5fd0"},"cane":{"pic":"z-cane","c":"#8a7a4a"},"garf":{"pic":"z-garf","c":"#d9772b"},"ekls":{"pic":"z-ekls","c":"#7f8c86"},"polar":{"pic":"z-polar","c":"#b5552d"},"hundo":{"pic":"z-hundo","c":"#8c1d24"},"Jesebelle":{"pic":"z-jesebelle2","c":"#8a5a7d"},"J":{"pic":"z-j","c":"#4fb3b0"},"Charon":{"pic":"z-charon","c":"#6d6d74"}};
/* played in order, so replies follow what they answer */
const CHAT=[["Mateo","anyone awake"],["slafkart","no"],["fabian #freee","define awake"],["bailey","unfortunately"],["Super Kind Hogan 1.1","always. good morning everybody"],["Mateo","you say that at every hour"],["Super Kind Hogan 1.1","and i mean it every time"],["braingriffer","so help me god is his best album and it never even came out"],["evanspop1","swish clears"],["braingriffer","swish IS so help me god if you think about it"],["evanspop1","i thought about it. no"],["1hari","wait there was a new snippet??"],["hqax","4 seconds long"],["1hari","and?"],["hqax","best 4 seconds of my life"],["Jolly Furry Niz #5","what are we listening to tonight"],["Erick NTRS","yandhi from the top"],["Jolly Furry Niz #5","which version"],["Erick NTRS","all of them"],["Mateo","is this one real or ai"],["braingriffer","check the tracker"],["Mateo","that's reading"],["braingriffer","yes mateo"],["hqax","i bet 500 it leaks this week"],["1hari","you said that last week"],["hqax","i was early"],["Super Kind Hogan 1.1","proud of everyone in here"],["evanspop1","we have done nothing all day"],["Super Kind Hogan 1.1","and you did it together"],["Erick NTRS","who has the real tracklist"],["Jolly Furry Niz #5","there are like nine real tracklists"],["Erick NTRS","i want the realest one"],["evanspop1","just heard love lockdown in a grocery store"],["1hari","what aisle"],["evanspop1","frozen"],["1hari","cold world"],["braingriffer","someone is flipping files in here btw"],["hqax","not me"],["Jolly Furry Niz #5","nobody said you"],["hqax","ok good"],["Niz","donda 2 is better than people say"],["evanspop1","which version"],["Niz","the one in my head"],["Mateo","wait which one of you is niz"],["Niz","me"],["Jolly Furry Niz #5","also me"],["Niz","he's number 5"],["Super Kind Hogan 1.1","love both nizzes equally"]];
const GASP=["NO WAY {t} LEAKED","{t} is out??","who leaked {t}","finally. {t}","rip to whoever just paid for {t}"];
/* audio in the Ye Tracker: [imgur.gg file] is this exact version, [file, version] is the closest version that has audio. Missing = nothing to play. */
const AUD={"loop10":["kKzAi2S","V3"],"witl":["vMlLtCe"],"sml":["Vu0uQBf"],"again":["pSxJiPo"],"hurry":["db0w8Oc","V7"],"atl":["LAxjs1W"],"true7":["IwUSdEc","V6"],"easy":["69QGq3Y","V11"],"lll5":["LuqeIpz","V6"],"ail":["TQPSGei","V2"],"lmtm14":["Pk09aah"],"wly":["xxGeWiy"],"valley":["pibHgHr","V4"],"remote":["cqZ2Qp1"],"lll10":["iMFmOcq","V9"],"ulie":["pnwPStc"],"herbo":["XmUqi5l"],"madonna":["BtmQb6w"],"robo":["kr0yUHx","V18"],"mama":["Zw9H8jf","V17"],"flag":["0JdmyZ8","V1"],"cops":["uSKSNYu"],"leave":["mD5goTB"],"lmtm17":["Pk09aah","V14"],"bobby":["nNWXbZL","V9"],"robin":["bGyCuIF","V1"],"match":["bTQBe4K","V6"],"candy":["9n1Lz05","V20"],"onsite":["bMTLEjh","V8"],"fourth":["CGkAbcZ","V5"],"lift3":["Gilc4E6","V9"],"awk":["g8fWYJI","V2"],"weeknd":["U7Tbbpn","V9"],"pure":["WXMQVmA","V1"],"champ":["tAt6exf"],"thirtyh":["FO0ZRnd","V21"],"liftoff":["LPmGCft","V2"],"yikes":["HKZsYiH"],"sing":["U5SHNZO"],"ferrari":["10wr6Gl","V3"],"devil":["ZlKjLIc","V2"],"thirty":["hMGbhjx","V14"],"para":["j7StfAv","V19"],"nice":["U0Odb6P","V2"]};
const COV={'Finally Chris':'chrissy',"¥$":"ys","DONDA 2":"d2","Graduation":"grad","BULLY":"bully","IN A PERFECT WORLD":"iapw","YEBU":"yebu","Before The College Dropout":"btcd","JESUS IS KING":"jik","Donda":"donda","SWISH":"swish","Yandhi":"yandhi","KIDS SEE GHOSTS":"ksg","808s & Heartbreak":"808","MBDTF":"mbdtf","LOVE EVERYONE":"love","VULTURES 2":"v2","Yeezus":"yeezus","Cruel Winter":"cw","So Help Me God":"shmg","The Life Of Pablo":"tlop","Watch The Throne":"wtt","Good Ass Job":"gaj"};
/* album totals on yestreams.com, Dec 28 2026: [name, cover, color, streams, a day] */
const SITE=[["College Dropout","tcd","#7b3f20","3,654,606,988","1,156,586"],["Late Registration","lr","#5a2d1c","3,575,609,365","977,230"],["Graduation","grad","#e5a43a","10,002,276,251","3,834,342"],["808s & Heartbreak","808","#b7b7b7","3,331,130,941","989,697"],["My Beautiful Dark Twisted Fantasy","mbdtf","#b51217","6,259,522,720","2,171,062"],["Watch The Throne","wtt","#b8892e","4,040,176,633","1,494,553"],["Cruel Summer","cs","#d8d8d8","897,772,717","212,752"],["Yeezus","yeezus","#d7d7d7","3,427,634,215","912,118"],["The Life of Pablo","tlop","#ef7d31","6,287,713,552","1,009,985"],["ye","ye","#66a35c","3,146,647,603","732,553"],["Kids See Ghosts","ksg","#d9894b","1,167,374,690","154,650"],["Jesus Is King","jik","#1f45c7","1,689,203,956","268,809"],["Donda","donda","#2a2a2a","3,628,735,782","494,040"],["Donda 2","d2","#f06a18","168,658,776","127,309"],["Vultures 1","v1","#3b342f","2,441,545,092","611,586"],["Vultures 2","v2","#c3a66b","281,653,353","90,790"],["Bully","bully","#303030","763,026,729","604,902"]];
