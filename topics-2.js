// Témakörök 5 - 9: Szinkronizált adatszerkezetek & BlockingQueue, Holtpont, wait-notify, Explicit zárak, Aukciós ház ZH

window.TOPICS.push(
  // =========================================================================
  // 5. SZINKRONIZÁLT ADATSZERKEZETEK ÉS BLOCKINGQUEUE
  // =========================================================================
  {
    id: 'collections-queues',
    num: '05',
    group: 'Haladó Eszközök',
    badge: '5. gyakorlat • Kollekciók & Pipeline',
    title: 'Szinkronizált Kollekciók, ConcurrentHashMap & BlockingQueue',
    lead: ' Ez a témakör a ZH-k abszolút gerince: mikor kell kézzel zárolni egy listát bejáráskor, miért gyorsabb a ConcurrentHashMap, és hogyan építünk adatcsatornát (Pipeline) BlockingQueue-val.',
    sections: [
      {
        id: 'synchronized-list-map',
        title: '📦 Collections.synchronizedList / Map vs. ConcurrentHashMap',
        html: `
          <p>A sima <code>ArrayList</code>, <code>LinkedList</code> és <code>HashMap</code> <strong>nem szálbiztosak</strong>. Két fő családdal tehetjük őket szálbiztossá:</p>
          <div class="compare-grid">
            <div class="compare-box warn" style="border-color: var(--warning-border); background: var(--warning-bg);">
              <span class="compare-label" style="color: var(--warning);">1. Régi burkolók: Collections.synchronizedList / Map</span>
              <p>Minden egyes metódust (<code>add</code>, <code>get</code>, <code>put</code>) egyetlen közös zárral véd.</p>
              <p><strong>CSAPDA:</strong> Bejáráskor (<code>for-each</code> / <code>Iterator</code>) <strong>KÖTELEZŐ kézzel is köré írni:</strong> <code>synchronized (list) { for (...) }</code>, különben <code>ConcurrentModificationException</code>-t kapsz!</p>
            </div>
            <div class="compare-box good">
              <span class="compare-label">2. Modern: ConcurrentHashMap / ConcurrentLinkedQueue</span>
              <p>Finomszemcsés belső zárolást használ, sok szál párhuzamosan írhatja és olvashatja.</p>
              <p><strong>ELŐNY:</strong> Bejáráskor <strong>NEM kell külső <code>synchronized</code> blokk</strong>, és soha nem dob <code>ConcurrentModificationException</code>-t!</p>
            </div>
          </div>
          ${javaBlock('StockExchangeDemo.java', String.raw`
import java.util.*;
import java.util.concurrent.*;

public class StockExchangeDemo {
    public static void main(String[] args) throws InterruptedException {
        // 1. VERZIÓ: Collections.synchronizedMap -> iteráláskor KÖTELEZŐ a synchronized(syncMap)!
        Map<String, Double> syncMap = Collections.synchronizedMap(new HashMap<>());
        syncMap.put("OTP", 100.0);

        synchronized (syncMap) { // <-- Enélkül ConcurrentModificationException lenne!
            for (var entry : syncMap.entrySet()) {
                System.out.println(entry.getKey() + ": " + entry.getValue());
            }
        }

        // 2. VERZIÓ (ZH-ra AJÁNLOTT!): ConcurrentHashMap (5. gyakorlat Tőzsde feladat)
        ConcurrentMap<String, Double> stocks = new ConcurrentHashMap<>();
        List<String> tickers = List.of("AAPL", "GOOG", "MSFT", "NVDA");
        for (String t : tickers) {
            stocks.put(t, 100.0);
        }

        ExecutorService brokers = Executors.newFixedThreadPool(16);
        for (int b = 0; b < 100; b++) {
            brokers.submit(() -> {
                ThreadLocalRandom rnd = ThreadLocalRandom.current();
                for (int round = 0; round < 10_000; round++) {
                    String stock = tickers.get(rnd.nextInt(tickers.size()));
                    boolean buy = rnd.nextBoolean();

                    // ATOMI értékfrissítés a ConcurrentHashMap-ben!
                    stocks.computeIfPresent(stock, (key, price) ->
                        buy ? price * 1.01 : price * 0.99
                    );
                }
            });
        }

        // Árfolyam-kiíró szál: NEM kell synchronized blokk az iteráció köré!
        for (var entry : stocks.entrySet()) {
            System.out.printf("%s -> %.2f $%n", entry.getKey(), entry.getValue());
        }

        brokers.shutdown();
        brokers.awaitTermination(1, TimeUnit.MINUTES);
    }
}
          `)}
        `
      },
      {
        id: 'blockingqueue-tablazat',
        title: '🚇 BlockingQueue — A 4 Műveletpár (Ezt kérdezik a legtöbbet!)',
        html: `
          <p>A <code>BlockingQueue&lt;E&gt;</code> (megvalósításai: fix kapacitású <code>new ArrayBlockingQueue&lt;&gt;(kapacitas)</code> és opcionálisan korlátlan <code>new LinkedBlockingQueue&lt;&gt;()</code>) automatikusan megoldja a termelő–fogyasztó szinkronizációt:</p>
          <ul>
            <li>Ha a sor <strong>üres</strong>, a kivevő szál automatikusan elalszik, amíg valaki be nem tesz egy elemet.</li>
            <li>Ha a sor <strong>tele van</strong>, a betevő szál automatikusan elalszik, amíg nem szabadul fel hely.</li>
          </ul>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Művelet</th>
                  <th>Kivételt dob</th>
                  <th>Azonnal visszatér (<code>false</code> / <code>null</code>)</th>
                  <th>Blokkol végtelenségig ⭐</th>
                  <th>Blokkol időkorláttal ⭐⭐</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Betesz (Insert)</strong></td>
                  <td><code>add(e)</code></td>
                  <td><code>offer(e)</code></td>
                  <td><strong><code>put(e)</code></strong></td>
                  <td><strong><code>offer(e, time, unit)</code></strong></td>
                </tr>
                <tr>
                  <td><strong>Kivesz (Remove)</strong></td>
                  <td><code>remove()</code></td>
                  <td><code>poll()</code></td>
                  <td><strong><code>take()</code></strong></td>
                  <td><strong><code>poll(time, unit)</code></strong></td>
                </tr>
                <tr>
                  <td><strong>Megnéz (Examine)</strong></td>
                  <td><code>element()</code></td>
                  <td><code>peek()</code></td>
                  <td><em>—</em></td>
                  <td><em>—</em></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="callout tip">
            <div class="callout-title">💡 ZH Tipp: Mikor melyiket használd?</div>
            <p>• Klasszikus Pipeline / Termelő-fogyasztó: <strong><code>queue.put(elem)</code></strong> és <strong><code>queue.take()</code></strong> (mindkettő dobhat <code>InterruptedException</code>-t, és <code>null</code> elemet tilos betenni!).</p>
            <p>• Időkorlátos várakozás (pl. <em>„várj legfeljebb 1 ms-ig új licitre”</em>): <strong><code>var offer = queue.poll(1, TimeUnit.MILLISECONDS);</code></strong> — ha lejárt az idő és nem jött semmi, <strong><code>null</code></strong>-t ad vissza!</p>
          </div>
        `
      },
      {
        id: 'pipeline-poison-pill',
        title: '🔗 Csatorna (Pipeline) & Végjel (Poison Pill) + Prímszűrő minta',
        html: `
          <p>Hogyan tudja egy <code>queue.take()</code> ciklusban várakozó fogyasztó szál, hogy nem jön több adat és leállhat? Egy <strong>speciális végjellel (extremális elemmel / Poison Pill)</strong>, pl. <code>""</code> vagy <code>Integer.MAX_VALUE</code>!</p>
          <p><strong>Fontos szabály:</strong> Ha több szál vagy több csatorna-fokozat van egymás után kötve, a végjelet kiolvasás után <strong>tovább kell küldeni</strong> a következő sorba (vagy több fogyasztó esetén visszatenni), mielőtt a szál kilép a ciklusból!</p>
          ${javaBlock('PrimeFilterPipeline.java', String.raw`
import java.util.*;
import java.util.concurrent.*;

// Az 5. gyakorlat híres Prímszűrő Pipeline feladata (BlockingQueue + Callable + invokeAll)
public class PrimeFilterPipeline {
    private static final int NO_FURTHER_INPUT = Integer.MAX_VALUE;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        final int STAGE_COUNT = 7;

        // STAGE_COUNT fokozathoz STAGE_COUNT + 1 darab sor tartozik!
        List<BlockingQueue<Integer>> queues = new ArrayList<>();
        for (int i = 0; i <= STAGE_COUNT; i++) {
            queues.add(new LinkedBlockingQueue<>());
        }

        int[] stagePrimes = new int[STAGE_COUNT];
        List<Callable<List<Integer>>> tasks = new ArrayList<>();

        for (int i = 0; i < STAGE_COUNT; i++) {
            final int stageIdx = i;
            final BlockingQueue<Integer> inQueue = queues.get(i);
            final BlockingQueue<Integer> outQueue = queues.get(i + 1);

            tasks.add(() -> {
                List<Integer> filteredOut = new ArrayList<>();

                // 1. Az első beérkező szám lesz ennek a fokozatnak a saját prímszáma
                int myPrime = inQueue.take();
                if (myPrime == NO_FURTHER_INPUT) {
                    outQueue.put(NO_FURTHER_INPUT);
                    return filteredOut;
                }
                stagePrimes[stageIdx] = myPrime;

                // 2. A további számokat szűrjük
                while (true) {
                    int num = inQueue.take();
                    if (num == NO_FURTHER_INPUT) {
                        // NAGYON FONTOS: továbbküldjük a végjelet a következő fokozatnak!
                        outQueue.put(NO_FURTHER_INPUT);
                        break;
                    }
                    if (num % myPrime == 0) {
                        filteredOut.add(num); // Osztható -> kiszűrjük!
                    } else {
                        outQueue.put(num);    // Nem osztható -> továbbküldjük!
                    }
                }
                return filteredOut;
            });
        }

        // Bemenet feltöltése az első sorba (3, 5, 7, ..., 99 + VÉGJEL)
        BlockingQueue<Integer> firstQueue = queues.get(0);
        for (int n = 3; n < 100; n += 2) {
            firstQueue.put(n);
        }
        firstQueue.put(NO_FURTHER_INPUT);

        // Elindítjuk az összes fokozatot és bevárjuk az eredményüket invokeAll-lal!
        ExecutorService pool = Executors.newFixedThreadPool(STAGE_COUNT);
        List<Future<List<Integer>>> results = pool.invokeAll(tasks);

        for (int i = 0; i < STAGE_COUNT; i++) {
            System.out.println("Filtered by " + stagePrimes[i] + ": " + results.get(i).get());
        }

        // Az utolsó sorban maradt számok (a végjel kivételével)
        List<Integer> remaining = new ArrayList<>(queues.get(STAGE_COUNT));
        remaining.remove(Integer.valueOf(NO_FURTHER_INPUT));
        System.out.println("Remaining: " + remaining);

        pool.shutdown();
    }
}
          `)}
        `
      }
    ]
  },

  // =========================================================================
  // 6. HOLTPONT (DEADLOCK) ÉS MEGELŐZÉSE
  // =========================================================================
  {
    id: 'deadlock',
    num: '06',
    group: 'Haladó Eszközök',
    badge: '6. gyakorlat • Holtpontok',
    title: 'Holtpont (Deadlock) & Zár-sorbarendezés',
    lead: 'Amikor a program kivétel nélkül egyszerűen megfagy: két szál egymás zárjára vár a végtelenségig. Szerencsére egyetlen egyszerű szabállyal 100%-osan megelőzhető!',
    sections: [
      {
        id: 'mi-a-holtpont',
        title: '🧊 Mikor alakul ki Holtpont? (Étkező filozófusok & Tömbcserék)',
        html: `
          <p>Holtpont akkor jön létre, ha az 1. szál megszerzi az <code>A</code> zárat és vár a <code>B</code> zárra, miközben a 2. szál már megszerezte a <code>B</code> zárat és vár az <code>A</code> zárra (<em>körkörös várakozás</em>).</p>
          <div class="callout tip">
            <div class="callout-title">✅ Az Univerzális Megoldás: Globális Zár-sorrend (Lock Ordering)</div>
            <p>Ha egyszerre két erőforrást kell zárolnod (pl. két villát az <em>Étkező filozófusoknál</em>, vagy két tömbelemet a <em>Switcheroo</em> / <em>InefficientSorter</em> feladatban), <strong>mindig a kisebb sorszámút (indexűt) zárold először, és a nagyobb sorszámút másodszor!</strong> Így soha nem tud kialakulni kör!</p>
          </div>
          ${javaBlock('DiningPhilosophersSafe.java', String.raw`
public class DiningPhilosophersSafe {
    public static void main(String[] args) {
        final int COUNT = 5;
        Object[] forks = new Object[COUNT];
        for (int i = 0; i < COUNT; i++) {
            forks[i] = new Object();
        }

        for (int i = 0; i < COUNT; i++) {
            final int id = i;
            final int leftIdx = id;
            final int rightIdx = (id + 1) % COUNT;

            // HOLTPONT ELKERÜLÉSE: mindig az alacsonyabb indexű villát vesszük fel először!
            final Object firstFork = forks[Math.min(leftIdx, rightIdx)];
            final Object secondFork = forks[Math.max(leftIdx, rightIdx)];

            new Thread(() -> {
                for (int meal = 0; meal < 100; meal++) {
                    // Gondolkodik...
                    synchronized (firstFork) {
                        synchronized (secondFork) {
                            // Eszik (mindkét villa nála van, holtpont kizárva!)
                            System.out.println(id + ". filozófus eszik.");
                        }
                    }
                }
            }, "Filozofus-" + id).start();
        }
    }
}
          `)}
        `
      },
      {
        id: 'switcheroo-ket-index',
        title: '🔄 Switcheroo minta: Két véletlen tömbelem közti biztonságos átutalás',
        html: `
          <p>A 4. és 6. gyakorlat visszatérő ZH feladata: egy 100 elemű tömbben szálak véletlenszerűen kiválasztanak két indexet (<code>from</code> és <code>to</code>), és értéket tesznek át egyikből a másikba, miközben az összegnek változatlannak kell maradnia.</p>
          <p><strong>Vigyázz egy apró részletre:</strong> ha <code>from == to</code>, akkor azonnal ugorj a következő körre (<code>continue</code>), mielőtt kétszer zárolnád ugyanazt, vagy magának utalnál!</p>
          ${javaBlock('SwitcherooSafe.java', String.raw`
import java.util.Arrays;
import java.util.concurrent.*;

public class SwitcherooSafe {
    public static void main(String[] args) throws InterruptedException {
        final int SIZE = 100;
        final int THREADS = 10;
        final int STEPS = 10_000;

        int[] accounts = new int[SIZE];
        Object[] locks = new Object[SIZE];
        for (int i = 0; i < SIZE; i++) {
            accounts[i] = 1000;
            locks[i] = new Object();
        }

        ExecutorService pool = Executors.newFixedThreadPool(THREADS);

        for (int t = 0; t < THREADS; t++) {
            pool.submit(() -> {
                ThreadLocalRandom rnd = ThreadLocalRandom.current();
                for (int step = 0; step < STEPS; step++) {
                    int from = rnd.nextInt(SIZE);
                    int to = rnd.nextInt(SIZE);
                    if (from == to) continue; // Ugyanaz az elem -> nincs teendő!

                    // Zár-sorbarendezés a holtpont ellen!
                    Object firstLock = locks[Math.min(from, to)];
                    Object secondLock = locks[Math.max(from, to)];

                    synchronized (firstLock) {
                        synchronized (secondLock) {
                            if (accounts[from] > 0) {
                                int amount = rnd.nextInt(1, accounts[from] + 1);
                                accounts[from] -= amount;
                                accounts[to] += amount;
                            }
                        }
                    }
                }
            });
        }

        pool.shutdown();
        pool.awaitTermination(1, TimeUnit.MINUTES);

        int total = Arrays.stream(accounts).sum();
        System.out.println("Végső összeg (100000 kell legyen): " + total);
    }
}
          `)}
        `
      }
    ]
  },

  // =========================================================================
  // 7. WAIT - NOTIFY - NOTIFYALL
  // =========================================================================
  {
    id: 'wait-notify',
    num: '07',
    group: 'Haladó Eszközök',
    badge: '7. gyakorlat • Monitor várakozás',
    title: 'wait(), notify() & notifyAll()',
    lead: 'Hogyan altatunk el egy szálat úgy, hogy közben ELENGEDJE a zárat, és csak akkor ébredjen fel, amikor egy másik szál jelzi neki, hogy teljesült a feltétel?',
    sections: [
      {
        id: 'wait-harom-szabalya',
        title: '📜 A wait() és notifyAll() 3 Megszeghetetlen Aranyszabálya',
        html: `
          <p>Minden Java objektumnak (<code>Object</code>) van <code>wait()</code>, <code>notify()</code> és <code>notifyAll()</code> metódusa. Így működik:</p>
          <ol>
            <li><strong>Csak <code>synchronized (lock)</code> blokkon belül hívhatod</strong>, és pontosan azon a <code>lock</code> objektumon (<code>lock.wait()</code>, <code>lock.notifyAll()</code>)! Különben azonnal <code>IllegalMonitorStateException</code> dobódik!</li>
            <li><strong>A <code>lock.wait()</code> ELENGEDI a <code>lock</code> zárját</strong> a várakozás idejére (hogy más szál beléphessen és előállíthassa a várt adatot!), majd ébredéskor <strong>visszaszerzi a zárat</strong>, mielőtt továbbhaladna! (Ezzel szemben a <code>Thread.sleep()</code> NEM engedi el a zárat!)</li>
            <li><strong>A feltételt MINDIG <code>while (...)</code> ciklusban vizsgáld, SOHA nem <code>if (...)</code>-fel!</strong> Miért? Mert előfordulhat „spurious wakeup” (spontán felébredés), vagy egy másik felébredő szál elviheti előled az elemet, mire visszaszerzed a zárat!</li>
          </ol>
          <div class="callout info">
            <div class="callout-title">ℹ️ notify() vs. notifyAll() és wait(timeout)</div>
            <p>• <code>notify()</code> csak <strong>egyetlen</strong> véletlenszerűen választott várakozó szálat ébreszt fel. Ha többféle szál (pl. termelők és fogyasztók is) vár ugyanarra a zárra, a <code>notify()</code> rossz szálat ébreszthet és beragadhat a program. Ezért ZH-n szinte mindig a <strong><code>notifyAll()</code></strong> a legbiztonságosabb választás!</p>
            <p>• <code>lock.wait(long timeoutMillis)</code>: legfeljebb ennyi ideig vár, utána magától is felébred (pl. Alvó borbély elegáns leállítása záróra után).</p>
          </div>
        `
      },
      {
        id: 'sajat-blokkolo-sor',
        title: '🛠️ Minta kód #1: Saját Blokkoló Sor (wait + notifyAll tankönyvi sablon)',
        html: `
          <p>Ha a ZH-n saját szinkronizált várakozó struktúrát kell írnod <code>wait</code>/<code>notifyAll</code>-lal, ezt a 25 soros mintát jegyezd meg — minden benne van:</p>
          ${javaBlock('SimpleBlockingQueue.java', String.raw`
import java.util.ArrayDeque;
import java.util.Queue;

public class SimpleBlockingQueue<T> {
    private final Queue<T> queue = new ArrayDeque<>();
    private final int capacity;

    public SimpleBlockingQueue(int capacity) {
        this.capacity = capacity;
    }

    // Elem betétele (ha tele van, vár!)
    public synchronized void put(T item) throws InterruptedException {
        // MINDIG while ciklusban ellenőrizzük a feltételt!
        while (queue.size() == capacity) {
            this.wait(); // Elengedi a 'this' zárat és vár
        }
        queue.add(item);
        this.notifyAll(); // Felébreszti a várakozó fogyasztókat!
    }

    // Elem kivétele (ha üres, vár!)
    public synchronized T take() throws InterruptedException {
        while (queue.isEmpty()) {
            this.wait(); // Elengedi a 'this' zárat és vár
        }
        T item = queue.remove();
        this.notifyAll(); // Felébreszti a várakozó termelőket!
        return item;
    }
}
          `)}
        `
      },
      {
        id: 'alvo-borbely',
        title: '💈 Minta kód #2: Az Alvó Borbély (BarberShop) wait(timeout)-tal',
        html: `
          <p>A 7. gyakorlat klasszikusa: a borbély alszik, ha üres a váróterem; a vendég leül és felébreszti, ha van szabad szék, különben elmegy; zárórakor pedig <code>wait(timeout)</code> segítségével megszakítás nélkül, tisztán áll le:</p>
          ${javaBlock('BarberShop.java', String.raw`
import java.util.ArrayDeque;
import java.util.Queue;

public class BarberShop {
    private static final int WAITING_CHAIRS = 3;
    private final Queue<String> waitingRoom = new ArrayDeque<>();
    private volatile boolean shopOpen = true;

    // Vendég érkezik
    public void customerArrives(String customerName) {
        synchronized (waitingRoom) {
            if (waitingRoom.size() == WAITING_CHAIRS) {
                System.out.println(customerName + " elment, mert tele a váróterem.");
                return;
            }
            waitingRoom.add(customerName);
            System.out.println(customerName + " leült a váróban.");
            waitingRoom.notifyAll(); // Felébreszti az alvó borbélyt!
        }
    }

    // A borbély szála
    public void barberWork() {
        while (true) {
            String nextCustomer;
            synchronized (waitingRoom) {
                while (waitingRoom.isEmpty() && shopOpen) {
                    try {
                        // Időkorlátos wait: ha közben bezár a bolt, nem ragad bent örökre!
                        waitingRoom.wait(100);
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        return;
                    }
                }
                if (waitingRoom.isEmpty() && !shopOpen) {
                    System.out.println("Nincs több vendég és záróra -> Borbély hazamegy.");
                    return;
                }
                nextCustomer = waitingRoom.poll();
            }

            // A hajvágást MÁR A ZÁRON KÍVÜL végezzük, hogy közben új vendégek leülhessenek a váróba!
            System.out.println("Borbély vágja " + nextCustomer + " haját...");
            try { Thread.sleep(50); } catch (InterruptedException ignored) {}
        }
    }

    public void closeShop() {
        shopOpen = false;
        synchronized (waitingRoom) {
            waitingRoom.notifyAll();
        }
    }
}
          `)}
          <div class="callout tip">
            <div class="callout-title">💡 Figyeld meg a fenti kódban a profi fogást!</div>
            <p>A hajvágást (<code>Thread.sleep(50)</code>) a <code>synchronized (waitingRoom)</code> blokkon <strong>kívül</strong> csináljuk! Ha bent hagynánk, amíg a borbély hajat vág, egyetlen érkező vendég sem tudna belépni a váróterembe!</p>
          </div>
        `
      }
    ]
  },

  // =========================================================================
  // 8. EXPLICIT ZÁRAK (LOCK, READWRITELOCK)
  // =========================================================================
  {
    id: 'explicit-locks',
    num: '08',
    group: 'Haladó Eszközök',
    badge: '8. gyakorlat • java.util.concurrent.locks',
    title: 'Explicit Zárak: ReentrantLock & ReadWriteLock',
    lead: 'Amikor a synchronized már túl rugalmatlan: külön olvasói és írói zárak a maximális párhuzamosságért, kiéheztetés elleni igazságos (fair) sorrend és tryLock.',
    sections: [
      {
        id: 'reentrantlock-try-finally',
        title: '🔐 ReentrantLock és a KÖTELEZŐ try-finally szabály',
        html: `
          <p>A <code>java.util.concurrent.locks.Lock</code> (leggyakoribb osztálya: <code>ReentrantLock</code>) kézzel kérhető el és engedhető el. Három extra képessége van a <code>synchronized</code>-hoz képest:</p>
          <ul>
            <li><strong><code>lock.tryLock()</code></strong> (vagy <code>lock.tryLock(10, TimeUnit.MILLISECONDS)</code>): megpróbálja megszerezni a zárat blokkolás nélkül — ha nem sikerül, <code>false</code>-t ad vissza, így elkerülhető a holtpont!</li>
            <li><strong>Igazságosság (Fairness):</strong> <code>new ReentrantLock(true)</code> garantálja, hogy a legrégebb óta várakozó szál kapja meg először a zárat (nincs kiéheztetés!).</li>
            <li><strong>Több várakozási feltétel (<code>Condition</code>):</strong> <code>Condition notEmpty = lock.newCondition();</code> -> <code>notEmpty.await()</code> és <code>notEmpty.signalAll()</code>.</li>
          </ul>
          <div class="callout danger">
            <div class="callout-title">🚨 A legfontosabb szabály: unlock() MINDIG finally blokkban!</div>
            <p>A <code>synchronized</code> kivétel esetén automatikusan elengedi a zárat, az explicit <code>Lock</code> viszont <strong>NEM</strong>! Ha nem teszed <code>finally</code> ágba az <code>unlock()</code>-ot, egy kivétel örökre zárva hagyja a lakatot!</p>
          </div>
          ${javaBlock('TryLockPattern.java', String.raw`
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

public class TryLockPattern {
    private final Lock lock = new ReentrantLock(true); // fair = true

    public void criticalWork() {
        lock.lock(); // 1. A try ELŐTT szerezzük meg a zárat!
        try {
            // Kritikus szakasz...
        } finally {
            lock.unlock(); // 2. Kivétel esetén is GARANTÁLTAN felold!
        }
    }

    public boolean tryCriticalWork() throws InterruptedException {
        // Csak akkor lépünk be a try-finally-ba, ha a tryLock() true-t adott vissza!
        if (lock.tryLock(5, TimeUnit.MILLISECONDS)) {
            try {
                // Kritikus szakasz...
                return true;
            } finally {
                lock.unlock();
            }
        }
        return false; // Nem sikerült megszerezni a zárat 5 ms alatt
    }
}
          `)}
        `
      },
      {
        id: 'readwritelock',
        title: '📖✍️ Írók és Olvasók: ReadWriteLock & ReentrantReadWriteLock(true)',
        html: `
          <p>A 8. gyakorlat központi feladata: egy adatbázist sok szál olvas és néha néhány szál ír. Ha sima <code>synchronized</code> blokkot használunk, az olvasók is feleslegesen kizárják egymást, pedig <strong>a párhuzamos olvasás teljesen biztonságos</strong>, amíg senki sem ír!</p>
          <ul>
            <li><strong><code>rwLock.readLock().lock()</code></strong>: Egyszerre <strong>akárhány olvasó</strong> bent lehet párhuzamosan (ha épp nincs író).</li>
            <li><strong><code>rwLock.writeLock().lock()</code></strong>: <strong>Teljesen kizárólagos!</strong> Csak akkor léphet be, ha sem más író, sem egyetlen olvasó sincs bent.</li>
            <li><strong>Igazságos sorrend (<code>new ReentrantReadWriteLock(true)</code>):</strong> Megakadályozza, hogy a folyamatosan érkező olvasók <em>kiéheztessék (starvation)</em> a várakozó írót!</li>
          </ul>
          ${javaBlock('ReadersWritersDatabase.java', String.raw`
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class ReadersWritersDatabase {
    private final Map<String, String> db = new HashMap<>();
    // true = igazságos (fair) mód, így a sok olvasó nem éhezteti ki az írókat!
    private final ReadWriteLock rwLock = new ReentrantReadWriteLock(true);

    // PÁRHUZAMOS OLVASÁS: egyszerre több szál is futtathatja!
    public String readData(String key) {
        rwLock.readLock().lock();
        try {
            return db.get(key);
        } finally {
            rwLock.readLock().unlock();
        }
    }

    // KIZÁRÓLAGOS ÍRÁS: egyszerre csak 1 író lehet bent, és 0 olvasó!
    public void writeData(String key, String value) {
        rwLock.writeLock().lock();
        try {
            db.put(key, value);
        } finally {
            rwLock.writeLock().unlock();
        }
    }
}
          `)}
        `
      }
    ]
  },

  // =========================================================================
  // 9. NAGY ZH SZIMULÁCIÓ: AUKCIÓS HÁZ (AUCTIONHOUSE) + CHECKLIST
  // =========================================================================
  {
    id: 'auction-zh',
    num: '09',
    group: 'ZH Felkészülés',
    badge: '9. gyakorlat • Komplex ZH minta',
    title: 'Komplex ZH Megoldás: Aukciós Ház + Beadási Checklist',
    lead: 'Így áll össze az összes tanult eszköz egyetlen valódi, nagy ZH feladatban (Művészek, Árverésvezető és Műgyűjtők). Tanulmányozd át a trükkjeit — a csütörtöki ZH nagyon hasonló felépítésű szokott lenni!',
    sections: [
      {
        id: 'aukcios-haz-anatomia',
        title: '🏛️ Az Aukciós Ház (AuctionHouse) tervezési döntései',
        html: `
          <p>Nézzük meg, hogyan fordítjuk le a feladat szövegét hibátlan konkurens eszközökre:</p>
          <ol>
            <li><strong>Művészek (<code>Artist</code>):</strong> Közösen töltik az <code>nfts</code> tömböt és csökkentik a <code>remainingNftPrice</code> keretet. Mivel a <em>„belefér-e még a tömbbe ÉS a keretbe, majd beszúrás”</em> egy összetett (Check-Then-Act) művelet, egy közös <code>synchronized (nftLock)</code> blokkba tesszük!</li>
            <li><strong>Árverésvezető (<code>Auctioneer</code>):</strong>
              <ul>
                <li>Addig dolgozik, amíg van élő művész (<code>artist.isAlive()</code>), utána még 100 árverést tart.</li>
                <li>Minden árveréshez létrehoz egy új <code>new LinkedBlockingQueue&lt;AuctionOffer&gt;()</code> sort és kiteszi a <strong><code>volatile BlockingQueue&lt;AuctionOffer&gt; auctionQueue</code></strong> mezőbe! (A <code>volatile</code> kötelező, hogy a gyűjtők azonnal lássák az új sort és a <code>null</code>-ra állítást is!)</li>
                <li>Licitvárás: legfeljebb <code>MAX_AUCTION_OFFERS</code> körön át hívja az <code>auctionQueue.poll(1, TimeUnit.MILLISECONDS)</code> metódust. Ha <code>null</code> jön vissza, lejárt az 1 ms -> lezárja az árverést!</li>
              </ul>
            </li>
            <li><strong>Műgyűjtők (<code>Collector</code>) — A LEGFONTOSABB ZH TRÜKK:</strong>
              <p>Amikor egy gyűjtő megnézi, hogy <code>auctionQueue != null</code>, egy ezredmásodperccel később az árverésvezető átállíthatja <code>auctionQueue = null</code>-ra! Ha a gyűjtő újra a mezőt olvasná (<code>auctionQueue.offer(...)</code>), <strong><code>NullPointerException</code>-t kapna!</strong><br>
              <strong>Megoldás:</strong> Először elmentjük egy lokális változóba: <code>BlockingQueue&lt;AuctionOffer&gt; currentQ = auctionQueue;</code> és utána már végig a <code>currentQ</code> referenciát használjuk! Ráadásul ha elmentjük egy <code>lastParticipatedQueue</code> lokális változóba is, azonnal látjuk (<code>currentQ != lastParticipatedQueue</code>), hogy ezen az aukción licitáltunk-e már!</p>
            </li>
          </ol>
          ${javaBlock('AuctionHouseComplete.java', String.raw`
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class AuctionHouseComplete {
    static final int ARTIST_COUNT = 5;
    static final int COLLECTOR_COUNT = 10;
    static final int MAX_NFT_COUNT = 200;
    static final int MAX_AUCTION_OFFERS = 5;
    static final int MAX_COLLECTOR_OFFER = 500;

    record Nft(int artistIdx, int price) {}
    record AuctionOffer(int offeredSum, String collectorName) {}

    // --- Megosztott állapotok ---
    private static final Object nftLock = new Object();
    private static final Nft[] nfts = new Nft[MAX_NFT_COUNT];
    private static int nftIdx = 0;
    private static int remainingNftPrice = 50_000;

    // KÖTELEZŐ a volatile, mert az árverésvezető cserélgeti (új sor / null), a gyűjtők pedig olvassák!
    private static volatile BlockingQueue<AuctionOffer> auctionQueue = null;

    private static final Set<String> winners = ConcurrentHashMap.newKeySet();
    private static int soldItemCount = 0;
    private static double totalCommission = 0.0;
    private static final AtomicInteger noAuctionAvailableCount = new AtomicInteger(0);

    public static void main(String[] args) throws InterruptedException {
        // 1. Művész szálak indítása
        List<Thread> artists = new ArrayList<>();
        for (int i = 0; i < ARTIST_COUNT; i++) {
            final int artistId = i;
            Thread t = new Thread(() -> runArtist(artistId), "Artist-" + artistId);
            artists.add(t);
            t.start();
        }

        // 2. Árverésvezető szál indítása
        Thread auctioneer = new Thread(() -> runAuctioneer(artists), "Auctioneer");
        auctioneer.start();

        // 3. Műgyűjtő szálak indítása
        List<Thread> collectors = new ArrayList<>();
        for (int i = 1; i <= COLLECTOR_COUNT; i++) {
            final String name = "Collector" + i;
            Thread t = new Thread(() -> runCollector(name, auctioneer), name);
            collectors.add(t);
            t.start();
        }

        // 4. Minden szereplő bevárása
        for (Thread t : artists) t.join();
        auctioneer.join();
        for (Thread t : collectors) t.join();

        System.out.printf("Eladott NFT-k: %d | Jutalék: %.2f | Győztesek: %s | Nincs aukció: %d%n",
                soldItemCount, totalCommission, winners, noAuctionAvailableCount.get());
    }

    // --- 1. MŰVÉSZ LOGIKA ---
    private static void runArtist(int artistId) {
        while (true) {
            sleepForMsec(20);
            int price = getRandomBetween(100, 1000);

            // Atomi ellenőrzés ÉS beszúrás ugyanazon zár alatt!
            synchronized (nftLock) {
                if (nftIdx >= MAX_NFT_COUNT || price > remainingNftPrice) {
                    return; // Nem fér be több vagy elfogyott a keret -> művész leáll
                }
                nfts[nftIdx++] = new Nft(artistId, price);
                remainingNftPrice -= price;
            }
        }
    }

    // --- 2. ÁRVERÉSVEZETŐ LOGIKA ---
    private static void runAuctioneer(List<Thread> artists) {
        int remainingAfterArtists = 100;

        while (true) {
            boolean anyArtistAlive = artists.stream().anyMatch(Thread::isAlive);
            if (!anyArtistAlive) {
                if (remainingAfterArtists <= 0) break;
                remainingAfterArtists--;
            }

            // Választunk egy már elkészült NFT-t
            Nft chosenNft = null;
            synchronized (nftLock) {
                if (nftIdx > 0) {
                    chosenNft = nfts[getRandomBetween(0, nftIdx - 1)];
                }
            }

            // Ha még egyetlen NFT sem készült el a futás elején, várunk kicsit
            if (chosenNft == null) {
                sleepForMsec(3);
                continue;
            }

            // Új árverés meghirdetése
            BlockingQueue<AuctionOffer> currentAuction = new LinkedBlockingQueue<>();
            auctionQueue = currentAuction;

            AuctionOffer bestOffer = null;
            for (int i = 0; i < MAX_AUCTION_OFFERS; i++) {
                try {
                    // Legfeljebb 1 ms-ig várunk új licitre
                    AuctionOffer offer = currentAuction.poll(1, TimeUnit.MILLISECONDS);
                    if (offer == null) {
                        break; // Nem jött licit időn belül -> árverés lezárása
                    }
                    if (bestOffer == null || offer.offeredSum() > bestOffer.offeredSum()) {
                        bestOffer = offer;
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }

            // Árverés lezárása: szünet alatt auctionQueue = null!
            auctionQueue = null;

            if (bestOffer != null) {
                winners.add(bestOffer.collectorName());
                soldItemCount++;
                totalCommission += (chosenNft.price() + bestOffer.offeredSum()) * 0.10;
            }

            sleepForMsec(3); // 3 ms szünet két árverés között
        }
    }

    // --- 3. MŰGYŰJTŐ LOGIKA ---
    private static void runCollector(String collectorName, Thread auctioneer) {
        BlockingQueue<AuctionOffer> lastAuction = null;

        while (auctioneer.isAlive()) {
            sleepForMsec(getRandomBetween(1, 3));

            // PROFI FOGÁS: Lokális változóba mentjük a volatile referenciát,
            // így SOHA nem kaphatunk NullPointerException-t, ha közben null-ra vált!
            BlockingQueue<AuctionOffer> q = auctionQueue;

            if (q == null) {
                noAuctionAvailableCount.incrementAndGet();
            } else if (q != lastAuction) {
                int offerPrice = getRandomBetween(1, MAX_COLLECTOR_OFFER);
                q.offer(new AuctionOffer(offerPrice, collectorName));
                lastAuction = q; // Megjegyezzük, hogy ezen az aukción már licitáltunk!
            }
        }
    }

    private static int getRandomBetween(int min, int max) {
        return ThreadLocalRandom.current().nextInt(min, max + 1);
    }

    private static void sleepForMsec(int msec) {
        try {
            Thread.sleep(msec);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
          `)}
        `
      },
      {
        id: 'beadas-elotti-checklist',
        title: '✅ 10-pontos Ellenőrzőlista a ZH Beadása Előtti Utolsó 5 Percre',
        html: `
          <p>Pipáld végig ezeket a pontokat a ZH végén, mielőtt feltöltöd a megoldásodat:</p>
          <ul class="checklist">
            <li><input type="checkbox"> <span>Minden <code>Thread</code> példányra <strong><code>.start()</code></strong>-ot hívtam (nem véletlenül <code>.run()</code>-t)?</span></li>
            <li><input type="checkbox"> <span>A szálakat külön ciklusban indítottam el, és egy <strong>másik</strong> ciklusban vártam be őket (<code>.join()</code>)?</span></li>
            <li><input type="checkbox"> <span>Ha <code>ExecutorService</code>-t használtam, meghívtam a végén a <strong><code>pool.shutdown()</code></strong> (és ha kell, <code>awaitTermination</code>) metódust, hogy a program tényleg kilépjen?</span></li>
            <li><input type="checkbox"> <span>Nincs szinkronizálatlan <code>count++</code> vagy közös <code>ArrayList.add()</code> több szál között?</span></li>
            <li><input type="checkbox"> <span>Ha <code>Collections.synchronizedList</code> / <code>synchronizedMap</code>-et járok be <code>for</code>-ciklussal, tettem köré <strong><code>synchronized (col) { ... }</code></strong> blokkot?</span></li>
            <li><input type="checkbox"> <span>Ha egy közös változót (pl. <code>boolean running</code> vagy <code>auctionQueue</code> referencia) egyik szál ír, másik olvas zárolás nélkül, kitettem rá a <strong><code>volatile</code></strong> módosítót?</span></li>
            <li><input type="checkbox"> <span>Ha két erőforrást zárolok egymásba ágyazva, rendeztem őket index szerint (<code>Math.min</code> / <code>Math.max</code>), hogy ne lehessen holtpont?</span></li>
            <li><input type="checkbox"> <span>Ha <code>wait()</code>-et használtam, <code>synchronized</code> blokkon belül van, és <code>if</code> helyett <strong><code>while (feltétel)</code></strong> ciklus veszi körül?</span></li>
            <li><input type="checkbox"> <span>Ha explicit <code>Lock</code> / <code>ReadWriteLock</code>-ot használtam, az <code>unlock()</code> garantáltan <strong><code>finally</code></strong> blokkban van?</span></li>
            <li><input type="checkbox"> <span>A program magától leáll pár másodpercen belül (nem maradt bent végtelen <code>take()</code> végjel / Poison Pill nélkül)?</span></li>
          </ul>
        `
      }
    ]
  }
);
