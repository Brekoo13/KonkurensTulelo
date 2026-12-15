// Témakörök 0 - 4: Puska, Java OOP & Lambda, Szálak, synchronized, ExecutorService

window.TOPICS.push(
  // =========================================================================
  // 0. ZH GYORSSEGÉLY & ESZKÖZVÁLASZTÓ PUSKA
  // =========================================================================
  {
    id: 'cheatsheet',
    num: '★',
    group: 'Kezdés & Puska',
    badge: 'Kezdd itt! • Gyors áttekintés',
    title: 'ZH Túlélő Puska & Eszközválasztó',
    lead: 'Ha nulláról indulsz csütörtökre, ez az oldal a térképed: megmutatja, hogy a ZH feladat szövegében lévő kulcsszavak alapján pontosan melyik Java osztályt és metódust kell elővenned.',
    sections: [
      {
        id: 'eszkozvalaszto',
        title: '🧭 „Mit használjak, ha a feladat ezt kéri?”',
        html: `
          <p>A konkurens ZH feladatok szinte mindig ugyanazokból az építőkockákból állnak össze. Keresd meg a táblázatban a helyzetet, és már látod is a pontos eszközt:</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mit kér a feladat?</th>
                  <th>Mit használj Java-ban?</th>
                  <th>Kritikus szabály / buktató</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Indíts fix számú háttérfeladatot egyszerűen</td>
                  <td><code>Thread t = new Thread(() -> { ... });</code><br><code>t.start();</code></td>
                  <td>Soha ne <code>t.run()</code>-t hívj! Egy <code>Thread</code> csak egyszer indítható el.</td>
                </tr>
                <tr>
                  <td>Várd meg, amíg a szálak befejezik a munkát</td>
                  <td><code>t.join();</code> (minden szálra külön ciklusban!)</td>
                  <td>Ne az indító <code>for</code> ciklusban hívd azonnal a <code>start()</code> után, mert akkor sorban futnak!</td>
                </tr>
                <tr>
                  <td>Szálpool (Thread Pool) kezelése</td>
                  <td><code>Executors.newFixedThreadPool(n)</code></td>
                  <td>A végén kötelező: <code>pool.shutdown();</code> + <code>pool.awaitTermination(...);</code></td>
                </tr>
                <tr>
                  <td>A szál adjon vissza eredményt (pl. részösszeg, lista)</td>
                  <td><code>Callable&lt;T&gt;</code> + <code>Future&lt;T&gt; f = pool.submit(...)</code></td>
                  <td>Az értéket az <code>f.get()</code> adja vissza (ez blokkol, amíg kész nincs a szál).</td>
                </tr>
                <tr>
                  <td>Közös számláló növelése/csökkentése több szálból</td>
                  <td><code>AtomicInteger</code> (<code>incrementAndGet()</code>) vagy <code>synchronized</code></td>
                  <td>A sima <code>count++</code> <strong>nem atomi</strong> (3 lépésből áll), adatvesztést okoz!</td>
                </tr>
                <tr>
                  <td>Leállító jelzőbit (flag) vagy cserélődő referencia</td>
                  <td><code>private volatile boolean running = true;</code></td>
                  <td><code>volatile</code> nélkül a másik szál CPU cache-ből olvashat és végtelen ciklusba ragadhat.</td>
                </tr>
                <tr>
                  <td>Termelő–fogyasztó sor / Csatorna (Pipeline) / Licitálás</td>
                  <td><code>BlockingQueue&lt;T&gt;</code> (<code>LinkedBlockingQueue</code> / <code>ArrayBlockingQueue</code>)</td>
                  <td><code>put(x)</code> és <code>take()</code> végtelenségig vár; <code>poll(ms, TimeUnit...)</code> időkorláttal vár (<code>null</code> ha lejárt).</td>
                </tr>
                <tr>
                  <td>Közös <code>Map</code> (pl. tőzsde, naptár) sok szálra</td>
                  <td><code>ConcurrentHashMap&lt;K, V&gt;</code></td>
                  <td>Iteráláskor nem dob <code>ConcurrentModificationException</code>-t; atomi módosítás: <code>compute()</code>.</td>
                </tr>
                <tr>
                  <td>Közös <code>List</code> szinkronizálása</td>
                  <td><code>Collections.synchronizedList(new ArrayList&lt;&gt;())</code></td>
                  <td>Bejáráskor (<code>for</code> / <code>Iterator</code>) <strong>kézzel is</strong> köré kell írni: <code>synchronized (list) { ... }</code>!</td>
                </tr>
                <tr>
                  <td>Két erőforrás (pl. 2 villa vagy 2 tömbelem) zárolása</td>
                  <td>Beágyazott <code>synchronized (first) { synchronized (second) }</code></td>
                  <td><strong>Holtpont elkerülése:</strong> mindig a kisebb indexűt zárold először (<code>Math.min(i, j)</code>)!</td>
                </tr>
                <tr>
                  <td>Egyedi feltételre várakozás és ébresztés (pl. Alvó borbély)</td>
                  <td><code>lock.wait()</code> és <code>lock.notifyAll()</code></td>
                  <td>Csak <code>synchronized (lock)</code> blokkban, és a <code>wait()</code> mindig <strong><code>while (feltétel)</code></strong> ciklusban legyen!</td>
                </tr>
                <tr>
                  <td>Sok párhuzamos olvasó, ritka kizárólagos író</td>
                  <td><code>ReentrantReadWriteLock(true)</code> (<code>readLock()</code> / <code>writeLock()</code>)</td>
                  <td>Az <code>unlock()</code> hívást <strong>mindig</strong> <code>try { ... } finally { lock.unlock(); }</code> blokkba tedd!</td>
                </tr>
              </tbody>
            </table>
          </div>
        `
      },
      {
        id: 'kotelezo-importok-segedek',
        title: '🧰 Kötelező ZH Segédmetódusok (amik minden feladatban kellenek)',
        html: `
          <p>A legtöbb gyakorlati és nagy ZH feladatban (pl. <em>Bányászok és építők</em>, <em>Tőzsde</em>, <em>Aukciós ház</em>) szimulálni kell várakozást és véletlenszám-generálást több szálon. Ezt a két apróságot érdemes kívülről tudni:</p>
          <div class="callout warn">
            <div class="callout-title">⚠️ Vigyázat a véletlenszámokkal konkurens kódban!</div>
            <p>Sima <code>new Random()</code> vagy <code>Math.random()</code> helyett több szálon mindig <code>ThreadLocalRandom.current().nextInt(min, maxExclusive)</code>-ot használj! Figyelj: a felső határ <strong>exkluzív</strong>, tehát ha <code>100..1000</code> közötti szám kell (1000-et is beleértve), akkor <code>nextInt(100, 1000 + 1)</code>!</p>
          </div>
          ${javaBlock('ZhAlapSablon.java', String.raw`
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class ZhAlapSablon {

    // 1. Szálbiztos véletlenszám [min, max] ZÁRT intervallumban
    public static int getRandomBetween(int min, int max) {
        return ThreadLocalRandom.current().nextInt(min, max + 1);
    }

    // 2. Kényelmes altató segédfüggvény (helyes megszakítás-kezeléssel)
    public static void sleepForMsec(int msec) {
        try {
            Thread.sleep(msec);
        } catch (InterruptedException e) {
            // Visszaállítjuk a megszakítási flaget, hogy a hívó szál is lássa!
            Thread.currentThread().interrupt();
        }
    }
}
          `)}
        `
      },
      {
        id: 'hibak-tablazat',
        title: '🚨 A 4 Leggyakoribb Kivétel (és azonnali javításuk)',
        html: `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kivétel neve</th>
                  <th>Mikor dobódik?</th>
                  <th>Hogyan javítsd ki?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>InterruptedException</code><br><em>(ellenőrzött / checked)</em></td>
                  <td><code>sleep()</code>, <code>join()</code>, <code>wait()</code>, <code>take()</code>, <code>put()</code> hívásakor kötelező kezelni.</td>
                  <td>Tedd <code>try { ... } catch (InterruptedException e) { ... }</code> blokkba!</td>
                </tr>
                <tr>
                  <td><code>IllegalThreadStateException</code></td>
                  <td>Ugyanarra a <code>Thread</code> objektumra másodszor is meghívtad a <code>.start()</code>-ot.</td>
                  <td>Hozz létre <strong>új</strong> <code>new Thread(runnable).start()</code> példányt!</td>
                </tr>
                <tr>
                  <td><code>ConcurrentModificationException</code></td>
                  <td>Egy <code>List</code> / <code>Map</code> bejárása (<code>for-each</code>) közben egy másik szál módosítja azt.</td>
                  <td>Használj <code>ConcurrentHashMap</code>-et, vagy zárold a listát a teljes ciklus körül: <code>synchronized (list)</code>.</td>
                </tr>
                <tr>
                  <td><code>IllegalMonitorStateException</code></td>
                  <td><code>obj.wait()</code> vagy <code>obj.notify()</code> hívása úgy, hogy nem birtoklod az <code>obj</code> zárját.</td>
                  <td>Mindig <code>synchronized (obj) { obj.wait(); }</code> blokkon belül hívd, és <strong>ugyanazon</strong> az <code>obj</code>-on!</td>
                </tr>
              </tbody>
            </table>
          </div>
        `
      }
    ]
  },

  // =========================================================================
  // 1. JAVA ISMÉTLÉS, INTERFÉSZEK ÉS LAMBDÁK
  // =========================================================================
  {
    id: 'java-oop',
    num: '01',
    group: 'Alapok & Szinkronizáció',
    badge: '1. gyakorlat • Java alapok',
    title: 'Java Ismétlés, Interfészek & Lambdák',
    lead: 'Az első gyakorlat OOP ismétlése mellett itt alapozzuk meg a funkcionális interfészeket és a lambda kifejezéseket — ezek nélkül modern konkurens Java kódot szinte írni sem lehet.',
    sections: [
      {
        id: 'oop-alapok',
        title: '🧱 Absztrakt osztály, Öröklődés, Interfész és instanceof',
        html: `
          <p>Az első feladatsorban az <code>Employee</code>, <code>Manager</code>, <code>Subordinate</code> és <code>Subcontractor</code> osztályokon keresztül ismételjük át a Java típusrendszerét:</p>
          <ul>
            <li><strong><code>interface</code></strong>: Csak metódus-előírásokat tartalmaz (pl. <code>SalariedEntity</code> -> <code>double getSalary()</code>). Egy osztály <strong>több interfészt is</strong> megvalósíthat (<code>implements</code>).</li>
            <li><strong><code>abstract class</code></strong>: Lehetnek adattagjai, konstruktora és kész metódusai is, de nem példányosítható közvetlenül, és tartalmazhat <code>abstract</code> metódusokat. Egy osztály <strong>csak egyetlen</strong> osztályból örökölhet (<code>extends</code>) — ezért jobb a <code>implements Runnable</code>, mint az <code>extends Thread</code>!</li>
            <li><strong><code>instanceof</code></strong>: Megvizsgálja, hogy egy objektum adott típusú-e (modern Java-ban egyből változóba is köthető: <code>if (entity instanceof Employee emp)</code>).</li>
          </ul>
          ${javaBlock('CompanyExample.java', String.raw`
import java.util.ArrayList;
import java.util.List;

// Közös interfész mindenkinek, akinek kifizetése van
interface SalariedEntity {
    double getSalary();
}

// Absztrakt ősosztály közös mezőkkel
abstract class Employee implements SalariedEntity {
    private final String name;
    protected double salary;

    public Employee(String name, double salary) {
        this.name = name;
        this.salary = salary;
    }

    public String getName() { return name; }

    public void raiseSalary(double percent) {
        this.salary *= (1.0 + percent / 100.0);
    }

    @Override
    public abstract double getSalary();
}

class Subordinate extends Employee {
    public Subordinate(String name, double salary) {
        super(name, salary);
    }

    @Override
    public double getSalary() {
        return salary;
    }
}

class Manager extends Employee {
    private final List<Employee> team = new ArrayList<>();

    public Manager(String name, double salary) {
        super(name, salary);
    }

    public void addEmployee(Employee e) { team.add(e); }
    public void removeEmployee(Employee e) { team.remove(e); }

    @Override
    public double getSalary() {
        double bonus = 0;
        for (Employee e : team) {
            bonus += e.getSalary() * 0.05; // Csapattagok fizetésének 5%-a
        }
        return salary + bonus;
    }
}

// Alvállalkozó: nem Employee, de SalariedEntity!
class Subcontractor implements SalariedEntity {
    private final long taxNumber;
    private final double fee;

    public Subcontractor(long taxNumber, double fee) {
        this.taxNumber = taxNumber;
        this.fee = fee;
    }

    public long getTaxNumber() { return taxNumber; }

    @Override
    public double getSalary() { return fee; }
}

public class CompanyExample {
    public static void raiseEmployeesOnly(List<SalariedEntity> entities, double percent) {
        for (SalariedEntity entity : entities) {
            // Csak az Employee példányok fizetését emeljük meg:
            if (entity instanceof Employee emp) {
                emp.raiseSalary(percent);
            }
        }
    }
}
          `)}
        `
      },
      {
        id: 'lambdak-funkcionalis',
        title: '⚡ Funkcionális interfészek és Lambdák a konkurens Java-ban',
        html: `
          <p>Olyan interfészt, aminek <strong>pontosan egy absztrakt metódusa van</strong>, <em>funkcionális interfésznek</em> hívunk, és példányosíthatjuk tömör <strong>lambda kifejezéssel</strong>: <code>(paraméterek) -> { törzs }</code>.</p>
          <p>A félév során ez a 4 funkcionális interfész jön elő a feladatokban:</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Interfész</th>
                  <th>Metódusa</th>
                  <th>Lambda alakja</th>
                  <th>Hol használjuk?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>Runnable</code></td>
                  <td><code>void run()</code></td>
                  <td><code>() -> { ... }</code></td>
                  <td><code>new Thread(...)</code>, <code>pool.submit(...)</code> ha nincs visszatérési érték</td>
                </tr>
                <tr>
                  <td><code>Callable&lt;V&gt;</code></td>
                  <td><code>V call() throws Exception</code></td>
                  <td><code>() -> { return ertek; }</code></td>
                  <td><code>ExecutorService.submit(...)</code> és <code>invokeAll(...)</code> ha eredményt ad vissza</td>
                </tr>
                <tr>
                  <td><code>Function&lt;T, R&gt;</code></td>
                  <td><code>R apply(T t)</code></td>
                  <td><code>n -> 2 * n + 1</code></td>
                  <td>Csatorna (Pipeline) transzformációs lépések (5. gyakorlat)</td>
                </tr>
                <tr>
                  <td><code>IntUnaryOperator</code></td>
                  <td><code>int applyAsInt(int operand)</code></td>
                  <td><code>x -> x + 5</code></td>
                  <td><code>AtomicInteger.updateAndGet(...)</code> / saját atomi egész osztály (3. gyakorlat)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="callout danger">
            <div class="callout-title">🚨 Fordítási hiba csapda: „variable used in lambda should be final or effectively final”</div>
            <p>Lambdán (és névtelen osztályon) belül a külső metódus lokális változóit <strong>csak akkor érheted el, ha az értékük többé nem változik</strong>! Ciklusváltozót (<code>for (int i = 0; ...)</code>) ezért mindig ments el egy külön lokális <code>final int threadId = i;</code> változóba a lambda előtt!</p>
          </div>
          ${javaBlock('LambdaTricks.java', String.raw`
import java.util.function.Function;
import java.util.function.IntUnaryOperator;

public class LambdaTricks {
    public static void main(String[] args) {
        // Function<Integer, Integer> használata (5. gyakorlat Pipeline feladat)
        Function<Integer, Integer> doublePlusOne = n -> 2 * n + 1;
        int eredmeny = doublePlusOne.apply(10); // 21

        // IntUnaryOperator használata (3. gyakorlat updateAndGet feladat)
        IntUnaryOperator tripleOp = x -> x * 3;
        System.out.println(tripleOp.applyAsInt(eredmeny)); // 63

        // Ciklusváltozó átadása szálnak (effectively final szabály!)
        for (int i = 0; i < 5; i++) {
            final int workerId = i; // KÖTELEZŐ külön változóba menteni, mert 'i' változik!
            new Thread(() -> {
                System.out.println("Dolgozó #" + workerId + " elindult");
            }).start();
        }
    }
}
          `)}
        `
      }
    ]
  },

  // =========================================================================
  // 2. SZÁLAK KÉSZÍTÉSE ÉS ÉLETCIKLUSA
  // =========================================================================
  {
    id: 'threads',
    num: '02',
    group: 'Alapok & Szinkronizáció',
    badge: '2. gyakorlat • Thread alapok',
    title: 'Szálak Készítése, join, sleep & interrupt',
    lead: 'Hogyan indítunk párhuzamos szálakat, miért keverednek össze a kiírásaik, hogyan várjuk be őket a main-ben, és hogyan állítjuk meg őket biztonságosan?',
    sections: [
      {
        id: 'ot-letrehozasi-mod',
        title: '🚀 Szál létrehozásának 5 módja & Paraméterezése',
        html: `
          <p>A gyakorlaton 5 módon is elkészítjük ugyanazt a szálat. A legszebb módszer, ha a közös logikát kiszervezzük egy <code>Runnable</code>-t visszaadó segédmetódusba, vagy lambdát adunk a <code>new Thread(...)</code> konstruktorának:</p>
          ${javaBlock('ThreadCreation5Ways.java', String.raw`
// 1. MÓD: Thread leszármazott osztály
class PrinterThread extends Thread {
    private final String text;
    public PrinterThread(String text) { this.text = text; }

    @Override
    public void run() {
        for (int i = 0; i < 1000; i++) System.out.println(text);
    }
}

// 2. MÓD: Runnable interfészt megvalósító osztály (AJÁNLOTT OOP megoldás)
class PrinterTask implements Runnable {
    private final String text;
    public PrinterTask(String text) { this.text = text; }

    @Override
    public void run() {
        for (int i = 0; i < 1000; i++) System.out.println(text);
    }
}

public class ThreadCreation5Ways {
    // Elegáns segédmetódus, hogy ne ismételjük a kódot (DRY elv)
    private static Runnable createPrintTask(String text) {
        return () -> {
            for (int i = 0; i < 1000; i++) {
                System.out.println(text);
            }
        };
    }

    public static void main(String[] args) {
        // 1. Thread leszármazott:
        Thread t1 = new PrinterThread("hello");

        // 2. Runnable osztály átadása Thread-nek:
        Thread t2 = new Thread(new PrinterTask("world"));

        // 3. Névtelen Thread leszármazott:
        Thread t3 = new Thread() {
            @Override
            public void run() { System.out.println("Névtelen Thread"); }
        };

        // 4. Névtelen Runnable példány:
        Thread t4 = new Thread(new Runnable() {
            @Override
            public void run() { System.out.println("Névtelen Runnable"); }
        });

        // 5. Lambda / Runnable-t gyártó segédmetódus (LEGMODERNEBB, ZH-n a leggyorsabb!):
        Thread t5 = new Thread(createPrintTask("lambda-hello"), "Worker-5");

        // INDÍTÁS: mindig .start(), SOHA nem .run()!
        t1.start();
        t2.start();
        t3.start();
        t4.start();
        t5.start();
    }
}
          `)}
          <div class="compare-grid">
            <div class="compare-box bad">
              <span class="compare-label">❌ HIBÁS: t.run() vagy újraindítás</span>
              <p><code>t1.run();</code> — <strong>Nem indít új szálat!</strong> A főszálon fut le sorban, mint egy sima függvény.</p>
              <p><code>t1.start(); t1.start();</code> — Másodszorra azonnal <code>IllegalThreadStateException</code>-t dob!</p>
            </div>
            <div class="compare-box good">
              <span class="compare-label">✅ HELYES: t.start() és új Thread példány</span>
              <p><code>t1.start();</code> — Az operációs rendszer új szálat indít, a kimenetek összefésülődnek.</p>
              <p>Újrafuttatáshoz: <code>new Thread(task).start();</code></p>
            </div>
          </div>
        `
      },
      {
        id: 'join-sleep-interrupt',
        title: '⏱️ Várakozás (sleep), Bevárás (join) és Megszakítás (interrupt)',
        html: `
          <ul>
            <li><strong><code>Thread.sleep(long millis)</code></strong>: Az aktuálisan futó szálat elaltatja. <strong>Fontos:</strong> ha a szál birtokol egy <code>synchronized</code> zárat, alvás közben <strong>NEM engedi el</strong>!</li>
            <li><strong><code>t.join()</code></strong>: A hívó szál (pl. <code>main</code>) megáll és megvárja, amíg a <code>t</code> szál teljesen végez. Csak a <code>join()</code> után szabad kiírni a végeredményt!</li>
            <li><strong><code>t.interrupt()</code></strong>: Udvariasan jelzi a <code>t</code> szálnak, hogy álljon le:
              <ul>
                <li>Ha a szál épp <code>sleep()</code>, <code>join()</code> vagy <code>wait()</code> hívásban vár, azonnal felébred egy <code>InterruptedException</code> kivétellel (és ilyenkor a megszakítási flag automatikusan <code>false</code>-ra törlődik!).</li>
                <li>Ha a szál épp aktívan számol (nem alszik), nem kap kivételt, hanem a <code>Thread.currentThread().isInterrupted()</code> metódussal kell ellenőriznie a ciklusfeltételben!</li>
              </ul>
            </li>
          </ul>
          ${javaBlock('JoinSleepInterruptDemo.java', String.raw`
public class JoinSleepInterruptDemo {
    public static void main(String[] args) throws InterruptedException {
        Runnable slowPrinter = () -> {
            String name = Thread.currentThread().getName();
            // Mindkét esetre felkészülünk: ciklusfeltételben is nézzük az interrupt flaget!
            for (int i = 0; i < 1000 && !Thread.currentThread().isInterrupted(); i++) {
                System.out.println(name + ": " + i);
                try {
                    Thread.sleep(5); // 5 ms szünet két kiírás között
                } catch (InterruptedException e) {
                    System.out.println(name + " alvás közben megszakítva, kilép!");
                    Thread.currentThread().interrupt(); // illik visszaállítani
                    break; // Kilépünk a ciklusból!
                }
            }
        };

        Thread t1 = new Thread(slowPrinter, "Hello-Szal");
        Thread t2 = new Thread(slowPrinter, "World-Szal");

        t1.start();
        t2.start();

        // Főszál vár 1 másodpercet, majd megszakítja őket
        Thread.sleep(1000);
        t1.interrupt();
        t2.interrupt();

        // Bevárjuk, hogy ténylegesen befejezzék a futást
        t1.join();
        t2.join();

        System.out.println("kész - mindkét szál leállt!");
    }
}
          `)}
        `
      },
      {
        id: 'reszintervallum-threadgroup',
        title: '📊 Szálak elnevezése, ThreadGroup, Fájlírás és Intervallum-felosztás',
        html: `
          <p>Gyakori ZH feladat egy nagy tartomány (pl. <code>1..1_000_000_000</code>) felosztása <code>N</code> szál között, futási idő mérése <code>System.nanoTime()</code>-mal, vagy szálak figyelése <code>ThreadGroup</code> / <code>isAlive()</code> segítségével:</p>
          <ul>
            <li><code>t.setName("Banyasz-1")</code> és <code>Thread.currentThread().getName()</code>: szál elnevezése és lekérdezése.</li>
            <li><code>t.isAlive()</code>: <code>true</code>, ha a szál már elindult (<code>start()</code>), de még nem ért véget.</li>
            <li><code>ThreadGroup group = new ThreadGroup("Dolgozok")</code>: <code>new Thread(group, runnable, "Nev")</code> -> a <code>group.activeCount()</code> megadja a csoportban még futó szálak becsült számát, a <code>group.list()</code> kilistázza őket.</li>
            <li><strong>Fájlba írás:</strong> <code>try (PrintWriter pw = new PrintWriter(filename)) { pw.println(...); }</code> — a <em>try-with-resources</em> automatikusan bezárja (és flush-öli) a fájlt!</li>
          </ul>
          ${javaBlock('ParallelRangeSum.java', String.raw`
public class ParallelRangeSum {
    private static long totalSum = 0;
    private static final Object LOCK = new Object();

    public static void main(String[] args) throws InterruptedException {
        final int THREAD_COUNT = 10;
        final long MAX = 1_000_000_000L;
        final long CHUNK = MAX / THREAD_COUNT;

        ThreadGroup workers = new ThreadGroup("SumWorkers");
        Thread[] threads = new Thread[THREAD_COUNT];

        long startTime = System.nanoTime();

        for (int i = 0; i < THREAD_COUNT; i++) {
            final long start = i * CHUNK + 1;
            final long end = (i == THREAD_COUNT - 1) ? MAX : (i + 1) * CHUNK;

            threads[i] = new Thread(workers, () -> {
                // FONTOS TELJESÍTMÉNY TRÜKK: lokális változóban összegzünk,
                // és csak a legvégén adunk hozzá egyszer a közös változóhoz!
                long localSum = 0;
                for (long n = start; n <= end; n++) {
                    localSum += n;
                }
                synchronized (LOCK) {
                    totalSum += localSum;
                }
            }, "Worker-" + i);

            threads[i].start();
        }

        // Opcionális monitorozó szál: másodpercenként kiírja, hány szál aktív még
        Thread monitor = new Thread(() -> {
            while (workers.activeCount() > 0) {
                System.out.println("Még aktív dolgozók: " + workers.activeCount());
                try {
                    Thread.sleep(200);
                } catch (InterruptedException e) {
                    break;
                }
            }
        });
        monitor.start();

        // KÜLÖN ciklusban várjuk be a dolgozó szálakat!
        for (Thread t : threads) {
            t.join();
        }
        monitor.join();

        long elapsedMs = (System.nanoTime() - startTime) / 1_000_000;
        System.out.println("Összeg: " + totalSum + " (" + elapsedMs + " ms)");
    }
}
          `)}
        `
      }
    ]
  },

  // =========================================================================
  // 3. SYNCHRONIZED, ATOMICITÁS ÉS VOLATILE
  // =========================================================================
  {
    id: 'synchronized',
    num: '03',
    group: 'Alapok & Szinkronizáció',
    badge: '3. gyakorlat • Kölcsönös kizárás',
    title: 'synchronized, Atomicitás & Finomszemcsés Zárolás',
    lead: 'Miért romlik el egy közös ArrayList vagy számláló több szál alatt, hogyan működik a monitor zár (synchronized), és hogyan zárolunk egy tömböt elemenként?',
    sections: [
      {
        id: 'versenyhelyzet-es-synchronized',
        title: '🔒 Versenyhelyzet (Race Condition) és a synchronized kulcsszó',
        html: `
          <p>Ha két szál egyszerre hívja meg egy sima <code>ArrayList</code>-en az <code>add()</code> műveletet, vagy növel egy közös <code>count++</code> változót:</p>
          <ul>
            <li><strong>Elemek vesznek el</strong> (egymásra írják ugyanazt a tömbindexet),</li>
            <li><code>ArrayIndexOutOfBoundsException</code> dobódhat (belső átméretezés közben a másik szál beleír),</li>
            <li>A <code>count++</code> valójában 3 gépi lépés (<em>kiolvasás -> növelés -> visszaírás</em>), így két szál egyszerre növelve csak 1-gyel növeli az értéket!</li>
          </ul>
          <p>A Java-ban minden egyes objektumnak van egy beépített <strong>monitor zárja (intrinsic lock)</strong>. A <code>synchronized</code> kulcsszó kétféleképpen használható:</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Forma</th>
                  <th>Melyik objektum a zár (kulcs)?</th>
                  <th>Mikor használd?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>public synchronized void foo()</code></td>
                  <td>Maga az aktuális példány: <strong><code>this</code></strong></td>
                  <td>Ha egy saját osztály (pl. <code>Bank</code>, <code>ThreadSafeMutableInteger</code>) minden metódusát védeni akarod.</td>
                </tr>
                <tr>
                  <td><code>public static synchronized void bar()</code></td>
                  <td>Az osztály-objektum: <strong><code>OsztalyNev.class</code></strong></td>
                  <td>Ha <code>static</code> mezőt védesz statikus metódusban.</td>
                </tr>
                <tr>
                  <td><code>synchronized (lockObj) { ... }</code></td>
                  <td>A megadott <strong><code>lockObj</code></strong> (pl. maga a <code>list</code> vagy <code>locks[idx]</code>)</td>
                  <td>Ha csak a kód egy kis kritikus szakaszát akarod zárolni, vagy több külön zárat kezelsz!</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="callout warn">
            <div class="callout-title">⚠️ Aranyszabály: Közös lakat kell!</div>
            <p>A szinkronizáció csak akkor működik, ha a versengő szálak <strong>ugyanarra az objektumpéldányra</strong> szinkronizálnak! Ha minden szál <code>synchronized (new Object())</code>-et ír, az semmit sem ér, mert mindegyik saját lakatot zár be!</p>
          </div>
        `
      },
      {
        id: 'mutable-integer',
        title: '🧮 ThreadSafeMutableInteger — Miért nem elég a get() + set()?',
        html: `
          <p>A 3. gyakorlat klasszikus feladata saját szálbiztos egész szám írása (az <code>AtomicInteger</code> mintájára).</p>
          <div class="callout danger">
            <div class="callout-title">🚨 Kritikus ZH koncepció: Összetett műveletek atomicitása!</div>
            <p>Hiába <code>synchronized</code> külön a <code>get()</code> és külön a <code>set()</code>, ha egy szál ezt írja: <code>num.set(num.get() + 1);</code> — a <code>get()</code> visszatérése és a <code>set()</code> belépése <strong>között</strong> a zár szabad, így egy másik szál közbeírhat! Az olvasás-módosítás-visszaírás lépésnek <strong>egyetlen közös <code>synchronized</code> blokkban</strong> kell lennie (pl. <code>incrementAndGet()</code>)!</p>
          </div>
          ${javaBlock('ThreadSafeMutableInteger.java', String.raw`
import java.util.function.IntUnaryOperator;

public class ThreadSafeMutableInteger {
    private int value;

    public ThreadSafeMutableInteger() {
        this(0);
    }

    public ThreadSafeMutableInteger(int initialValue) {
        this.value = initialValue;
    }

    public synchronized int get() {
        return value;
    }

    public synchronized void set(int newValue) {
        this.value = newValue;
    }

    // Atomi összetett műveletek (egyetlen zár alatt történik az olvasás és írás!)
    public synchronized int getAndIncrement() {
        return value++;
    }

    public synchronized int incrementAndGet() {
        return ++value;
    }

    public synchronized int getAndDecrement() {
        return value--;
    }

    public synchronized int decrementAndGet() {
        return --value;
    }

    public synchronized int getAndAdd(int delta) {
        int old = value;
        value += delta;
        return old;
    }

    public synchronized int addAndGet(int delta) {
        value += delta;
        return value;
    }

    // Tetszőleges művelet atomi végrehajtása (pl. x -> x * 2)
    public synchronized int getAndUpdate(IntUnaryOperator op) {
        int old = value;
        value = op.applyAsInt(old);
        return old;
    }

    public synchronized int updateAndGet(IntUnaryOperator op) {
        value = op.applyAsInt(value);
        return value;
    }
}
          `)}
          <p><strong>A valódi ZH-n:</strong> ha a feladat nem kéri kifejezetten, hogy saját osztályt írj, használd a beépített <code>java.util.concurrent.atomic.AtomicInteger</code> (vagy <code>AtomicLong</code>, <code>AtomicBoolean</code>) osztályt, ami pontosan ugyanezeket a metódusokat tudja hardveres szinten, szupergyorsan!</p>
        `
      },
      {
        id: 'lock-striping-array',
        title: '🎯 Finomszemcsés zárolás: ThreadSafeMutableIntArray (Object[] locks)',
        html: `
          <p>Mi van, ha egy tömb különböző elemeit különböző szálak párhuzamosan akarják módosítani anélkül, hogy egymást feltartanák? Ha a metódus lenne <code>synchronized</code>, a 0. index írása blokkolná az 1. index íróját is!</p>
          <p><strong>Megoldás:</strong> Készítünk egy <code>final Object[] locks</code> tömböt, ahol minden indexnek saját zár-objektuma van (<code>synchronized (locks[idx])</code>). <strong>Vigyázat:</strong> az <code>Object[]</code> tömb elemei létrehozáskor <code>null</code>-ok, a konstruktorban egy ciklussal mindegyikbe tenni kell egy <code>new Object()</code> példányt!</p>
          ${javaBlock('ThreadSafeMutableIntArray.java', String.raw`
import java.util.function.IntUnaryOperator;

public class ThreadSafeMutableIntArray {
    private final int[] array;
    private final Object[] locks;

    public ThreadSafeMutableIntArray(int capacity) {
        this.array = new int[capacity]; // automatikusan csupa 0
        this.locks = new Object[capacity];
        // KÖTELEZŐ inicializálni, különben NullPointerException lesz a synchronized(locks[i])-nél!
        for (int i = 0; i < capacity; i++) {
            this.locks[i] = new Object();
        }
    }

    public int get(int idx) {
        synchronized (locks[idx]) {
            return array[idx];
        }
    }

    public void set(int idx, int newValue) {
        synchronized (locks[idx]) {
            array[idx] = newValue;
        }
    }

    // Atomi módosítás adott indexen (hogy a növelés se veszítsen adatot!)
    public int updateAndGet(int idx, IntUnaryOperator op) {
        synchronized (locks[idx]) {
            array[idx] = op.applyAsInt(array[idx]);
            return array[idx];
        }
    }

    public int incrementAndGet(int idx) {
        return updateAndGet(idx, x -> x + 1);
    }
}
          `)}
        `
      },
      {
        id: 'volatile-kulcsszo',
        title: '👁️ Mire jó a volatile (és mire NEM elég)?',
        html: `
          <ul>
            <li><strong>Mire JÓ a <code>volatile</code>?</strong> Garantálja a <em>láthatóságot (visibility)</em>: ha az egyik szál átír egy mezőt (pl. <code>auctionQueue = null;</code> vagy <code>isRunning = false;</code>), a többi szál azonnal a friss értéket olvassa a memóriából, nem egy elavult CPU cache értéket.</li>
            <li><strong>Mire NEM elég a <code>volatile</code>?</strong> Összetett műveleteket (<code>volatileCount++</code>) <strong>NEM tesz atomivá</strong>! Számlálóhoz továbbra is <code>AtomicInteger</code> vagy <code>synchronized</code> kell!</li>
          </ul>
        `
      }
    ]
  },

  // =========================================================================
  // 4. EXECUTORSERVICE, CALLABLE ÉS FUTURE
  // =========================================================================
  {
    id: 'executors',
    num: '04',
    group: 'Alapok & Szinkronizáció',
    badge: '4. gyakorlat • Thread Pool',
    title: 'ExecutorService, Callable & Future',
    lead: 'Ahelyett, hogy kézzel gyártanánk és menedzselnénk tucatnyi Thread objektumot, egy újrahasznosítható szálpoolnak (ExecutorService) adjuk át a feladatokat — visszatérési értékkel együtt!',
    sections: [
      {
        id: 'executor-alapok',
        title: '⚙️ Az ExecutorService életciklusa (Létrehozás -> Beküldés -> Leállítás)',
        html: `
          <p>Egy <code>ExecutorService</code> használata mindig 3 tiszta lépésből áll:</p>
          <ol>
            <li><strong>Létrehozás:</strong> <code>ExecutorService pool = Executors.newFixedThreadPool(szalakSzama);</code></li>
            <li><strong>Feladatok beküldése:</strong>
              <ul>
                <li><code>pool.submit(() -> { ... })</code> (<code>Runnable</code> — nincs visszatérési érték)</li>
                <li><code>Future&lt;Integer&gt; f = pool.submit(() -> { return 42; })</code> (<code>Callable&lt;T&gt;</code> — van visszatérési érték!)</li>
                <li><code>List&lt;Future&lt;T&gt;&gt; results = pool.invokeAll(callableLista)</code> — beküldi az összes <code>Callable</code>-t, és <strong>meg is várja</strong>, amíg mind elkészül!</li>
              </ul>
            </li>
            <li><strong>Kötelező leállítás és bevárás:</strong> Ha elfelejted a <code>pool.shutdown()</code> hívást, a háttérszálak életben maradnak, és <strong>a Java program soha nem lép ki!</strong></li>
          </ol>
          <div class="callout danger">
            <div class="callout-title">🚨 shutdown() önmagában NEM várja meg a feladatokat!</div>
            <p>A <code>pool.shutdown()</code> csak annyit mond: <em>„új feladatot már nem fogadok, de a bent lévőket még lefuttatom”</em> — és azonnal továbbmegy! Ha utána akarod kiírni az eredményt (és nem <code>Future.get()</code>-tel vártad be őket), kötelező meghívni a <code>pool.awaitTermination(1, TimeUnit.MINUTES);</code> metódust is!</p>
          </div>
        `
      },
      {
        id: 'bank-runnable-vs-callable',
        title: '🏦 Minta kód: Banki kölcsönök Runnable vs. Callable & Future segítségével',
        html: `
          <p>A 4. gyakorlat mindkét változatát nézd meg egymás alatt — a második (<code>Callable</code> + <code>Future</code>) az egyik legkedveltebb ZH minta:</p>
          ${javaBlock('BankLoansRunnable.java', String.raw`
import java.util.Arrays;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class BankLoansRunnable {
    public static void main(String[] args) throws InterruptedException {
        final int CLIENT_COUNT = 10;
        final int ROUNDS = 10_000;

        AtomicInteger bankTotal = new AtomicInteger(0);
        int[] clientTotals = new int[CLIENT_COUNT];

        ExecutorService pool = Executors.newFixedThreadPool(CLIENT_COUNT);

        for (int i = 0; i < CLIENT_COUNT; i++) {
            final int clientId = i;
            pool.submit(() -> {
                int myLoans = 0;
                for (int r = 0; r < ROUNDS; r++) {
                    // 100 és 1000 közötti véletlen kölcsön
                    int loan = ThreadLocalRandom.current().nextInt(100, 1001);
                    bankTotal.addAndGet(loan);
                    myLoans += loan;
                }
                // Minden ügyfél csak a saját indexére ír -> nem kell külön zár a tömbre
                clientTotals[clientId] = myLoans;
            });
        }

        // 1. Lezárjuk az új feladatok fogadását
        pool.shutdown();
        // 2. Bevárjuk, amíg minden beküldött feladat lefut
        pool.awaitTermination(1, TimeUnit.MINUTES);

        int sumOfClients = Arrays.stream(clientTotals).sum();
        System.out.println("Bank számláló:  " + bankTotal.get());
        System.out.println("Ügyfelek összege: " + sumOfClients);
        System.out.println("Egyezik? " + (bankTotal.get() == sumOfClients));
    }
}
          `)}
          <p>Most ugyanez sokkal elegánsabban, tömb nélkül, <strong><code>Callable&lt;Integer&gt;</code></strong> és <strong><code>Future&lt;Integer&gt;</code></strong> használatával:</p>
          ${javaBlock('BankLoansCallableFuture.java', String.raw`
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class BankLoansCallableFuture {
    public static void main(String[] args) throws InterruptedException, ExecutionException {
        final int CLIENT_COUNT = 10;
        final int ROUNDS = 10_000;

        AtomicInteger bankTotal = new AtomicInteger(0);
        ExecutorService pool = Executors.newFixedThreadPool(CLIENT_COUNT);
        List<Future<Integer>> futures = new ArrayList<>();

        for (int i = 0; i < CLIENT_COUNT; i++) {
            // Mivel a lambda értéket ad vissza (return myLoans), a Java tudja, hogy ez Callable<Integer>!
            Future<Integer> future = pool.submit(() -> {
                int myLoans = 0;
                for (int r = 0; r < ROUNDS; r++) {
                    int loan = ThreadLocalRandom.current().nextInt(100, 1001);
                    bankTotal.addAndGet(loan);
                    myLoans += loan;
                }
                return myLoans;
            });
            futures.add(future);
        }

        // A future.get() megvárja az adott feladat végét és visszaadja a kiszámolt összeget
        int sumOfClients = 0;
        for (Future<Integer> f : futures) {
            sumOfClients += f.get();
        }

        System.out.println("Egyezik? " + (bankTotal.get() == sumOfClients));

        // Sose felejtsd el leállítani a poolt a végén!
        pool.shutdown();
    }
}
          `)}
        `
      }
    ]
  }
);
