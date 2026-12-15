// Vizsga kérdésbank — a Quizletes konkurens kérdésbank kérdései válasszal és magyarázattal,
// kártyás gyakorló módban (felfedés → „Tudtam” / „Nem tudtam”, szűrés, keverés, mentett haladás).

const EXAM_BANK_GROUPS = [
  { id: 'v26-5-18', tag: '26_5_18', title: '📝 26_5_18 kérdések' },
  { id: 'v26-1-9', tag: '26_1_9', title: '📝 26_1_9 kérdések' },
  { id: 'v26-1-14', tag: '26_1_14', title: '📝 26_1_14 kérdések' },
  { id: 'kviz', tag: 'kvíz', title: '🧩 Kvíz kérdések' },
  { id: 'kviz-a', tag: 'kvíz A', title: '🧩 Kvíz A kérdések' },
  { id: 'egyeb', tag: 'egyéb', title: '📚 További kérdések' }
];

const EXAM_BANK = [
  // ===================================================================== 26_5_18
  {
    n: 1, g: 'v26-5-18',
    q: 'Az alábbiak közül melyik növeli leginkább a konkurens kód robusztusságát?',
    a: 'A megosztott, módosítható állapot minimalizálása.',
    why: `Szinte minden konkurens hiba (versenyhelyzet, láthatósági probléma, holtpont) abból fakad, hogy több szál <em>ugyanazt a módosítható adatot</em> éri el. Ahol nincs megosztott módosítható állapot, ott nincs mit szinkronizálni, tehát nincs mit elrontani. Ezért először ezt érdemes csökkenteni (szálra korlátozott adatok, immutable objektumok, üzenetküldés <code>BlockingQueue</code>-n keresztül), és csak a maradékot védeni zárral. Több zár vagy több szál önmagában nem tesz robusztusabbá, csak bonyolultabbá.`
  },
  {
    n: 2, g: 'v26-5-18',
    q: 'Miért hasznosak az immutable objektumok konkurens programozásban?',
    a: 'Szinkronizáció nélkül is biztonságosan megoszthatók.',
    why: `Létrehozás után az állapotuk nem változik, így senki nem ír beléjük, tehát versenyhelyzet sem alakulhat ki. A Java memóriamodell a <code>final</code> mezőkre azt is garantálja, hogy a konstruktor lefutása után minden szál a teljesen inicializált értékeket látja (ha a <code>this</code> nem „szökik ki” a konstruktorból). Példák: <code>String</code>, <code>Integer</code>, <code>List.of(...)</code>, <code>record</code>-ok final mezőkkel.`
  },
  {
    n: 3, g: 'v26-5-18',
    q: 'Melyik művelet NEM atomi jellegű szinkronizáció nélkül?',
    a: '<code>counter++</code>',
    why: `A <code>counter++</code> valójában három lépés: kiolvasás → növelés → visszaírás (read-modify-write). Két szál kiolvashatja ugyanazt az értéket, és mindkettő ugyanazt az eredményt írja vissza, így az egyik növelés elveszik. Megoldás: <code>synchronized</code>, <code>AtomicInteger.incrementAndGet()</code> vagy <code>LongAdder</code>. A <code>volatile</code> NEM segít: az csak a láthatóságot garantálja, az atomicitást nem.`,
    note: 'A kérdésbankban zárójelben még „egy int növelése (i++)” és „egy long írása” is szerepel. Az i++ ugyanaz, mint a counter++. A nem volatile long/double írása a nyelvi specifikáció (JLS 17.7) szerint szintén nem garantáltan atomi (két 32 bites írásra bomolhat), bár a mai 64 bites JVM-eken a gyakorlatban az. Egy int vagy egy referencia egyszerű írása/olvasása viszont mindig atomi.'
  },
  {
    n: 4, g: 'v26-5-18',
    q: 'Mi a legfontosabb különbség a <code>wait()</code> és a <code>Thread.sleep()</code> között?',
    a: 'A <code>wait()</code> elengedi a zárat, a <code>sleep()</code> nem.',
    why: `A <code>wait()</code> csak az adott objektum monitorát birtokolva hívható (<code>synchronized</code> blokkban). Várakozás közben elengedi a zárat, így más szál beléphet, megváltoztathatja a feltételt, és <code>notify()</code>/<code>notifyAll()</code>-lal felébresztheti. Ébredéskor a szál előbb visszaszerzi a zárat, csak utána megy tovább. A <code>Thread.sleep()</code> statikus metódus, semmilyen zárhoz nem kötődik, és alvás közben <strong>minden birtokolt zárat megtart</strong>: ha <code>synchronized</code> blokkban alszol, mindenki más rád vár.`
  },
  {
    n: 5, g: 'v26-5-18',
    q: 'Mi egy előnye annak, ha a <code>Runnable</code> interfészt valósítjuk meg a <code>Thread</code> osztályból leszármaztatás helyett?',
    a: 'Rugalmasságot ad az Executor-alapú konkurens kódszervezésre való áttéréshez.',
    why: `A <code>Runnable</code> csak a <em>feladatot</em> írja le (mit kell csinálni), a <code>Thread</code> pedig a <em>végrehajtót</em> (hol és hogyan fut). Ha a kettő külön van, ugyanazt a <code>Runnable</code>-t változtatás nélkül átadhatod <code>new Thread(r)</code>-nek vagy egy <code>ExecutorService.submit(r)</code>-nek is. Emellett az osztályod szabadon leszármazhat máshonnan (Javában csak egy ősosztály lehet), és a <code>Runnable</code> lambdával is megadható.`
  },
  {
    n: 6, g: 'v26-5-18',
    q: 'Mit csinál a <code>Future.get()</code>, ha a számítás még nem fejeződött be?',
    a: 'Blokkol, amíg az eredmény elérhető nem lesz.',
    why: `A <code>get()</code> addig várakoztatja a hívó szálat, amíg a feladat be nem fejeződik, utána visszaadja az eredményt, vagy <code>ExecutionException</code>-be csomagolva továbbdobja a feladatban keletkezett kivételt. Ha a feladatot törölték: <code>CancellationException</code>; ha a várakozó szálat megszakítják: <code>InterruptedException</code>. Van időkorlátos változata is: <code>get(timeout, unit)</code> → <code>TimeoutException</code>. Blokkolás nélkül az <code>isDone()</code>-nal lehet ellenőrizni.`
  },
  {
    n: 7, g: 'v26-5-18',
    q: 'Miért lehetnek előnyösebbek az explicit zárak a <code>synchronized</code>-dal szemben összetett esetekben?',
    a: 'Rugalmasabb vezérlést adnak a zárolás és a feloldás felett.',
    why: `A <code>synchronized</code> blokkhoz kötött: a zárat a blokk elején szerzi meg, a végén automatikusan elengedi, nem lehet rá időkorláttal várni, és a várakozás nem szakítható meg. A <code>Lock</code> (pl. <code>ReentrantLock</code>) tudja: <code>tryLock()</code> (próbálkozás várakozás nélkül), <code>tryLock(timeout, unit)</code>, <code>lockInterruptibly()</code>, fair (érkezési sorrendű) zárolás, több <code>Condition</code> ugyanahhoz a zárhoz, és a zárolás/feloldás akár különböző metódusokban is történhet. Az ára: az <code>unlock()</code>-ot neked kell <code>finally</code> blokkban meghívni.`
  },

  // ===================================================================== 26_1_9
  {
    n: 8, g: 'v26-1-9',
    q: 'Melyik enged nagyobb mértékű egyidejű elérést az adatszerkezetben tárolt adatokhoz?',
    a: '<code>new ConcurrentHashMap&lt;&gt;()</code>',
    why: `A <code>Collections.synchronizedMap(...)</code> és a <code>Hashtable</code> egyetlen zárral védi az egész map-et, így egyszerre csak egy szál fér hozzá. A <code>ConcurrentHashMap</code> finomabb szemcsézésű: az olvasások általában zár nélkül futnak, az írások csak az érintett vödröt (bucket) zárolják, így több szál tényleg párhuzamosan dolgozhat rajta.`,
    note: 'A kérdésbankban csak a helyes válasz szerepel; a tipikus rossz opciók a HashMap, a Hashtable és a Collections.synchronizedMap.'
  },
  {
    n: 9, g: 'v26-1-9',
    q: 'Egy változónak (effectively) final minősítőjűnek kell lennie, ha X eszközön kívül hozzuk létre, de benne használjuk. Mi az X?',
    a: 'Lambda-kifejezés.',
    why: `A lambda a külső lokális változóknak az <em>értékét</em> másolja le (capture), nem magát a változót. Hogy a másolat és az eredeti ne térhessen el, a fordító megköveteli, hogy a változó a deklaráció után ne változzon. Ezért pl. egy <code>for</code> ciklus <code>i</code> változója közvetlenül nem használható a lambdában, előtte le kell másolni: <code>int idx = i;</code>`,
    note: 'Ugyanez a szabály a névtelen belső osztályokra is igaz; a kérdésbank válasza a lambda-kifejezés.'
  },
  {
    n: 10, g: 'v26-1-9',
    q: 'Mi a kontextusváltás?',
    a: 'Amikor egy processzor(mag) egy másik szálat kezd el végrehajtani, és betölti a hozzá kapcsolódó adatokat.',
    why: `Az ütemező elmenti a futó szál állapotát (regiszterek, utasításszámláló, veremmutató), majd betölti a következő szálét. Ez költséges: időbe kerül, és a gyorsítótárak „kihűlnek”. Ezért nem éri meg CPU-igényes munkánál jóval több szálat futtatni, mint ahány mag van, és ezért pazarló a „thundering herd” jelenség is (20. kérdés).`
  },
  {
    n: 11, g: 'v26-1-9',
    q: 'Hogyan tudjuk befolyásolni két szál egymáshoz képest való ütemezését Javában?',
    a: 'Nincs rá érdemi befolyásunk.',
    why: `Az ütemezést a JVM és az operációs rendszer végzi. A <code>setPriority()</code> és a <code>Thread.yield()</code> csak javaslat, amit az ütemező figyelmen kívül hagyhat. Ezért soha nem építhetünk arra, hogy az egyik szál „előbb” fut. Sorrendet csak szinkronizációs eszközökkel lehet kikényszeríteni (<code>join</code>, <code>wait</code>/<code>notify</code>, <code>CountDownLatch</code>, <code>BlockingQueue</code>...).`
  },
  {
    n: 12, g: 'v26-1-9',
    q: 'Egy metódus egy lokális változójának a tartalma mindig egy szálra van-e korlátozva?',
    a: 'Nem.',
    why: `Maga a lokális változó a szál saját stackjén él, ezt más szál tényleg nem látja. De ha a változó egy <em>referencia</em>, az általa mutatott objektum a heapen van, és ha a referencia „kiszökik” (átadjuk egy másik szálnak, betesszük egy közös kollekcióba, elkapja egy <code>Runnable</code>/lambda, vagy egy mezőbe mentjük), akkor az objektum tartalmát több szál is elérheti. Primitív típusú lokális változóknál (<code>int</code>, <code>long</code>...) a korlátozás igaz.`
  },
  {
    n: 13, g: 'v26-1-9',
    q: 'Egészítsd ki: Folyamatok egy halmaza holtpontba kerül, ha a halmaz minden folyamata feltétel vagy <strong>[A]</strong> nélkül blokkolódik egy olyan erőforrásra várva, amelyet egy olyan folyamat tart lekötve, amely <strong>[B]</strong>.',
    a: '[A] = <strong>időkorlát</strong>, [B] = <strong>szintén ebben a halmazban van</strong>.',
    why: `Ha lenne időkorlát, a várakozás egyszer véget érne: az legfeljebb lassúság, nem holtpont. Ha az erőforrást a halmazon kívüli folyamat tartaná, az előbb-utóbb elengedhetné. Holtpontról akkor beszélünk, amikor a várakozási lánc körbeér: mindenki olyasvalakire vár, aki maga is vár, így senki nem tud kilépni a körből.`
  },
  {
    n: 14, g: 'v26-1-9',
    q: 'Melyik állítás igaz a <code>synchronized</code> kulcsszó kétfajta használatával kapcsolatban?',
    a: 'Az egyik esetben a kritikus szakasz hossza testreszabható, a másikban nem.',
    why: `A <code>synchronized</code> <em>metódus</em> a teljes metódustörzset zárolja (példánymetódusnál a <code>this</code>-en, statikusnál az <code>Osztály.class</code>-on). A <code>synchronized (obj) { ... }</code> <em>blokknál</em> te döntöd el, mely utasítások legyenek a kritikus szakaszban, és melyik objektum legyen a zár. Rövidebb kritikus szakasz = kevesebb várakozás a többi szálnak.`
  },

  // ===================================================================== 26_1_14
  {
    n: 15, g: 'v26-1-14',
    q: 'Mi az „étkező filozófusok” legkisebb létszáma, ahol a holtpont jelensége jelentkezik?',
    a: '2',
    why: `Két filozófus és két villa esetén mindketten felvehetik a bal oldali villát, majd örökké várnak a jobb oldalira, amit a másik tart: körkörös várakozás. Egyetlen filozófusnál nincs kivel összeakadni. Holtponthoz legalább két résztvevő kell.`
  },
  {
    n: 16, g: 'v26-1-14',
    q: 'A rendszerünkben egyetlen szál van. Ha ez két, egymásba ágyazott <code>synchronized</code> blokkba lép be, amiknek különböző a kulcsa, akkor...',
    a: '...emiatt biztosan nem blokkolódik.',
    why: `Blokkoláshoz kellene valaki, aki a zárat tartja. Más szál nincs, így mindkét zár szabad, és a szál egyszerűen megszerzi őket egymás után. (Még azonos kulcsnál sem blokkolódna, mert a Java monitorai <em>reentránsak</em>: ugyanaz a szál újra beléphet egy általa már birtokolt zárba.)`
  },
  {
    n: 17, g: 'v26-1-14',
    q: 'Egy osztály minden metódusát elláttuk <code>synchronized</code> minősítővel. Az egyikről levesszük a minősítőt. Ez jellemzően milyen hatással <strong>NEM</strong> jár?',
    a: 'A programban kevesebb interferencia lesz.',
    why: `A <code>synchronized</code> eltávolítása épp az ellenkezőjét okozza: az a metódus most zár nélkül, a többi metódussal párhuzamosan futhat, így <em>több</em> interferencia (versenyhelyzet, inkonzisztens olvasás, láthatósági hiba) léphet fel. Ami viszont valóban bekövetkezhet: nagyobb párhuzamosság, kevesebb várakozás, jobb teljesítmény.`
  },
  {
    n: 18, g: 'v26-1-14',
    q: 'Melyik NEM közismert, konkurenciával kapcsolatos adattípus Javában?',
    a: '<code>Dictionary</code>',
    why: `A <code>java.util.Dictionary</code> egy ősrégi (JDK 1.0) elavult absztrakt osztály, a <code>Hashtable</code> őse, ami kulcs-érték leképezést ír le; a konkurenciához nincs köze. A konkurens típusok (pl. <code>Semaphore</code>, <code>CountDownLatch</code>, <code>BlockingQueue</code>, <code>ConcurrentHashMap</code>, <code>AtomicInteger</code>, <code>ReentrantLock</code>) a <code>java.util.concurrent</code> csomagban vannak.`,
    note: 'A kérdésbankban csak a helyes válasz szerepel.'
  },
  {
    n: 19, g: 'v26-1-14',
    q: 'Előfordulhat-e, hogy egy heapen tárolt adat egy szálra van korlátozva?',
    a: 'Igen.',
    why: `A szálra korlátozás (thread confinement) nem azon múlik, hol tárolódik az adat, hanem azon, ki fér hozzá. Ha egy metódusban létrehozunk egy objektumot (pl. <code>new ArrayList&lt;&gt;()</code>), és a referenciáját sehová nem adjuk tovább, az objektum a heapen van, mégis csak ez az egy szál éri el. Ide tartozik a <code>ThreadLocal</code> is: minden szál saját példányt kap belőle.`
  },
  {
    n: 20, g: 'v26-1-14',
    q: 'Milyen hívás váltja ki a „thundering herd” problémát, és vázlatosan mi történik közben?',
    a: 'A <code>notifyAll()</code> (POSIX szálaknál a <code>pthread_cond_broadcast</code>). Az eseményre várakozó összes szál egyszerre felébred és megrohanja a monitort, de csak egy kaphatja meg; a többi feleslegesen ébredt fel, és visszaalszik.',
    why: `Minden felébresztett szál megpróbálja visszaszerezni a monitort, és (helyesen <code>while</code>-ban) újraellenőrzi a feltételt. Mivel csak egy tud haladni, a többiek CPU-időt, kontextusváltást és zárversenyt pazarolnak, mielőtt újra <code>wait()</code>-be kerülnének. Ha bármelyik várakozó el tudja végezni a munkát és mind ugyanarra a feltételre vár, a <code>notify()</code> is elég; explicit <code>Lock</code> esetén több <code>Condition</code>-nel célzottan lehet ébreszteni.`
  },
  {
    n: 21, g: 'v26-1-14',
    q: 'Ha méretkorlát nélküli sort használunk, mi lehet a veszélyesebb: ha túl gyors a termelő, vagy ha túl gyors a fogyasztó?',
    a: 'Ha a termelő túl gyors.',
    why: `Korlát nélküli sornál (pl. kapacitás nélküli <code>new LinkedBlockingQueue&lt;&gt;()</code>) a <code>put()</code> sosem blokkol, így semmi nem fékezi a termelőt: a sor korlátlanul nő, amíg el nem fogy a memória (<code>OutOfMemoryError</code>), és a program összeomlik. A túl gyors fogyasztó ártalmatlan: üres sornál a <code>take()</code> egyszerűen vár. Megoldás: korlátos sor, pl. <code>new ArrayBlockingQueue&lt;&gt;(100)</code>, ahol teli sornál a <code>put()</code> blokkol, és ez visszafogja a termelőt (backpressure).`
  },

  // ===================================================================== kvíz
  {
    n: 22, g: 'kviz',
    q: 'Egy Executort szeretnék, ami egyszerre 5 szálat tud futtatni. Hogyan érhetem el ezt?',
    a: '<code>ExecutorService ex = Executors.newFixedThreadPool(5);</code>',
    why: `A fix méretű pool pontosan 5 munkaszálat tart fenn; ha több feladatot adsz be, azok egy belső sorban várnak, amíg egy szál felszabadul. A végén ne felejtsd el: <code>ex.shutdown()</code>, különben a (nem démon) munkaszálak miatt a program nem áll le. Összehasonlításképp: <code>newCachedThreadPool()</code> korlátlan számú szálat indíthat, <code>newSingleThreadExecutor()</code> pedig csak egyet.`
  },
  {
    n: 23, g: 'kviz',
    q: 'Melyik metódussal érem el, hogy a <code>t</code> új szálon induljon el?',
    code: `Thread t = new Thread(() -> someClass.someMethod());`,
    a: '<code>t.start()</code>',
    why: `A <code>start()</code> hoz létre új szálat, és <em>az</em> hívja meg a <code>run()</code>-t. Ha közvetlenül <code>run()</code>-t hívsz, az sima metódushívás a jelenlegi szálon. Egy <code>Thread</code> objektumon a <code>start()</code> csak egyszer hívható; másodszorra <code>IllegalThreadStateException</code> jön.`
  },
  {
    n: 24, g: 'kviz',
    q: 'Hogy hívjuk azt, amit az <code>ExecutorService</code> <code>submit()</code> metódusa visszaad, és mire használjuk?',
    a: '<code>Future</code>. Egy majd a jövőben elérhető értéket tudunk lekérdezni a segítségével, a blokkoló <code>get()</code> művelettel.',
    why: `A <code>submit()</code> azonnal visszatér egy <code>Future</code>-rel, ami a még futó számítás eredményének „ígérete”. <code>get()</code>: lekéri az eredményt (blokkol, amíg kész); <code>isDone()</code>: kész-e már; <code>cancel()</code>: megszakítás. <code>Callable&lt;T&gt;</code> beadásakor <code>Future&lt;T&gt;</code>-t kapunk, <code>Runnable</code> esetén <code>Future&lt;?&gt;</code>-t, aminek a <code>get()</code>-je <code>null</code>-t ad.`
  },
  {
    n: 25, g: 'kviz',
    q: 'Van egy <code>CountDownLatch latch</code>. Hogyan kell használni?',
    a: 'Az <code>await()</code> egy blokkoló metódus, ami addig vár, amíg a <code>countDown()</code> annyiszor meg nem lett hívva, amekkora számot a <code>CountDownLatch</code> konstruktorában megadtunk.',
    why: `A konstruktorban megadott szám egy visszaszámláló. A dolgozó szálak a munkájuk végén <code>countDown()</code>-t hívnak (ez nem blokkol), a váró szál <code>await()</code>-tel addig áll, amíg a számláló el nem éri a 0-t. Egyszer használatos: nullázás után nem állítható vissza (újrahasználható alternatíva a <code>CyclicBarrier</code>).`,
    code: `CountDownLatch latch = new CountDownLatch(3);
for (int i = 0; i < 3; i++) {
    new Thread(() -> {
        doWork();
        latch.countDown();   // "én végeztem"
    }).start();
}
latch.await();               // vár, amíg mind a 3 szál végez`,
    codeAfter: true,
    note: 'A kérdésbankban a kérdés szövege csonka („Hogyan kéne használn…”), itt kiegészítve szerepel.'
  },
  {
    n: 26, g: 'kviz',
    q: 'Konkurens környezetben is működő sort akarok. Miért nem jó a <code>Queue&lt;String&gt; queue = new LinkedBlockingQueue&lt;&gt;()</code>, és miért a <code>BlockingQueue&lt;String&gt; queue = new LinkedBlockingQueue&lt;&gt;()</code> kellene helyette?',
    a: 'Mert ha a változó típusa <code>Queue</code> és nem <code>BlockingQueue</code>, akkor nem férünk hozzá a blokkoló és időkorlátos metódusokhoz, de egyébként így is jól (szálbiztosan) működik.',
    why: `A szálbiztosság a futás idejű objektumon (<code>LinkedBlockingQueue</code>) múlik, nem a változó típusán. A változó típusa viszont meghatározza, mely metódusokat hívhatod: a <code>Queue</code>-n csak <code>add</code>/<code>offer</code>/<code>poll</code>/<code>peek</code> van, ezek nem várnak (üres sornál a <code>poll()</code> azonnal <code>null</code>-t ad). Termelő–fogyasztó mintánál épp a blokkoló <code>put()</code>/<code>take()</code> és az időkorlátos <code>offer(e, timeout, unit)</code>/<code>poll(timeout, unit)</code> kell, ezért <code>BlockingQueue</code>-ként érdemes deklarálni.`
  },
  {
    n: 27, g: 'kviz',
    q: 'Egy program ezt írja ki: <code>Exception in thread "Thread-0" java.lang.IllegalMonitorStateException: current thread is not owner</code>. Mi a hiba?',
    a: 'Nincs <code>synchronized</code> a <code>wait()</code> és/vagy a <code>notify()</code>/<code>notifyAll()</code> hívás körül.',
    why: `A <code>wait</code>/<code>notify</code>/<code>notifyAll</code> egy <code>obj</code> objektumon csak akkor hívható, ha a szál épp birtokolja <code>obj</code> monitorát, vagyis <code>synchronized (obj)</code> blokkban (vagy <code>obj</code> egy synchronized metódusában) van. Ez futási hiba, nem fordítási. Gyakori változat: van <code>synchronized</code>, de <em>más</em> objektumon, mint amin a <code>wait()</code>-et hívjuk (lásd 36. kérdés).`
  },
  {
    n: 28, g: 'kviz',
    q: 'Melyik állítás igaz a wait-notify mechanizmusra?',
    a: 'Általában <code>notifyAll()</code>-t érdemes használni, és a <code>wait()</code>-et <code>while</code> ciklusba tenni olyan feltétellel, ami garantálja, hogy a felébresztett szálak ne akadjanak össze.',
    why: `<strong>while:</strong> a szál ok nélkül is felébredhet (spurious wakeup), és mire visszaszerzi a zárat, egy másik szál már megváltoztathatta az állapotot, ezért ébredés után újra ellenőrizni kell a feltételt. <strong>notifyAll:</strong> ha ugyanazon a monitoron többféle feltételre várnak szálak (pl. „nem üres” és „nem teli”), a <code>notify()</code> épp a rossz szálat ébresztheti fel, az visszaalszik, és a jelzés elveszik. A <code>notifyAll()</code> + <code>while</code> páros biztonságos (az ára a 20. kérdésben leírt thundering herd).`,
    code: `synchronized (lock) {
    while (!feltetel) {
        lock.wait();
    }
    // itt a feltétel garantáltan igaz
}`,
    codeAfter: true
  },
  {
    n: 29, g: 'kviz',
    q: 'Egy listán egyszerre több szálon akarok iterálni, néhány másik szálon pedig módosítani. Iteráláskor nem érdekel, hogy a legfrissebb adatokat látom-e, de a módosítás és az iterálás egyszerre kell, hogy mehessen. Milyen listát hozzak létre?',
    a: '<code>CopyOnWriteArrayList</code>',
    why: `Minden módosításkor (<code>add</code>, <code>set</code>, <code>remove</code>) a teljes belső tömbről másolat készül. Az iterátor a bejárás kezdetekor érvényes „pillanatképen” dolgozik, így sosem dob <code>ConcurrentModificationException</code>-t, és nem kell zárolni. Cserébe nem feltétlenül látja a legfrissebb módosításokat, ami itt pont elfogadható. Akkor jó választás, ha sok a bejárás és kevés az írás, mert az írás drága. A <code>Collections.synchronizedList</code> bejárásnál kézi zárolást igényel, a sima <code>ArrayList</code> pedig nem szálbiztos.`
  },
  {
    n: 30, g: 'kviz',
    q: 'Hogyan hozok létre egy Executort, amiben egyszerre <code>x</code> szál futhat?',
    a: '<code>Executors.newFixedThreadPool(x);</code>',
    why: `Pontosan <code>x</code> munkaszál jön létre és marad életben; a többi beadott feladat a pool belső sorában vár, amíg egy szál felszabadul. (Ugyanaz, mint a 22. kérdés, csak paraméterrel.)`
  },
  {
    n: 31, g: 'kviz',
    q: 'Van két függvényem, mindkettő <code>synchronized</code>. Melyik állítás igaz erre a két függvényre?',
    a: 'Csak akkor tud belépni egy szál a függvények bármelyikébe, ha más szál nincs bennük.',
    why: `Egy objektum <code>synchronized</code> példánymetódusai mind ugyanazt a zárat használják: magát az objektumot (<code>this</code>). Ha egy szál az egyikben van, más szál a másikba sem léphet be ugyanazon a példányon. Pontosítás: ez ugyanarra a példányra igaz; két külön példány metódusai nem zárják ki egymást, a <code>static synchronized</code> metódus pedig az <code>Osztály.class</code>-on zárol, így az nem zárja ki a példánymetódusokat. Ugyanaz a szál viszont az egyikből átléphet a másikba (reentráns zár).`
  },

  // ===================================================================== kvíz A
  {
    n: 32, g: 'kviz-a',
    q: 'Melyik igaz az alábbiak közül?',
    a: 'Minden szál rendelkezik saját stackkel.',
    why: `Minden szálnak saját hívási verme van: itt élnek a lokális változók, a paraméterek és a visszatérési címek. A heap (az objektumok) viszont közös. Ezért a primitív lokális változók automatikusan szálbiztosak, a heapen lévő megosztott objektumokat viszont védeni kell.`,
    note: 'A kérdésbankban csak a helyes válasz szerepel.'
  },
  {
    n: 33, g: 'kviz-a',
    q: 'Hívhat-e <code>interrupt()</code>-ot saját magán egy szál?',
    a: 'Igen.',
    why: `<code>Thread.currentThread().interrupt()</code> teljesen legális. A leggyakoribb használata: ha elkapsz egy <code>InterruptedException</code>-t, de nem tudod továbbdobni (pl. a <code>run()</code>-ban), akkor illik visszaállítani a megszakítási jelzőt, mert a kivétel dobásakor az törlődik. Így a hívási lánc magasabb szintjei is értesülnek a megszakításról.`,
    code: `try {
    Thread.sleep(1000);
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // jelző visszaállítása
}`,
    codeAfter: true
  },
  {
    n: 34, g: 'kviz-a',
    q: 'Hány <code>synchronized</code> blokkot tartalmazhat egy metódus?',
    a: 'Többet is tartalmazhat, nincs korlátozva.',
    why: `A <code>synchronized</code> blokk egy közönséges utasítás: egy metódusban több is lehet egymás után, akár különböző objektumokon zárolva, és egymásba is ágyazhatók. Egymásba ágyazásnál figyelni kell a zárolási sorrendre, hogy ne alakuljon ki holtpont.`
  },
  {
    n: 35, g: 'kviz-a',
    q: 'Mit ír ki a program?',
    code: `class ARunnable implements Runnable {
    public void run() {
        System.out.println("Child thread");
    }
}

public class Test {
    public static void main(String[] args) {
        ARunnable r = new ARunnable();
        r.run();
    }
}`,
    a: '<code>Child thread</code>',
    why: `Az <code>r.run()</code> sima metódushívás: nem jön létre új szál, de a <code>run()</code> törzse lefut a <code>main</code> szálon, tehát kiírja a szöveget. A „Child thread” felirat csalóka, valójában a main szál írja ki. Új szálhoz <code>new Thread(r).start()</code> kellene.`
  },
  {
    n: 36, g: 'kviz-a',
    q: 'Helyes-e az 1. sorral jelölt sorban a kód?',
    code: `Stack s1 = new Stack();
Stack s2 = new Stack();
synchronized (s2) {
    s1.wait(); // 1. sor
}`,
    a: 'Nem helyes.',
    why: `A kód lefordul, de futáskor <code>IllegalMonitorStateException</code>-t dob: a szál <code>s2</code> monitorát birtokolja, a <code>wait()</code>-et viszont <code>s1</code>-en hívja, amit nem birtokol. Helyesen: <code>synchronized (s1) { s1.wait(); }</code>, és persze egy feltételt figyelő <code>while</code> ciklusban.`
  },

  // ===================================================================== egyéb
  {
    n: 37, g: 'egyeb',
    q: 'A <code>java.lang.Thread</code> és a <code>java.lang.Runnable</code> közül melyik osztály és melyik interfész?',
    a: 'A <code>Thread</code> egy osztály, a <code>Runnable</code> egy interfész.',
    why: `<code>public class Thread implements Runnable</code>. A <code>Runnable</code> egyetlen absztrakt metódusa a <code>void run()</code>, ezért funkcionális interfész, és lambdával is megadható: <code>Runnable r = () -&gt; ...;</code>`
  },
  {
    n: 38, g: 'egyeb',
    q: 'Miért nem ideális az alábbi kód?',
    code: `Thread thread = new Thread(() -> something());
thread.run();`,
    a: 'Mert így nem külön szálon indítja el.',
    why: `A <code>run()</code> közvetlen hívása sima metódushívás: a <code>something()</code> a hívó szálon, szinkron módon fut le, a <code>Thread</code> objektumhoz tartozó új szál el sem indul. Helyesen: <code>thread.start()</code>.`
  },
  {
    n: 39, g: 'egyeb',
    q: 'A <code>private</code> és a <code>synchronized</code> közül melyik kulcsszó hagyható el ebből a kódrészletből anélkül, hogy az osztály szálbiztonsága sérülne?',
    code: `public class Counter {
    private int count = 0;

    public synchronized int getAndIncrement() {
        return count++;
    }
}`,
    a: 'Egyik sem.',
    why: `<strong>synchronized nélkül</strong> a <code>count++</code> nem atomi (3. kérdés), így növelések veszhetnek el. <strong>private nélkül</strong> más osztályok közvetlenül, zár nélkül olvashatnák és írhatnák a <code>count</code> mezőt, megkerülve a szinkronizációt. Szálbiztosság csak akkor garantálható, ha az állapot kizárólag a szinkronizált metódusokon keresztül érhető el (egységbezárás).`,
    note: 'A kérdésbankban „syncronized” elírással szerepel; a helyes kulcsszó synchronized.'
  },
  {
    n: 40, g: 'egyeb',
    q: 'Mit nevezünk a konkurens programokban holtpontnak?',
    a: 'Amikor két (vagy több) szál kölcsönösen egymásra várakozik, és ezáltal egyik sem tud továbbhaladni.',
    why: `Tipikus eset: T1 birtokolja az A zárat és B-re vár, T2 birtokolja B-t és A-ra vár. Holtponthoz négy feltétel kell egyszerre (Coffman-feltételek): kölcsönös kizárás, foglalva várakozás, nincs erőszakos elvétel, körkörös várakozás. Legegyszerűbb megelőzés: rögzített zárolási sorrend (pl. mindig a kisebb indexűt zárolod előbb), vagy <code>tryLock</code> időkorláttal.`,
    code: `// T1:
synchronized (a) { synchronized (b) { ... } }
// T2:
synchronized (b) { synchronized (a) { ... } } // fordított sorrend → holtpont veszély`,
    codeAfter: true
  },
  {
    n: 41, g: 'egyeb',
    q: 'Hol tárolódnak azok a változók, amiket több szálból is el lehet érni?',
    a: 'A heapen.',
    why: `Az objektumok (<code>new</code>), a példánymezők, a statikus mezők és a tömbök a heapen vannak, amit minden szál közösen lát. Minden szál saját stackjén csak a lokális változók és paraméterek vannak, ezeket más szál nem éri el. Ezért kell a heapen lévő megosztott adatok elérését szinkronizálni.`
  },
  {
    n: 42, g: 'egyeb',
    q: 'Mi az a daemon thread (démon szál)?',
    a: 'Olyan szál, aminek a befejeződésére nem vár a JVM: a program le tud állni annak ellenére, hogy a démon szál még fut.',
    why: `Alapból minden szál nem démon (user thread), és a JVM addig fut, amíg van élő nem démon szál. Démonná a <code>t.setDaemon(true)</code> teszi, még a <code>start()</code> előtt. Háttérfeladatokra való (pl. szemétgyűjtés, monitorozás). Vigyázat: a JVM leállásakor a démon szálak hirtelen megszakadnak, a <code>finally</code> blokkjaik sem futnak le, ezért pl. fájlírásra nem valók.`
  },
  {
    n: 43, g: 'egyeb',
    q: 'Tekintsük az alábbi meződeklarációt. Melyik állítás igaz rá?',
    code: `final int[] data = {1, 2, 3, 4, 5};`,
    a: 'Egyrészt a <code>data</code> referencia nem módosítható, másrészt a tömbobjektum elérése ezen a referencián keresztül nem igényel szinkronizációt konkurens programban.',
    why: `A <code>final</code> mezőre a Java memóriamodell garantálja, hogy a konstruktor lefutása után minden szál a helyes referenciát és a konstruktorban beállított tömbtartalmat látja (biztonságos publikálás), így magát a tömböt szinkronizáció nélkül is meg lehet találni. DE: a <code>final</code> csak a <em>referenciát</em> fagyasztja be. A tömb elemei továbbra is módosíthatók (<code>data[0] = 42;</code> legális), és ha egy szál ír az elemekbe, ahhoz már kell szinkronizáció. A final tömb tehát nem immutable!`
  },
  {
    n: 44, g: 'egyeb',
    q: 'Milyen problémába futhatunk, ha egy <code>Integer</code> típusú <code>x</code> változóra az alábbi kódot futtatjuk több szálon?',
    code: `public void run() {
    if (x % 5 == 0) {
        x = x + 1;
    }
}`,
    a: 'Versenyhelyzet alakulhat ki: lehet, hogy Thread1 már kiolvasta <code>x</code> értékét az ellenőrzéshez és továbbmegy, Thread2 pedig ezután megváltoztatja. Ilyenkor Thread1-nek már nem kellene módosítania.',
    why: `Ez a klasszikus <em>check-then-act</em> hiba: az ellenőrzés és a cselekvés két külön lépés, köztük más szál módosíthat. Pl. <code>x = 5</code>: T1 és T2 is látja, hogy <code>5 % 5 == 0</code>, mindkettő belép az if-be; T1 6-ra állítja, T2 pedig egy már nem érvényes feltétel alapján növel tovább 7-re (vagy ő is 6-ot ír, és elveszik egy növelés). Ráadásul az <code>Integer</code> immutable, az <code>x = x + 1</code> új objektumot rendel a változóhoz, ezért magán <code>x</code>-en szinkronizálni hibás lenne (a zárobjektum kicserélődik). Megoldás: az egész if-et egy közös, rögzített zárobjektumon <code>synchronized</code> blokkba tenni, vagy <code>AtomicInteger</code> + <code>compareAndSet</code>.`
  },
  {
    n: 45, g: 'egyeb',
    q: 'Melyik biztosít általában nagyobb hatékonyságot és nagyobb egyidejűséget: a <code>Collections.synchronizedMap</code> vagy a <code>java.util.concurrent.ConcurrentHashMap</code>?',
    a: '<code>java.util.concurrent.ConcurrentHashMap</code>',
    why: `A <code>synchronizedMap</code> minden műveletet egyetlen zárral véd, így egyszerre csak egy szál dolgozhat a map-pel. A <code>ConcurrentHashMap</code> olvasáskor általában nem zárol, íráskor csak az érintett vödröt zárolja (vagy CAS-t használ), ráadásul atomi összetett műveletei is vannak (<code>putIfAbsent</code>, <code>computeIfAbsent</code>, <code>merge</code>), és bejárás közben sem dob <code>ConcurrentModificationException</code>-t.`,
    note: 'A kérdésbankban „java.util.Collection.syncronizedMap” szerepel; a helyes név java.util.Collections.synchronizedMap.'
  },
  {
    n: 46, g: 'egyeb',
    q: 'Mire való az Executor <code>awaitTermination</code> metódusa?',
    a: 'Addig blokkol, amíg minden beadott feladat befejezte valamilyen módon a futását, VAGY lejár az időkorlát.',
    why: `Visszatérési értéke <code>true</code>, ha minden feladat befejeződött, és <code>false</code>, ha lejárt az idő (megszakításnál <code>InterruptedException</code>). Csak a <code>shutdown()</code> után van értelme: <code>shutdown</code> nélkül a pool sosem „fejeződik be”, így az <code>awaitTermination</code> mindig kivárja a teljes időkorlátot.`,
    code: `pool.shutdown();                          // nem fogad több feladatot
if (!pool.awaitTermination(10, TimeUnit.SECONDS)) {
    pool.shutdownNow();                   // a még futókat megszakítjuk
}`,
    codeAfter: true,
    note: 'Pontosabban ez az ExecutorService metódusa (a sima Executor interfészben csak execute() van).'
  },
  {
    n: 47, g: 'egyeb',
    q: 'Melyik metódus hívása tudja egy időre blokkolni a hívó szálat?',
    a: '<code>Future.get()</code>',
    why: `A <code>get()</code> addig várakoztatja a hívót, amíg a hozzá tartozó számítás el nem készül (6. kérdés). Általánosságban blokkoló hívás még pl. a <code>Thread.join()</code>, a <code>Thread.sleep()</code>, a <code>BlockingQueue.take()</code>/<code>put()</code>, a <code>wait()</code> és a <code>CountDownLatch.await()</code> is (lásd 49. kérdés).`,
    note: 'A kérdésbankban csak a helyes válasz szerepel.'
  },
  {
    n: 49, g: 'egyeb',
    q: 'Melyik művelet potenciálisan blokkoló?',
    a: 'Mind a négy: <code>Thread.join()</code>, <code>BlockingQueue.take()</code>, <code>DataInputStream.readUTF()</code>, <code>Future.get()</code>.',
    why: `<code>join()</code>: vár, amíg a másik szál befejeződik. <code>take()</code>: üres sornál vár, amíg elem érkezik. <code>readUTF()</code>: I/O művelet, vár, amíg elég bájt érkezik a streamből (pl. egy hálózati socketből). <code>get()</code>: vár, amíg a számítás elkészül.`,
    note: 'A kérdésbank ezt a négyet sorolja fel helyes válaszként (feltehetően többválasztós kérdés).'
  },
  {
    n: 50, g: 'egyeb',
    q: 'Mi okoz problémát ebben a kódban?',
    code: `class Main {
    public static void main(String[] args) {
        new Main().notify();
    }
}`,
    a: 'Futási hibát (<code>IllegalMonitorStateException</code>) kapunk, mert a <code>notify()</code> híváshoz meg kellett volna szerezni a Main osztályból létrehozott objektum zárját.',
    why: `A kód lefordul, hiszen a <code>notify()</code> az <code>Object</code> metódusa, bármilyen objektumon hívható. Futáskor viszont a szál nem birtokolja az objektum monitorát. Helyesen: <code>Main m = new Main(); synchronized (m) { m.notify(); }</code> (bár itt a <code>notify()</code>-nak nincs értelme, mert senki nem vár az objektumon).`
  },
  {
    n: 51, g: 'egyeb',
    q: 'Mire szolgál a <code>BlockingQueue</code>?',
    a: 'Úgy működik, mint egy sima <code>Queue</code>, de szálbiztos megoldásokkal az elemek betételére és kivételére.',
    why: `A lényeg a blokkoló viselkedés: a <code>put()</code> vár, ha a (korlátos) sor tele van, a <code>take()</code> vár, ha üres. Így a termelő–fogyasztó minta kézi <code>wait</code>/<code>notify</code> nélkül megírható. Időkorlátos változatok: <code>offer(e, timeout, unit)</code> és <code>poll(timeout, unit)</code>. Implementációk: <code>ArrayBlockingQueue</code> (mindig korlátos), <code>LinkedBlockingQueue</code> (opcionálisan korlátos), <code>PriorityBlockingQueue</code>, <code>SynchronousQueue</code>.`
  },
  {
    n: 52, g: 'egyeb',
    q: 'Igaz vagy hamis? A <code>ReadWriteLock</code> többszálú környezetben nem használható.',
    a: 'Hamis.',
    why: `Épp ellenkezőleg, kifejezetten többszálú környezetre való: az olvasási zárat egyszerre több olvasó is tarthatja, az írási zár viszont kizárólagos (sem más író, sem olvasó nem lehet bent). Akkor éri meg, ha sok az olvasás és kevés az írás. Implementációja a <code>ReentrantReadWriteLock</code>.`,
    code: `ReadWriteLock rw = new ReentrantReadWriteLock();
rw.readLock().lock();
try {
    // olvasás — több szál egyszerre is lehet itt
} finally {
    rw.readLock().unlock();
}`,
    codeAfter: true
  },
  {
    n: 53, g: 'egyeb',
    q: 'Igaz vagy hamis? Az <code>ExecutorService</code> képes <code>Runnable</code> és <code>Callable</code> taszkot is fogadni.',
    a: 'Igaz.',
    why: `<code>submit(Runnable)</code> → <code>Future&lt;?&gt;</code>, <code>submit(Callable&lt;T&gt;)</code> → <code>Future&lt;T&gt;</code>, emellett az <code>Executor</code>-tól örökölt <code>execute(Runnable)</code> is elérhető, az <code>invokeAll</code>/<code>invokeAny</code> pedig <code>Callable</code>-ök listáját fogadja. A különbség: a <code>Callable</code> visszaad egy értéket és dobhat checked kivételt, a <code>Runnable</code> egyiket sem.`
  },
  {
    n: 54, g: 'egyeb',
    q: 'Igaz vagy hamis? A <code>Future</code> olyan interfész, amin a <code>get</code> metódus definíció szerint csak <code>null</code>-t tud visszaadni.',
    a: 'Hamis.',
    why: `A <code>Future&lt;V&gt;</code> generikus: a <code>get()</code> egy <code>V</code> típusú eredményt ad vissza, pl. <code>Callable&lt;Integer&gt;</code> esetén a kiszámolt <code>Integer</code>-t. <code>null</code>-t akkor kapunk, ha <code>Runnable</code>-t adtunk be (<code>submit(Runnable)</code>), mert annak nincs visszatérési értéke.`
  },
  {
    n: 55, g: 'egyeb',
    q: 'Igaz vagy hamis? A <code>ScheduledExecutorService</code> lehet többszálú és egyszálú is.',
    a: 'Igaz.',
    why: `<code>Executors.newSingleThreadScheduledExecutor()</code> egy szálat használ, <code>Executors.newScheduledThreadPool(n)</code> pedig <code>n</code> szálat. Mindkettő <code>ScheduledExecutorService</code>, ugyanazokkal a metódusokkal: <code>schedule()</code>, <code>scheduleAtFixedRate()</code>, <code>scheduleWithFixedDelay()</code>.`
  },
  {
    n: 56, g: 'egyeb',
    q: 'Mi történik, ha meghívjuk a <code>java.lang.Thread</code> osztály <code>interrupt()</code> metódusát?',
    a: 'A híváshoz használt szálleíró objektum által reprezentált szálban beállítódik az interrupt-státusz (megszakítási jelző).',
    why: `Az interrupt csak egy jelzés (kooperatív megszakítás), nem állítja le erőszakkal a szálat. Ha a célszál épp blokkoló hívásban van (<code>sleep</code>, <code>wait</code>, <code>join</code>, <code>BlockingQueue.take</code>...), az <code>InterruptedException</code>-nel tér vissza, és a jelző törlődik. Ha épp számol, a szálnak magának kell figyelnie: <code>Thread.currentThread().isInterrupted()</code> (vagy a statikus <code>Thread.interrupted()</code>, ami közben törli is a jelzőt).`
  },
  {
    n: 57, g: 'egyeb',
    q: 'Sok szálon futtatjuk az alábbi kódot, ahol <code>a</code> és <code>b</code> két <code>Semaphore</code>, <code>permitsA</code> és <code>permitsB</code> számú engedéllyel, <code>value</code> egy egyszerű <code>int</code>, és ezen kívül más tevékenység nincs. Milyen feltétel garantálja, hogy <code>value</code> a futás végére (szálak száma × <code>ITER_COUNT</code>) értéket vegyen fel?',
    code: `for (int i = 0; i < ITER_COUNT; i++) {
    a.acquire();
    b.acquire();
    ++value;
    a.release();
    b.release();
}`,
    a: '<code>permitsA == 1 || permitsB == 1</code>',
    why: `A <code>++value</code> nem atomi, ezért a helyes eredményhez az kell, hogy egyszerre legfeljebb egy szál legyen a növelésnél. Egy pontosan 1 engedélyes szemafor kölcsönös kizárást (mutexet) valósít meg: aki átjutott rajta, egyedül van a <code>++value</code>-nál, és ekkor a másik szemafor engedélyszáma már mindegy. Ha mindkettőnek legalább 2 engedélye van, két szál egyszerre bejuthat, és elveszhet egy növelés. Holtpont nincs, mert minden szál ugyanabban a sorrendben (először <code>a</code>, aztán <code>b</code>) szerzi meg az engedélyeket. A láthatóság is rendben van, mert a <code>release()</code> és az azt követő <code>acquire()</code> között happens-before kapcsolat van.`,
    note: 'Hallgatólagos feltétel, hogy mindkét engedélyszám legalább 1: ha valamelyik 0, mindenki örökre blokkolódik.'
  }
];

// ================= STATE =================
const EXAM_BANK_STORAGE_KEY = 'konkurens_zh_exam_bank_v1';
const ebState = {
  marks: (() => {
    try { return JSON.parse(localStorage.getItem(EXAM_BANK_STORAGE_KEY) || '{}'); } catch (_) { return {}; }
  })(),
  revealed: new Set(),
  revealAll: false,
  filter: 'all',
  order: null // { groupId: [n, n, ...] } ha keverve van
};

function ebSave() {
  try { localStorage.setItem(EXAM_BANK_STORAGE_KEY, JSON.stringify(ebState.marks)); } catch (_) {}
}

// ================= HTML BUILD =================
function ebCardHtml(item) {
  const group = EXAM_BANK_GROUPS.find((g) => g.id === item.g);
  const codeHtml = item.code ? window.javaBlock(`${item.n}. kérdés`, item.code) : '';
  return `
    <div class="eb-card" id="eb-card-${item.n}" data-n="${item.n}">
      <div class="eb-card-head">
        <span class="eb-num">${item.n}.</span>
        <span class="eb-src">${escapeHtml(group.tag)}</span>
        <span class="eb-status" id="eb-status-${item.n}"></span>
      </div>
      <div class="eb-q">${item.q}</div>
      ${item.codeAfter ? '' : codeHtml}
      <button class="eb-reveal-btn" onclick="ebReveal(${item.n})">👀 Mutasd a választ</button>
      <div class="eb-answer-wrap">
        <div class="eb-answer"><span class="eb-label">Helyes válasz</span>${item.a}</div>
        <div class="eb-why"><span class="eb-label">Miért?</span>${item.why}</div>
        ${item.codeAfter ? codeHtml : ''}
        ${item.note ? `<div class="eb-note"><strong>Megjegyzés:</strong> ${escapeHtml(item.note)}</div>` : ''}
        <div class="eb-grade">
          <span class="eb-grade-label">Tudtad?</span>
          <button class="eb-grade-btn known" onclick="ebMark(${item.n}, 'known')">✓ Tudtam</button>
          <button class="eb-grade-btn unknown" onclick="ebMark(${item.n}, 'unknown')">✗ Nem tudtam</button>
        </div>
      </div>
    </div>
  `;
}

function ebControlsHtml() {
  return `
    <p>A vizsga kérdésbankjának összes kérdése, a helyes válasszal és egy rövid magyarázattal, hogy <strong>miért</strong> az a jó válasz. Így gyakorolj:</p>
    <ol>
      <li>Olvasd el a kérdést, és <strong>mondd ki magadban a választ</strong>, mielőtt felfeded.</li>
      <li>Fedd fel, olvasd el a magyarázatot, és jelöld: <strong>✓ Tudtam</strong> vagy <strong>✗ Nem tudtam</strong>.</li>
      <li>Utána szűrj a „Nem tudtam” kártyákra, és ismételd őket, amíg mind zöld nem lesz. A jelöléseidet a böngésző megjegyzi.</li>
    </ol>
    <div class="eb-panel">
      <div class="eb-stats" id="eb-stats"></div>
      <div class="eb-progress-track"><div class="eb-progress-known" id="eb-progress-known"></div><div class="eb-progress-unknown" id="eb-progress-unknown"></div></div>
      <div class="eb-toolbar">
        <div class="eb-filter-group" role="group" aria-label="Szűrés">
          <button class="eb-chip" data-filter="all" onclick="ebSetFilter('all')">Mind</button>
          <button class="eb-chip" data-filter="new" onclick="ebSetFilter('new')">Még nem jelölt</button>
          <button class="eb-chip" data-filter="unknown" onclick="ebSetFilter('unknown')">✗ Nem tudtam</button>
          <button class="eb-chip" data-filter="known" onclick="ebSetFilter('known')">✓ Tudtam</button>
        </div>
        <div class="eb-action-group">
          <button class="eb-action" id="eb-shuffle-btn" onclick="ebToggleShuffle()">🔀 Keverés</button>
          <button class="eb-action" id="eb-revealall-btn" onclick="ebToggleRevealAll()">📖 Összes válasz mutatása</button>
          <button class="eb-action danger" onclick="ebReset()">↺ Jelölések törlése</button>
        </div>
      </div>
    </div>
    <p class="eb-footnote">A kérdések csoportjai a kérdésbank címkéit követik (26_5_18, 26_1_9, 26_1_14, kvíz, kvíz A). A kérdésbank 48. kérdése csak egy képlinket tartalmazott szöveg nélkül, ezért kimaradt.</p>
  `;
}

// ================= ACTIONS =================
window.ebReveal = function (n) {
  ebState.revealed.add(n);
  ebApplyCard(n);
};

window.ebMark = function (n, value) {
  if (ebState.marks[n] === value) {
    delete ebState.marks[n]; // ugyanarra kattintva visszavonja
  } else {
    ebState.marks[n] = value;
  }
  ebSave();
  ebApplyCard(n);
  ebApplyFilter();
  ebUpdateStats();
};

window.ebSetFilter = function (filter) {
  ebState.filter = filter;
  ebApplyFilter();
};

window.ebToggleRevealAll = function () {
  ebState.revealAll = !ebState.revealAll;
  if (!ebState.revealAll) ebState.revealed.clear();
  EXAM_BANK.forEach((item) => ebApplyCard(item.n));
  ebUpdateButtons();
};

window.ebToggleShuffle = function () {
  if (ebState.order) {
    ebState.order = null;
  } else {
    ebState.order = {};
    EXAM_BANK_GROUPS.forEach((g) => {
      const ns = EXAM_BANK.filter((item) => item.g === g.id).map((item) => item.n);
      for (let i = ns.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ns[i], ns[j]] = [ns[j], ns[i]];
      }
      ebState.order[g.id] = ns;
    });
  }
  ebApplyOrder();
  ebUpdateButtons();
};

window.ebReset = function () {
  if (Object.keys(ebState.marks).length === 0) return;
  if (!window.confirm('Biztosan törlöd az összes „Tudtam / Nem tudtam” jelölést?')) return;
  ebState.marks = {};
  ebSave();
  EXAM_BANK.forEach((item) => ebApplyCard(item.n));
  ebApplyFilter();
  ebUpdateStats();
};

// ================= DOM SYNC =================
function ebApplyCard(n) {
  const card = document.getElementById(`eb-card-${n}`);
  if (!card) return;
  const mark = ebState.marks[n];
  const open = ebState.revealAll || ebState.revealed.has(n) || false;
  card.classList.toggle('is-open', open);
  card.classList.toggle('is-known', mark === 'known');
  card.classList.toggle('is-unknown', mark === 'unknown');
  const status = document.getElementById(`eb-status-${n}`);
  if (status) {
    status.textContent = mark === 'known' ? '✓ Tudtam' : mark === 'unknown' ? '✗ Nem tudtam' : '';
  }
  card.querySelectorAll('.eb-grade-btn').forEach((btn) => {
    const isActive = (btn.classList.contains('known') && mark === 'known') ||
      (btn.classList.contains('unknown') && mark === 'unknown');
    btn.classList.toggle('active', isActive);
  });
}

function ebMatchesFilter(n) {
  const mark = ebState.marks[n];
  switch (ebState.filter) {
    case 'new': return !mark;
    case 'known': return mark === 'known';
    case 'unknown': return mark === 'unknown';
    default: return true;
  }
}

function ebApplyFilter() {
  EXAM_BANK.forEach((item) => {
    const card = document.getElementById(`eb-card-${item.n}`);
    if (card) card.hidden = !ebMatchesFilter(item.n);
  });
  // Üres csoportok elrejtése, és üzenet, ha semmi nem maradt
  let visibleTotal = 0;
  EXAM_BANK_GROUPS.forEach((g) => {
    const list = document.getElementById(`eb-list-${g.id}`);
    if (!list) return;
    const visible = list.querySelectorAll('.eb-card:not([hidden])').length;
    visibleTotal += visible;
    const sectionCard = list.closest('.section-card');
    if (sectionCard) sectionCard.hidden = visible === 0;
  });
  const empty = document.getElementById('eb-empty');
  if (empty) empty.hidden = visibleTotal !== 0;
  document.querySelectorAll('.eb-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.filter === ebState.filter);
  });
}

function ebApplyOrder() {
  EXAM_BANK_GROUPS.forEach((g) => {
    const list = document.getElementById(`eb-list-${g.id}`);
    if (!list) return;
    const ns = ebState.order
      ? ebState.order[g.id]
      : EXAM_BANK.filter((item) => item.g === g.id).map((item) => item.n);
    ns.forEach((n) => {
      const card = document.getElementById(`eb-card-${n}`);
      if (card) list.appendChild(card);
    });
  });
}

function ebUpdateStats() {
  const total = EXAM_BANK.length;
  const known = EXAM_BANK.filter((item) => ebState.marks[item.n] === 'known').length;
  const unknown = EXAM_BANK.filter((item) => ebState.marks[item.n] === 'unknown').length;
  const rest = total - known - unknown;
  const stats = document.getElementById('eb-stats');
  if (stats) {
    stats.innerHTML = `
      <span class="eb-stat known">✓ ${known} tudtam</span>
      <span class="eb-stat unknown">✗ ${unknown} nem tudtam</span>
      <span class="eb-stat">○ ${rest} még nem jelölt</span>
      <span class="eb-stat total">Összesen: ${total} kérdés</span>
    `;
  }
  const kBar = document.getElementById('eb-progress-known');
  const uBar = document.getElementById('eb-progress-unknown');
  if (kBar) kBar.style.width = `${(known / total) * 100}%`;
  if (uBar) uBar.style.width = `${(unknown / total) * 100}%`;
}

function ebUpdateButtons() {
  const shuffleBtn = document.getElementById('eb-shuffle-btn');
  if (shuffleBtn) {
    shuffleBtn.textContent = ebState.order ? '↩ Eredeti sorrend' : '🔀 Keverés';
    shuffleBtn.classList.toggle('active', Boolean(ebState.order));
  }
  const revealBtn = document.getElementById('eb-revealall-btn');
  if (revealBtn) {
    revealBtn.textContent = ebState.revealAll ? '🙈 Válaszok elrejtése' : '📖 Összes válasz mutatása';
    revealBtn.classList.toggle('active', ebState.revealAll);
  }
}

function ebOnRender() {
  ebApplyOrder();
  EXAM_BANK.forEach((item) => ebApplyCard(item.n));
  ebApplyFilter();
  ebUpdateStats();
  ebUpdateButtons();
}

// ================= TOPIC REGISTRATION =================
window.TOPICS.push({
  id: 'exam-bank',
  num: '?',
  group: 'ZH Felkészülés',
  badge: `Vizsga kérdésbank • ${EXAM_BANK.length} kérdés magyarázattal`,
  title: 'Vizsga Kérdésbank — Gyakorlókártyák',
  lead: 'A vizsgára kapott kérdésbank összes kérdése. Előbb gondold végig a választ, utána fedd fel, olvasd el, miért ez a helyes, és jelöld, hogy tudtad-e.',
  onRender: ebOnRender,
  sections: [
    {
      id: 'eb-gyakorlas',
      title: '🎯 Gyakorlás és haladás',
      html: ebControlsHtml() + '<div class="eb-empty" id="eb-empty" hidden>Ebben a szűrésben nincs kérdés. Válts a „Mind” nézetre!</div>'
    },
    ...EXAM_BANK_GROUPS.map((g) => ({
      id: `eb-${g.id}`,
      title: g.title,
      html: `<div class="eb-list" id="eb-list-${g.id}">${EXAM_BANK.filter((item) => item.g === g.id).map(ebCardHtml).join('')}</div>`
    }))
  ]
});
