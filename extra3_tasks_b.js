/* =========================================================
   Easy Python — «Отработка 3.0»: сложные и сверхсложные задачи
   для модулей 8–12 (модули 3–7 — в extra3_tasks.js).
   ========================================================= */
(function () {
  const T = {};

  /* ---------------- Модуль 8. Системы счисления и мини-проекты ---------------- */
  T.m8 = [
    {
      id: "x3_1", title: "Из любой системы в любую", level: "Сложная",
      statement: `<p>В первой строке q, далее q строк <code>x p r</code>: неотрицательное число x записано в системе с основанием p; переведите его в систему с основанием r (2 ≤ p, r ≤ 36). Цифры больше 9 — заглавные латинские буквы <code>A</code>…<code>Z</code>.</p>
<p>Сделайте перевод вручную, без <code>int(x, p)</code>, <code>bin</code>, <code>oct</code>, <code>hex</code>: сначала в десятичную систему схемой Горнера, затем делением с остатком.</p>`,
      hint: `Значение цифры: <code>DIG.index(c)</code>, где <code>DIG = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"</code>. Горнер: <code>v = v * p + цифра</code>. Обратно: пока v &gt; 0, берите <code>DIG[v % r]</code> и делите v на r; для нуля ответ «0».`,
      starter: py`
DIG = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
q = int(input())
`,
      solution: py`
DIG = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
q = int(input())
for _ in range(q):
    x, p, r = input().split()
    p, r = int(p), int(r)
    v = 0
    for c in x.upper():
        v = v * p + DIG.index(c)
    s = ""
    while v > 0:
        s = DIG[v % r] + s
        v //= r
    print(s or "0")`,
      tests: [{ input: "3\n255 10 16\nFF 16 2\n101 2 10" }, { input: "2\nZZ 36 10\n0 7 3" }, { input: "3\n1295 10 36\n777 8 16\nHELLO 36 2", hidden: true }, { input: "1\n123456789012345678901234567890 10 36", hidden: true }],
    },
    {
      id: "x3_2", title: "Сложение столбиком", level: "Сложная",
      statement: `<p>В первой строке основание b (2 ≤ b ≤ 16), во второй и третьей — два неотрицательных числа в этой системе (до 60 цифр, цифры <code>0-9A-F</code>). Сложите их <b>столбиком</b> — разряд за разрядом справа налево.</p>
<p>Выведите сумму в системе b и строку <code>Переносов: K</code> — сколько раз при сложении возникал перенос в следующий разряд.</p>`,
      hint: `Дополните короткое число нулями слева до одинаковой длины. Идите с конца: <code>s = a + b + carry</code>, цифра результата <code>s % base</code>, новый перенос <code>s // base</code>; перенос, оставшийся в конце, — ещё одна цифра слева.`,
      starter: py`
base = int(input())
a = input().strip()
b = input().strip()
`,
      solution: py`
DIG = "0123456789ABCDEF"
base = int(input())
a = input().strip().upper()
b = input().strip().upper()
n = max(len(a), len(b))
a, b = a.zfill(n), b.zfill(n)
carry = 0
carries = 0
res = ""
for i in range(n - 1, -1, -1):
    s = DIG.index(a[i]) + DIG.index(b[i]) + carry
    res = DIG[s % base] + res
    carry = s // base
    carries += carry
if carry:
    res = DIG[carry] + res
res = res.lstrip("0") or "0"
print(res)
print("Переносов:", carries)`,
      tests: [{ input: "2\n1011\n111" }, { input: "16\nFF\n1" }, { input: "10\n999999999999999999999999999999\n1", hidden: true }, { input: "7\n0\n0", hidden: true }, { input: "3\n2121\n12", hidden: true }],
    },
    {
      id: "x3_3", title: "Уравновешенная троичная система", level: "Сложная",
      statement: `<p>В уравновешенной троичной системе цифры означают −1, 0 и 1 и записываются символами <code>-</code>, <code>0</code>, <code>+</code>. Число равно сумме цифра·3ᵏ. Например, <code>+-0</code> = 9 − 3 + 0 = 6, а <code>-+</code> = −3 + 1 = −2.</p>
<p>В первой строке q, далее q целых чисел (по одному в строке, могут быть отрицательными). Для каждого выведите его запись в этой системе без ведущих нулей (у нуля — <code>0</code>).</p>`,
      hint: `Берите остаток <code>r = n % 3</code>. Если r = 2, это цифра −1, и к частному прибавляется 1: <code>n = (n + 1) // 3</code>. Иначе цифра r и <code>n = n // 3</code>. Для отрицательных чисел это тоже работает, а ещё можно перевести |n| и поменять все + и − местами.`,
      starter: py`
q = int(input())
`,
      solution: py`
q = int(input())
for _ in range(q):
    n = int(input())
    if n == 0:
        print("0")
        continue
    s = ""
    while n != 0:
        r = n % 3
        if r == 2:
            s = "-" + s
            n = (n + 1) // 3
        else:
            s = ("+" if r == 1 else "0") + s
            n //= 3
    print(s)`,
      tests: [{ input: "4\n6\n-2\n0\n1" }, { input: "3\n13\n-13\n100" }, { input: "4\n2\n3\n-1000\n1000000", hidden: true }],
    },
    {
      id: "x3_4", title: "Периодическая дробь", level: "Сверхсложная",
      statement: `<p>Даны целые a и b (b &gt; 0) в одной строке. Запишите дробь a/b десятичной дробью, заключив период в скобки:</p>
<p><code>1 6 → 0.1(6)</code>, <code>1 3 → 0.(3)</code>, <code>1 4 → 0.25</code>, <code>4 2 → 2</code>, <code>-1 6 → -0.1(6)</code>, <code>22 7 → 3.(142857)</code>.</p>`,
      hint: `Делите «уголком»: остаток умножаете на 10, следующая цифра <code>r * 10 // b</code>, новый остаток <code>r * 10 % b</code>. Запоминайте в словаре, на какой позиции впервые встретился каждый остаток: когда остаток повторится — с той позиции начинается период. Остаток 0 — дробь конечная.`,
      starter: py`
a, b = map(int, input().split())
`,
      solution: py`
a, b = map(int, input().split())
sign = "-" if a < 0 else ""
a = abs(a)
whole, r = divmod(a, b)
if r == 0:
    print(sign + str(whole) if whole else "0")
else:
    digits = ""
    pos = {}
    while r and r not in pos:
        pos[r] = len(digits)
        r *= 10
        digits += str(r // b)
        r %= b
    if r:
        p = pos[r]
        digits = digits[:p] + "(" + digits[p:] + ")"
    print(sign + str(whole) + "." + digits)`,
      tests: [{ input: "1 6" }, { input: "22 7" }, { input: "1 4", hidden: true }, { input: "4 2", hidden: true }, { input: "-1 6", hidden: true }, { input: "0 5", hidden: true }, { input: "1 97", hidden: true }, { input: "-7 12", hidden: true }],
    },
    {
      id: "x3_5", title: "Мини-банк", level: "Сверхсложная",
      statement: `<p>Смоделируйте банк. В первой строке n, далее n команд:</p>
<ul><li><code>open ИМЯ</code> — открыть счёт с нулевым балансом (если уже есть — ошибка <code>Счёт уже есть</code>);</li>
<li><code>dep ИМЯ X</code> — положить X;</li>
<li><code>wd ИМЯ X</code> — снять X (если денег меньше — ошибка <code>Недостаточно средств</code>);</li>
<li><code>tr А Б X</code> — перевести X со счёта А на счёт Б (сначала проверяются оба счёта, затем средства);</li>
<li><code>show ИМЯ</code> — вывести <code>ИМЯ: баланс</code>.</li></ul>
<p>Если счёта нет — ошибка <code>Нет счёта ИМЯ</code> (для первого отсутствующего). Ошибки выводите сразу, успешные операции (кроме show) ничего не выводят. В конце: <code>Итого в банке: S</code> и <code>Ошибок: K</code>.</p>`,
      hint: `Балансы — словарь. Удобно написать функцию <code>check(*names)</code>, которая возвращает текст ошибки для первого отсутствующего счёта или None.`,
      starter: py`
n = int(input())
bank = {}
`,
      solution: py`
n = int(input())
bank = {}
errors = 0


def missing(*names):
    for nm in names:
        if nm not in bank:
            return "Нет счёта " + nm
    return None


for _ in range(n):
    cmd = input().split()
    err = None
    if cmd[0] == "open":
        if cmd[1] in bank:
            err = "Счёт уже есть"
        else:
            bank[cmd[1]] = 0
    elif cmd[0] == "dep":
        err = missing(cmd[1])
        if not err:
            bank[cmd[1]] += int(cmd[2])
    elif cmd[0] == "wd":
        err = missing(cmd[1])
        if not err:
            if bank[cmd[1]] < int(cmd[2]):
                err = "Недостаточно средств"
            else:
                bank[cmd[1]] -= int(cmd[2])
    elif cmd[0] == "tr":
        err = missing(cmd[1], cmd[2])
        if not err:
            x = int(cmd[3])
            if bank[cmd[1]] < x:
                err = "Недостаточно средств"
            else:
                bank[cmd[1]] -= x
                bank[cmd[2]] += x
    elif cmd[0] == "show":
        err = missing(cmd[1])
        if not err:
            print(f"{cmd[1]}: {bank[cmd[1]]}")
    if err:
        print(err)
        errors += 1
print("Итого в банке:", sum(bank.values()))
print("Ошибок:", errors)`,
      tests: [{ input: "8\nopen Аня\nopen Борис\ndep Аня 500\ntr Аня Борис 200\nwd Борис 300\nshow Аня\nshow Борис\nopen Аня" }, { input: "4\ndep Вера 10\nopen Вера\ntr Вера Глеб 5\nshow Вера" }, { input: "6\nopen a\nopen b\ntr x y 1\ndep a 100\ntr a b 100\nwd a 1", hidden: true }],
    },
    {
      id: "x3_6", title: "Факториальная система и перестановки", level: "Сверхсложная",
      statement: `<p>В факториальной системе число записывается цифрами aₘ₋₁ … a₁ a₀, где n = Σ aᵢ · i! и 0 ≤ aᵢ ≤ i. Например, 463 = 3·5! + 4·4! + 1·3! + 0·2! + 1·1! + 0·0!, то есть <code>3:4:1:0:1:0</code>.</p>
<p>Даны n и m в одной строке (1 ≤ m ≤ 10, 0 ≤ n &lt; m!). Выведите:</p>
<ul><li>запись n в факториальной системе ровно из m цифр через двоеточие (со старшей);</li>
<li>перестановку чисел 1…m с номером n в лексикографическом порядке (нумерация с 0) через пробел.</li></ul>`,
      hint: `Цифры: делите n по очереди на 1, 2, 3, …, m, остатки — это a₀, a₁, …. Перестановка: цифры со старшей говорят, какой по счёту из ещё не использованных чисел взять следующим (<code>pop</code> из списка оставшихся).`,
      starter: py`
n, m = map(int, input().split())
`,
      solution: py`
n, m = map(int, input().split())
digits = []
x = n
for base in range(1, m + 1):
    digits.append(x % base)
    x //= base
digits.reverse()
print(":".join(map(str, digits)))
rest = list(range(1, m + 1))
perm = [rest.pop(d) for d in digits]
print(*perm)`,
      tests: [{ input: "463 6" }, { input: "0 4" }, { input: "23 4", hidden: true }, { input: "1 1", hidden: true }, { input: "3628799 10", hidden: true }, { input: "1000000 10", hidden: true }],
    },
  ];

  /* ---------------- Модуль 9. Контекстные задания ---------------- */
  T.m9 = [
    {
      id: "x3_1", title: "Расписание кружков", level: "Сложная",
      statement: `<p>В школе n кружков, каждый в строке <code>Название ЧЧ:ММ-ЧЧ:ММ</code> (название — одно слово). Ученик хочет посетить как можно больше кружков, которые не пересекаются по времени (один может начаться ровно в момент окончания другого).</p>
<p>Используйте жадное правило: всегда выбирайте из подходящих кружок, который <b>заканчивается раньше всех</b>, при равенстве — первый по алфавиту. Выведите <code>Кружков: K</code> и выбранные названия в порядке посещения через пробел.</p>`,
      hint: `Переведите время в минуты: <code>h * 60 + m</code>. Отсортируйте по (конец, название) и идите по списку, беря кружок, если его начало не раньше конца последнего выбранного.`,
      starter: py`
n = int(input())
`,
      solution: py`
def mins(t):
    h, m = map(int, t.split(":"))
    return h * 60 + m


n = int(input())
ev = []
for _ in range(n):
    name, span = input().split()
    a, b = span.split("-")
    ev.append((mins(b), name, mins(a)))
ev.sort()
chosen = []
last = -1
for end, name, start in ev:
    if start >= last:
        chosen.append(name)
        last = end
print("Кружков:", len(chosen))
print(*chosen)`,
      tests: [{ input: "5\nШахматы 14:00-15:00\nРобототехника 14:30-16:00\nХор 15:00-16:00\nФутбол 16:00-17:30\nИЗО 15:30-16:30" }, { input: "3\nА 10:00-12:00\nБ 10:00-11:00\nВ 11:00-12:00" }, { input: "4\nx 09:00-18:00\ny 09:00-10:00\nz 10:00-11:00\nw 09:30-10:30", hidden: true }],
    },
    {
      id: "x3_2", title: "Чек в кафе", level: "Сложная",
      statement: `<p>В первой строке k — число позиций меню, далее k строк <code>название цена</code>. Затем m и m строк заказа <code>название количество</code>.</p>
<p>Акция: <b>каждая третья</b> единица одной позиции бесплатно (за 7 пирожков платят как за 5). Если сумма после акции больше 5000, дополнительно скидка 10% (скидка округляется вниз до целого).</p>
<p>Для каждой позиции заказа выведите <code>название: количество x цена = стоимость</code> (стоимость — после акции) или <code>название: нет в меню</code>. Затем <code>Сумма: S</code>, <code>Скидка: D</code>, <code>К оплате: T</code>.</p>`,
      hint: `Платных единиц: <code>q - q // 3</code>. Меню — словарь. Скидка: <code>S // 10</code>, если S &gt; 5000, иначе 0.`,
      starter: py`
k = int(input())
menu = {}
`,
      solution: py`
k = int(input())
menu = {}
for _ in range(k):
    name, price = input().split()
    menu[name] = int(price)
m = int(input())
total = 0
for _ in range(m):
    name, q = input().split()
    q = int(q)
    if name not in menu:
        print(f"{name}: нет в меню")
        continue
    cost = (q - q // 3) * menu[name]
    total += cost
    print(f"{name}: {q} x {menu[name]} = {cost}")
disc = total // 10 if total > 5000 else 0
print("Сумма:", total)
print("Скидка:", disc)
print("К оплате:", total - disc)`,
      tests: [{ input: "3\nпирожок 150\nчай 200\nпицца 2500\n3\nпирожок 7\nчай 2\nкофе 1" }, { input: "2\nпицца 2500\nсок 300\n2\nпицца 3\nсок 1" }, { input: "1\nвода 100\n1\nвода 2", hidden: true }, { input: "2\nбургер 1700\nкартошка 600\n2\nбургер 4\nкартошка 3", hidden: true }],
    },
    {
      id: "x3_3", title: "Турнирная таблица", level: "Сложная",
      statement: `<p>В первой строке n, далее n матчей <code>Команда1 Команда2 Г1:Г2</code>. За победу 3 очка, ничья — 1, поражение — 0.</p>
<p>Выведите таблицу, отсортированную по очкам (убывание), затем по разнице мячей (убывание), затем по забитым (убывание), затем по названию. Строка: <code>место. команда очки разница забито</code>, разница со знаком (<code>+3</code>, <code>-2</code>, <code>+0</code>).</p>`,
      hint: `Словарь команда → [очки, забито, пропущено]. Ключ сортировки: <code>(-очки, -(забито - пропущено), -забито, название)</code>. Знак числа: <code>f"{d:+d}"</code>.`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
t = {}
for _ in range(n):
    a, b, score = input().split()
    x, y = map(int, score.split(":"))
    for team in (a, b):
        t.setdefault(team, [0, 0, 0])
    t[a][1] += x; t[a][2] += y
    t[b][1] += y; t[b][2] += x
    if x > y:
        t[a][0] += 3
    elif x < y:
        t[b][0] += 3
    else:
        t[a][0] += 1
        t[b][0] += 1
order = sorted(t, key=lambda k: (-t[k][0], -(t[k][1] - t[k][2]), -t[k][1], k))
for i, k in enumerate(order, 1):
    p, f, a = t[k]
    print(f"{i}. {k} {p} {f - a:+d} {f}")`,
      tests: [{ input: "4\nБарс Орлы 2:1\nОрлы Волки 0:0\nВолки Барс 3:1\nОрлы Барс 1:1" }, { input: "2\nA B 1:1\nB A 2:2" }, { input: "6\nX Y 1:0\nY Z 1:0\nZ X 1:0\nX Y 0:2\nY Z 0:2\nZ X 0:2", hidden: true }],
    },
    {
      id: "x3_4", title: "Пересадки в автобусах", level: "Сверхсложная",
      statement: `<p>В городе r маршрутов, каждый в строке <code>номер: остановка1 остановка2 ...</code> (автобус ездит в обе стороны). Затем q и q запросов <code>A B</code>.</p>
<p>Для каждого запроса выведите наименьшее число автобусов, на которых придётся проехать из A в B (1 — без пересадок; 0 — если A и B совпадают), или <code>-1</code>, если доехать нельзя или такой остановки нет.</p>`,
      hint: `Поиск в ширину по <b>маршрутам</b>: на первом шаге — все маршруты через A, на следующем — все маршруты, у которых есть общая остановка с уже взятыми. Словарь «остановка → множество маршрутов» сильно упрощает дело.`,
      starter: py`
r = int(input())
`,
      solution: py`
from collections import deque

r = int(input())
routes = {}
by_stop = {}
for _ in range(r):
    num, stops = input().split(":")
    num = num.strip()
    routes[num] = stops.split()
    for s in routes[num]:
        by_stop.setdefault(s, set()).add(num)
q = int(input())
for _ in range(q):
    a, b = input().split()
    if a == b:
        print(0)
        continue
    if a not in by_stop or b not in by_stop:
        print(-1)
        continue
    dist = {rt: 1 for rt in by_stop[a]}
    dq = deque(by_stop[a])
    ans = -1
    while dq:
        rt = dq.popleft()
        if b in routes[rt]:
            ans = dist[rt]
            break
        for s in routes[rt]:
            for nx in by_stop[s]:
                if nx not in dist:
                    dist[nx] = dist[rt] + 1
                    dq.append(nx)
    print(ans)`,
      tests: [{ input: "3\n1: Вокзал Рынок Школа\n2: Школа Парк Больница\n3: Больница Аэропорт\n4\nВокзал Школа\nВокзал Аэропорт\nПарк Парк\nВокзал Луна" }, { input: "2\n5: a b\n7: c d\n1\na d" }, { input: "4\n10: A B C\n20: C D\n30: D E F\n40: A F\n3\nB E\nC F\nE B", hidden: true }],
    },
    {
      id: "x3_5", title: "Очередь в банке", level: "Сверхсложная",
      statement: `<p>В банке k окон. В первой строке <code>k n</code>, далее n клиентов <code>время_прихода длительность</code> в минутах (по возрастанию времени прихода). Клиент идёт к окну, которое освободится раньше всех (при равенстве — с меньшим номером, окна нумеруются с 1), и начинает обслуживаться в момент max(приход, освобождение окна).</p>
<p>Для каждого клиента выведите <code>Клиент i: окно w, ждал t</code>. Затем <code>Среднее ожидание: X.XX</code> и <code>Последний ушёл в: T</code>.</p>`,
      hint: `Храните список free[w] — когда окно освободится. Для клиента выберите <code>min(range(k), key=lambda w: (free[w], w))</code>. Ожидание = начало − приход.`,
      starter: py`
k, n = map(int, input().split())
`,
      solution: py`
k, n = map(int, input().split())
free = [0] * k
waits = []
last = 0
for i in range(1, n + 1):
    t, d = map(int, input().split())
    w = min(range(k), key=lambda x: (free[x], x))
    start = max(t, free[w])
    free[w] = start + d
    waits.append(start - t)
    last = max(last, free[w])
    print(f"Клиент {i}: окно {w + 1}, ждал {start - t}")
print(f"Среднее ожидание: {sum(waits) / n:.2f}")
print("Последний ушёл в:", last)`,
      tests: [{ input: "2 5\n0 10\n1 5\n2 3\n3 4\n20 1" }, { input: "1 3\n0 5\n0 5\n0 5" }, { input: "3 6\n5 10\n5 10\n5 10\n5 1\n6 1\n30 2", hidden: true }],
    },
    {
      id: "x3_6", title: "Рюкзак для похода", level: "Сверхсложная",
      statement: `<p>В первой строке <code>W n</code> — вместимость рюкзака (до 1000) и число предметов (до 30). Далее n строк <code>название вес ценность</code>. Каждый предмет можно взять не больше одного раза.</p>
<p>Выведите <code>Ценность: V</code> — наибольшую суммарную ценность при весе не больше W, и <code>Вес: w</code> — наименьший вес, при котором эта ценность достигается.</p>
<p>Перебор всех 2³⁰ наборов не успеет — нужна динамика.</p>`,
      hint: `best[c] — наибольшая ценность при весе ровно c (или −1, если такой вес не собрать). Для каждого предмета идите по c <b>сверху вниз</b>: best[c] = max(best[c], best[c − вес] + ценность). Ответ — максимум best, а вес — наименьшее c с этим максимумом.`,
      starter: py`
W, n = map(int, input().split())
`,
      solution: py`
W, n = map(int, input().split())
best = [-1] * (W + 1)
best[0] = 0
for _ in range(n):
    name, w, v = input().split()
    w, v = int(w), int(v)
    for c in range(W, w - 1, -1):
        if best[c - w] >= 0 and best[c - w] + v > best[c]:
            best[c] = best[c - w] + v
V = max(best)
print("Ценность:", V)
print("Вес:", best.index(V))`,
      tests: [{ input: "10 4\nпалатка 5 10\nкотелок 4 40\nфонарь 6 30\nкнига 3 50" }, { input: "5 2\nгиря 10 100\nперо 1 1" }, { input: "15 5\nа 12 4\nб 2 2\nв 1 1\nг 4 10\nд 1 2", hidden: true }, { input: "1000 30\n" + Array.from({ length: 30 }, (_, i) => `p${i} ${37 + ((i * 53) % 61)} ${10 + ((i * 29) % 47)}`).join("\n"), hidden: true }],
    },
  ];

  /* ---------------- Модуль 10. Тренировочные задачи ---------------- */
  T.m10 = [
    {
      id: "x3_1", title: "Анализ последовательности", level: "Сложная",
      statement: `<p>Вводятся целые числа по одному в строке, ввод заканчивается нулём (ноль в последовательность не входит, она содержит хотя бы одно число). Выведите:</p>
<ul><li><code>Локальных максимумов: a</code> — чисел, которые строго больше обоих соседей (первое и последнее не считаются);</li>
<li><code>Самая длинная серия: b</code> — наибольшее число одинаковых чисел подряд;</li>
<li><code>Второй максимум: c</code> — второе по величине <b>различное</b> значение или <code>нет</code>.</li></ul>`,
      hint: `Сначала прочитайте всё в список циклом while. Второй максимум — максимум среди чисел, меньших максимума (если такие есть).`,
      starter: py`
a = []
x = int(input())
`,
      solution: py`
a = []
x = int(input())
while x != 0:
    a.append(x)
    x = int(input())
peaks = sum(1 for i in range(1, len(a) - 1) if a[i] > a[i - 1] and a[i] > a[i + 1])
run = best = 1
for i in range(1, len(a)):
    run = run + 1 if a[i] == a[i - 1] else 1
    best = max(best, run)
rest = [v for v in a if v < max(a)]
print("Локальных максимумов:", peaks)
print("Самая длинная серия:", best)
print("Второй максимум:", max(rest) if rest else "нет")`,
      tests: [{ input: "1\n3\n2\n2\n2\n5\n4\n0" }, { input: "7\n7\n7\n0" }, { input: "-5\n-1\n-3\n-1\n-8\n0", hidden: true }, { input: "42\n0", hidden: true }],
    },
    {
      id: "x3_2", title: "Сумма факториалов цифр", level: "Сложная",
      statement: `<p>Даны a и b (1 ≤ a ≤ b ≤ 50000) в одной строке. Найдите все числа на отрезке [a; b], равные сумме факториалов своих цифр (например, 145 = 1! + 4! + 5!).</p>
<p>Выведите их через пробел (или <code>нет</code>), затем <code>Всего: K</code>. Факториалы цифр посчитайте один раз заранее, а не для каждого числа.</p>`,
      hint: `Список <code>f = [1, 1, 2, 6, 24, ...]</code> для цифр 0–9 можно построить циклом. Тогда сумма для числа — <code>sum(f[int(c)] for c in str(n))</code>.`,
      starter: py`
a, b = map(int, input().split())
`,
      solution: py`
a, b = map(int, input().split())
f = [1]
for d in range(1, 10):
    f.append(f[-1] * d)
res = [n for n in range(a, b + 1) if sum(f[int(c)] for c in str(n)) == n]
print(*res) if res else print("нет")
print("Всего:", len(res))`,
      tests: [{ input: "1 200" }, { input: "3 100" }, { input: "1 50000", hidden: true }],
    },
    {
      id: "x3_3", title: "Изограммы", level: "Сложная",
      statement: `<p>Изограмма — слово, в котором ни одна буква не повторяется. Дана строка текста. Слова — последовательности букв, регистр не важен.</p>
<p>Выведите все <b>различные</b> изограммы длиной не меньше 2 (в нижнем регистре) по одной в строке: сначала самые длинные, при равной длине — по алфавиту. Затем <code>Всего: K</code>.</p>`,
      hint: `Слово — изограмма, если <code>len(set(w)) == len(w)</code>. Уникальность — через множество, сортировка — <code>key=lambda w: (-len(w), w)</code>.`,
      starter: py`
text = input()
`,
      solution: py`
text = input()
ws = "".join(c if c.isalpha() else " " for c in text.lower()).split()
iso = sorted({w for w in ws if len(w) >= 2 and len(set(w)) == len(w)}, key=lambda w: (-len(w), w))
for w in iso:
    print(w)
print("Всего:", len(iso))`,
      tests: [{ input: "Программист пишет код, а кот спит на диване. Код работает!" }, { input: "аа бб вв" }, { input: "Python is a dynamic, interpreted language; Python rocks.", hidden: true }],
    },
    {
      id: "x3_4", title: "Ровно k делителей", level: "Сверхсложная",
      statement: `<p>Даны a, b, k в одной строке (1 ≤ a ≤ b ≤ 50000, 1 ≤ k ≤ 100). Найдите числа на отрезке [a; b], у которых ровно k натуральных делителей.</p>
<p>Выведите <code>Количество: c</code>, а если c &gt; 0 — ещё <code>Наименьшее: x</code> и <code>Наибольшее: y</code>.</p>
<p>Перебор делителей до корня для каждого числа — около 10 миллионов операций. Лучше посчитать делители <b>для всех чисел сразу</b>.</p>`,
      hint: `Решето: заведите список cnt длины b + 1 и для каждого d от 1 до b прибавьте 1 всем кратным d: <code>for x in range(d, b + 1, d): cnt[x] += 1</code>. Всего около b·ln b шагов.`,
      starter: py`
a, b, k = map(int, input().split())
`,
      solution: py`
a, b, k = map(int, input().split())
cnt = [0] * (b + 1)
for d in range(1, b + 1):
    for x in range(d, b + 1, d):
        cnt[x] += 1
res = [x for x in range(a, b + 1) if cnt[x] == k]
print("Количество:", len(res))
if res:
    print("Наименьшее:", res[0])
    print("Наибольшее:", res[-1])`,
      tests: [{ input: "1 100 2" }, { input: "1 1000 12" }, { input: "1 50000 3", hidden: true }, { input: "40000 50000 48", hidden: true }, { input: "10 20 7", hidden: true }],
    },
    {
      id: "x3_5", title: "Следующее большее число", level: "Сверхсложная",
      statement: `<p>В первой строке q, далее q натуральных чисел (до 18 цифр). Для каждого найдите наименьшее число, которое <b>больше</b> данного и записывается теми же цифрами (переставленными). Если такого нет — выведите <code>-1</code>.</p>
<p>Перебор всех перестановок 18 цифр не успеет: нужен алгоритм «следующей перестановки».</p>`,
      hint: `Справа налево найдите первую позицию i, где d[i] &lt; d[i + 1]. Если её нет — ответ −1. Иначе справа от i найдите самую правую цифру больше d[i], поменяйте их местами и разверните хвост после i.`,
      starter: py`
q = int(input())
`,
      solution: py`
q = int(input())
for _ in range(q):
    d = list(input().strip())
    i = len(d) - 2
    while i >= 0 and d[i] >= d[i + 1]:
        i -= 1
    if i < 0:
        print(-1)
        continue
    j = len(d) - 1
    while d[j] <= d[i]:
        j -= 1
    d[i], d[j] = d[j], d[i]
    d[i + 1:] = reversed(d[i + 1:])
    print("".join(d))`,
      tests: [{ input: "4\n1234\n4321\n534976\n115" }, { input: "2\n7\n1999999999999999" }, { input: "3\n987654321123456789\n120\n111", hidden: true }],
    },
    {
      id: "x3_6", title: "Подматрица с наибольшей суммой", level: "Сверхсложная",
      statement: `<p>Дана матрица n × m (n, m ≤ 30) с целыми числами, в том числе отрицательными. Найдите наибольшую сумму элементов непустой прямоугольной подматрицы (из подряд идущих строк и столбцов) и выведите её.</p>
<p>Перебор всех прямоугольников с подсчётом суммы — около n³m³ операций, это слишком долго. Нужен алгоритм за O(n²·m).</p>`,
      hint: `Зафиксируйте верхнюю строку top и спускайте нижнюю bottom, накапливая суммы столбцов в списке col. Для каждой пары (top, bottom) задача свелась к одномерной: наибольшая сумма отрезка в col — алгоритм Кадане: <code>cur = max(x, cur + x)</code>.`,
      starter: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
`,
      solution: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
best = a[0][0]
for top in range(n):
    col = [0] * m
    for bottom in range(top, n):
        for j in range(m):
            col[j] += a[bottom][j]
        cur = col[0]
        best = max(best, cur)
        for j in range(1, m):
            cur = max(col[j], cur + col[j])
            best = max(best, cur)
print(best)`,
      tests: [{ input: "4 5\n1 2 -1 -4 -20\n-8 -3 4 2 1\n3 8 10 1 3\n-4 -1 1 7 -6" }, { input: "2 2\n-5 -2\n-3 -9" }, { input: "1 1\n7", hidden: true }, { input: "3 3\n2 -1 2\n-1 -1 -1\n2 -1 2", hidden: true }, { input: "30 30\n" + Array.from({ length: 30 }, (_, i) => Array.from({ length: 30 }, (_, j) => ((i * 31 + j * 17) % 23) - 11).join(" ")).join("\n"), hidden: true }],
    },
  ];

  /* ---------------- Модуль 11. Теория информатики ---------------- */
  T.m11 = [
    {
      id: "x3_1", title: "Код Хаффмана: сколько бит", level: "Сложная",
      statement: `<p>Дана строка текста (хотя бы один символ, пробелы тоже символы). Посчитайте:</p>
<ul><li><code>Хаффман: X</code> — длину сообщения в битах при оптимальном коде Хаффмана (если в тексте всего один различный символ — по 1 биту на символ);</li>
<li><code>Равномерный: Y</code> — длину при равномерном коде: на символ уходит наименьшее i с 2ⁱ ≥ числа различных символов (но не меньше 1);</li>
<li><code>Экономия: Z%</code> — <code>round((Y − X) / Y * 100)</code>.</li></ul>`,
      hint: `Длина сообщения по Хаффману равна сумме весов всех «склеек»: пока частот больше одной, берите две наименьшие, складывайте, прибавляйте сумму к ответу и возвращайте её обратно. Удобно с <code>heapq</code>.`,
      starter: py`
text = input()
`,
      solution: py`
import heapq

text = input()
freq = {}
for c in text:
    freq[c] = freq.get(c, 0) + 1
if len(freq) == 1:
    X = len(text)
else:
    h = list(freq.values())
    heapq.heapify(h)
    X = 0
    while len(h) > 1:
        s = heapq.heappop(h) + heapq.heappop(h)
        X += s
        heapq.heappush(h, s)
i = 1
while 2 ** i < len(freq):
    i += 1
Y = i * len(text)
print("Хаффман:", X)
print("Равномерный:", Y)
print(f"Экономия: {round((Y - X) / Y * 100)}%")`,
      tests: [{ input: "абракадабра" }, { input: "aaaa" }, { input: "мама мыла раму", hidden: true }, { input: "abcdefgh", hidden: true }],
    },
    {
      id: "x3_2", title: "Код Хэмминга (7, 4)", level: "Сложная",
      statement: `<p>Код Хэмминга (7, 4) кодирует 4 бита данных семью битами. Позиции нумеруются с 1: контрольные биты — на позициях 1, 2, 4, данные d₁d₂d₃d₄ — на позициях 3, 5, 6, 7. Контрольный бит на позиции p дополняет до чётности все позиции, в номере которых есть бит p: позиция 1 — {1, 3, 5, 7}, 2 — {2, 3, 6, 7}, 4 — {4, 5, 6, 7}.</p>
<p>Первая строка — q, далее q команд:</p>
<ul><li><code>encode dddd</code> — выведите 7-битное кодовое слово;</li>
<li><code>decode bbbbbbb</code> — найдите номер ошибочного бита (синдром = сумма номеров «нарушенных» проверок 1, 2, 4), исправьте его и выведите <code>ошибок нет, данные: dddd</code> или <code>ошибка в бите p, данные: dddd</code>.</li></ul>`,
      hint: `Работайте со списком b[1..7] (b[0] не используется). Синдром: <code>s = 0; для p в (1, 2, 4): если сумма b[i] по i, где i &amp; p, нечётна — s += p</code>.`,
      starter: py`
q = int(input())
`,
      solution: py`
q = int(input())
for _ in range(q):
    cmd, bits = input().split()
    if cmd == "encode":
        b = [0] * 8
        for pos, c in zip((3, 5, 6, 7), bits):
            b[pos] = int(c)
        for p in (1, 2, 4):
            b[p] = sum(b[i] for i in range(1, 8) if i & p and i != p) % 2
        print("".join(map(str, b[1:])))
    else:
        b = [0] + [int(c) for c in bits]
        s = sum(p for p in (1, 2, 4) if sum(b[i] for i in range(1, 8) if i & p) % 2)
        if s:
            b[s] ^= 1
        data = "".join(str(b[i]) for i in (3, 5, 6, 7))
        print(f"ошибка в бите {s}, данные: {data}" if s else f"ошибок нет, данные: {data}")`,
      tests: [{ input: "3\nencode 1011\ndecode 0110011\ndecode 0110111" }, { input: "2\nencode 0000\nencode 1111" }, { input: "4\ndecode 1111111\ndecode 1111110\ndecode 0000000\ndecode 1000000", hidden: true }],
    },
    {
      id: "x3_3", title: "Переполнение в дополнительном коде", level: "Сложная",
      statement: `<p>В первой строке q, далее q строк <code>a b n</code>: два целых числа, каждое помещается в n-битный дополнительный код (2 ≤ n ≤ 32).</p>
<p>Для каждой строки выведите <code>A = …, B = …, A+B = … (s), …</code>: n-битные коды a и b, n-битный код их суммы (лишние старшие биты отбрасываются), значение s этого кода как знакового числа и слово <code>переполнение</code> или <code>без переполнения</code> (переполнение — если s не равно настоящей сумме a + b).</p>`,
      hint: `n-битный код числа x: <code>format(x % 2**n, f"0{n}b")</code> — это работает и для отрицательных x. Значение кода c: если старший бит 1, то <code>c - 2**n</code>, иначе c.`,
      starter: py`
q = int(input())
`,
      solution: py`
q = int(input())
for _ in range(q):
    a, b, n = map(int, input().split())
    code = lambda x: format(x % 2 ** n, f"0{n}b")
    c = (a + b) % 2 ** n
    s = c - 2 ** n if c >= 2 ** (n - 1) else c
    flag = "без переполнения" if s == a + b else "переполнение"
    print(f"A = {code(a)}, B = {code(b)}, A+B = {code(a + b)} ({s}), {flag}")`,
      tests: [{ input: "3\n5 3 4\n-3 2 4\n7 1 4" }, { input: "2\n-128 -1 8\n100 27 8" }, { input: "3\n0 0 2\n-1 -1 2\n-2 -1 2", hidden: true }, { input: "1\n2147483647 1 32", hidden: true }],
    },
    {
      id: "x3_4", title: "Существенные переменные", level: "Сверхсложная",
      statement: `<p>Дана логическая функция от переменных x, y, z, w — выражение в синтаксисе Python (<code>and</code>, <code>or</code>, <code>not</code>, <code>==</code>, <code>!=</code>, <code>&lt;=</code>, скобки). Переменные перебираются в порядке x y z w, где x — старший разряд: 0000, 0001, …, 1111.</p>
<p>Выведите строку значений функции из 16 цифр 0/1, затем <code>Существенные: …</code> — переменные, от которых функция действительно зависит (в порядке x y z w), или <code>нет</code>, если функция — константа.</p>
<p>Переменная существенна, если есть набор, где изменение только этой переменной меняет значение функции.</p>`,
      hint: `Вычисляйте <code>eval(expr, {"x": x, "y": y, "z": z, "w": w})</code> в четырёх вложенных циклах или <code>itertools.product</code>. Для проверки существенности переменной k сравните значение на наборе и на том же наборе с инвертированной k-й переменной.`,
      starter: py`
expr = input()
`,
      solution: py`
from itertools import product

expr = input()
names = "xyzw"
val = {}
for bits in product((0, 1), repeat=4):
    val[bits] = int(bool(eval(expr, dict(zip(names, bits)))))
print("".join(str(val[b]) for b in product((0, 1), repeat=4)))
ess = []
for k in range(4):
    for b in product((0, 1), repeat=4):
        flip = list(b)
        flip[k] ^= 1
        if val[b] != val[tuple(flip)]:
            ess.append(names[k])
            break
print("Существенные:", " ".join(ess) if ess else "нет")`,
      tests: [{ input: "(x and y) or not z" }, { input: "x or not x" }, { input: "(x <= y) == (z != w)", hidden: true }, { input: "(x and not x) or (y == y and w)", hidden: true }],
    },
    {
      id: "x3_5", title: "Условие Фано", level: "Сверхсложная",
      statement: `<p>Дана строка — набор двоичных кодовых слов через пробел. Код удовлетворяет <b>условию Фано</b>, если ни одно слово не является началом другого.</p>
<ul><li>Если условие нарушено, выведите <code>Нарушено: A B</code> — первую пару (по порядку во входе: сначала наименьший индекс первого слова, затем второго), где одно слово — начало другого (или слова совпадают).</li>
<li>Иначе найдите самое короткое двоичное слово, которое можно добавить, не нарушив условия, а среди самых коротких — наименьшее как строку. Выведите <code>Можно добавить: W</code> или <code>Добавить нельзя</code>, если такого слова нет.</li></ul>`,
      hint: `Проверка пары: <code>b.startswith(a) or a.startswith(b)</code>. Кандидатов перебирайте по длине L от 1 до максимальной длины слова: все 2ᴸ строк по порядку (<code>format(i, f"0{L}b")</code>). Если слово длиннее самого длинного не помогает — добавить нельзя (подумайте, почему).`,
      starter: py`
codes = input().split()
`,
      solution: py`
codes = input().split()
bad = None
for i in range(len(codes)):
    for j in range(i + 1, len(codes)):
        a, b = codes[i], codes[j]
        if a.startswith(b) or b.startswith(a):
            bad = (a, b)
            break
    if bad:
        break
if bad:
    print("Нарушено:", *bad)
else:
    ans = None
    for L in range(1, max(map(len, codes)) + 1):
        for i in range(2 ** L):
            w = format(i, f"0{L}b")
            if all(not w.startswith(c) and not c.startswith(w) for c in codes):
                ans = w
                break
        if ans:
            break
    print("Можно добавить:", ans) if ans else print("Добавить нельзя")`,
      tests: [{ input: "0 10 110" }, { input: "0 10 11" }, { input: "01 10 011", hidden: true }, { input: "00 011 1", hidden: true }, { input: "000 001 010 011 100 101 110", hidden: true }, { input: "1 1", hidden: true }],
    },
    {
      id: "x3_6", title: "Адреса в подсети", level: "Сверхсложная",
      statement: `<p>В первой строке IP-адрес с длиной префикса (маской), например <code>192.168.32.160/27</code>, во второй — число d (1 ≤ d ≤ 32). Выведите:</p>
<ul><li><code>Сеть: …</code> — адрес сети, <code>Широковещательный: …</code> — последний адрес сети;</li>
<li><code>Адресов: N</code> — сколько всего адресов в сети (включая эти два);</li>
<li><code>С условием: K</code> — сколько адресов сети (включая эти два) имеют в 32-битной двоичной записи количество единиц, кратное d.</li></ul>`,
      hint: `Переведите адрес в одно 32-битное число: <code>(a &lt;&lt; 24) | (b &lt;&lt; 16) | (c &lt;&lt; 8) | d</code>. Маска из префикса p: <code>(2**32 - 1) ^ (2**(32 - p) - 1)</code>. Адрес сети — <code>ip &amp; mask</code>. Единицы: <code>bin(x).count("1")</code>.`,
      starter: py`
ip, p = input().split("/")
d = int(input())
`,
      solution: py`
ip, p = input().split("/")
p = int(p)
d = int(input())
x = 0
for part in ip.split("."):
    x = x * 256 + int(part)
mask = (2 ** 32 - 1) ^ (2 ** (32 - p) - 1)
net = x & mask
size = 2 ** (32 - p)
dot = lambda v: ".".join(str(v >> s & 255) for s in (24, 16, 8, 0))
print("Сеть:", dot(net))
print("Широковещательный:", dot(net + size - 1))
print("Адресов:", size)
print("С условием:", sum(1 for v in range(net, net + size) if bin(v).count("1") % d == 0))`,
      tests: [{ input: "192.168.32.160/27\n5" }, { input: "10.0.0.1/30\n2" }, { input: "172.16.200.13/20\n3", hidden: true }, { input: "255.255.255.255/32\n32", hidden: true }],
    },
  ];

  /* ---------------- Модуль 12. Практикум по типам задач ---------------- */
  T.m12 = [
    {
      id: "x3_1", title: "Алгоритм над двоичной записью", level: "Сложная",
      statement: `<p>Автомат получает натуральное N и строит число R так:</p>
<ol><li>строится двоичная запись N;</li>
<li>если количество единиц в записи чётное, справа дописывается <code>0</code>, иначе <code>1</code>;</li>
<li>пункт 2 повторяется ещё раз для получившейся записи.</li></ol>
<p>R — значение полученной записи. Дано L. Найдите наименьшее N, для которого R &gt; L, и выведите <code>N R</code>.</p>`,
      hint: `Напишите функцию <code>R(n)</code> со строкой <code>bin(n)[2:]</code> и дважды дописывайте бит чётности: <code>s += str(s.count("1") % 2)</code>. Затем перебирайте N от 1.`,
      starter: py`
L = int(input())
`,
      solution: py`
def R(n):
    s = bin(n)[2:]
    for _ in range(2):
        s += str(s.count("1") % 2)
    return int(s, 2)


L = int(input())
n = 1
while R(n) <= L:
    n += 1
print(n, R(n))`,
      tests: [{ input: "43" }, { input: "1" }, { input: "125", hidden: true }, { input: "1000000", hidden: true }],
    },
    {
      id: "x3_2", title: "Рекурсия с глубокими вызовами", level: "Сложная",
      statement: `<p>Функция задана так:</p>
<ul><li>F(n) = n при n &lt; 3;</li>
<li>F(n) = F(n − 1) + 2·F(n − 2), если n ≥ 3 и n чётно;</li>
<li>F(n) = F(n − 2) + n, если n ≥ 3 и n нечётно.</li></ul>
<p>Дано N (1 ≤ N ≤ 100000). Выведите F(N) по модулю 1 000 000 007.</p>
<p>Прямая рекурсия при таких N упрётся в ограничение глубины, а без запоминания будет считать вечно. Посчитайте значения <b>по возрастанию</b> в списке.</p>`,
      hint: `Список f длины N + 1: заполните f[0], f[1], f[2], а дальше в цикле по формулам, сразу беря по модулю.`,
      starter: py`
N = int(input())
MOD = 1000000007
`,
      solution: py`
N = int(input())
MOD = 1000000007
f = [0] * (max(N, 2) + 1)
for n in range(max(N, 2) + 1):
    if n < 3:
        f[n] = n
    elif n % 2 == 0:
        f[n] = (f[n - 1] + 2 * f[n - 2]) % MOD
    else:
        f[n] = (f[n - 2] + n) % MOD
print(f[N] % MOD)`,
      tests: [{ input: "6" }, { input: "10" }, { input: "1", hidden: true }, { input: "100000", hidden: true }, { input: "57", hidden: true }],
    },
    {
      id: "x3_3", title: "Число программ с условиями", level: "Сложная",
      statement: `<p>У исполнителя три команды: <b>1</b> — прибавить 1, <b>2</b> — прибавить 2, <b>3</b> — умножить на 2. Во входе одна строка <code>a b x y</code>.</p>
<p>Сколько существует программ, которые переводят число a в число b, причём траектория вычислений <b>содержит</b> число x и <b>не содержит</b> число y? Траектория — все числа, которые получаются по ходу выполнения, включая a и b.</p>`,
      hint: `Функция count(from, to) по динамике или рекурсии считает число программ, обходя y (числа больше to сразу дают 0). Ответ = count(a, x) · count(x, b). Если x = a или x = b — ничего особенного: count(n, n) = 1.`,
      starter: py`
a, b, x, y = map(int, input().split())
`,
      solution: py`
a, b, x, y = map(int, input().split())


def count(s, t):
    if s == y or t == y:
        return 0
    c = [0] * (t + 1)
    if s > t:
        return 0
    c[s] = 1
    for n in range(s, t + 1):
        if n == y or c[n] == 0:
            continue
        for m in (n + 1, n + 2, n * 2):
            if m <= t and m != y:
                c[m] += c[n]
    return c[t]


print(count(a, x) * count(x, b))`,
      tests: [{ input: "3 15 8 11" }, { input: "1 10 5 7" }, { input: "2 30 14 20", hidden: true }, { input: "5 5 5 6", hidden: true }, { input: "4 12 3 10", hidden: true }],
    },
    {
      id: "x3_4", title: "Игра с двумя кучами", level: "Сверхсложная",
      statement: `<p>Две кучи камней: в первой a камней, во второй S. Игроки (Петя ходит первым, затем Ваня) по очереди делают ход: <b>добавить один камень</b> в любую кучу или <b>удвоить</b> любую кучу. Игра заканчивается, когда в двух кучах вместе становится не меньше T камней; победил тот, кто сделал последний ход. 1 ≤ S ≤ T − a − 1.</p>
<p>Во входе <code>a T</code>. Выведите три строки, как в задачах 19–21 ЕГЭ:</p>
<ul><li><code>19: s</code> — наименьшее S, при котором Ваня может выиграть первым ходом после неудачного первого хода Пети;</li>
<li><code>20: s1 s2 ...</code> — все S по возрастанию, при которых Петя не может выиграть за один ход, но может выиграть своим вторым ходом при любой игре Вани;</li>
<li><code>21: s</code> — наименьшее S, при котором Ваня выигрывает первым или вторым ходом при любой игре Пети, но не может гарантированно выиграть первым ходом.</li></ul>
<p>Если подходящих S нет, вместо чисел выведите <code>нет</code>.</p>`,
      hint: `Классическая функция f(a, b, m): если a + b ≥ T — вернуть <code>m % 2 == 0</code>; если m == 0 — False; иначе посчитать f для всех 4 ходов с m − 1 и вернуть <code>any</code> при нечётном m и <code>all</code> при чётном. Задача 20: <code>not f(a, s, 1) and f(a, s, 3)</code>; 21: <code>f(a, s, 4) and not f(a, s, 2)</code>. Для 19 нужен вариант, где и Петя ходит «как угодно» — <code>any</code> на всех уровнях.`,
      starter: py`
a, T = map(int, input().split())
`,
      solution: py`
a, T = map(int, input().split())


def moves(x, y):
    return ((x + 1, y), (x * 2, y), (x, y + 1), (x, y * 2))


def f(x, y, m):
    if x + y >= T:
        return m % 2 == 0
    if m == 0:
        return False
    h = [f(nx, ny, m - 1) for nx, ny in moves(x, y)]
    return any(h) if m % 2 else all(h)


def f19(x, y, m):
    if x + y >= T:
        return m % 2 == 0
    if m == 0:
        return False
    return any(f19(nx, ny, m - 1) for nx, ny in moves(x, y))


S = range(1, T - a)
r19 = [s for s in S if f19(a, s, 2) and not f(a, s, 1)]
r20 = [s for s in S if not f(a, s, 1) and f(a, s, 3)]
r21 = [s for s in S if f(a, s, 4) and not f(a, s, 2)]
print("19:", r19[0] if r19 else "нет")
print("20:", " ".join(map(str, r20)) if r20 else "нет")
print("21:", r21[0] if r21 else "нет")`,
      tests: [{ input: "7 77" }, { input: "5 40" }, { input: "10 69", hidden: true }, { input: "1 25", hidden: true }],
    },
    {
      id: "x3_5", title: "Самая длинная цепочка", level: "Сверхсложная",
      statement: `<p>В первой строке число K (0 ≤ K ≤ 1000), во второй — строка из заглавных латинских букв (до 5000 символов). Найдите длину самой длинной подстроки, в которой <b>никакие два соседних символа не совпадают</b> и буква <code>A</code> встречается <b>не больше K раз</b>.</p>
<p>Решение перебором всех подстрок слишком медленное — используйте метод двух указателей (один проход по строке).</p>`,
      hint: `Держите окно [i; j]. При шаге j: если s[j] == s[j − 1] — окно начинается заново с j. Затем, пока букв A в окне больше K, сдвигайте i вправо, уменьшая счётчик, если s[i] == "A". Ответ — максимум j − i + 1.`,
      starter: py`
K = int(input())
s = input().strip()
`,
      solution: py`
K = int(input())
s = input().strip()
best = 0
i = 0
cnt = 0
for j in range(len(s)):
    if j > 0 and s[j] == s[j - 1]:
        i = j
        cnt = 0
    if s[j] == "A":
        cnt += 1
    while cnt > K:
        if s[i] == "A":
            cnt -= 1
        i += 1
    best = max(best, j - i + 1)
print(best)`,
      tests: [{ input: "1\nABACABBA" }, { input: "0\nAAAA" }, { input: "2\nBCBCBCAAB", hidden: true }, { input: "3\n" + "ABCA".repeat(400) + "BB" + "CABAD".repeat(300), hidden: true }, { input: "0\nXYXYXYZZXYZ", hidden: true }],
    },
    {
      id: "x3_6", title: "Пара на расстоянии", level: "Сверхсложная",
      statement: `<p>В первой строке <code>n K D</code>, во второй — n натуральных чисел (n до 1500, числа до 10⁶). Найдите наибольшую сумму a[i] + a[j], где j − i ≥ D (позиции с 0) и сумма делится на K. Если такой пары нет — выведите 0.</p>
<p>Перебор всех пар даёт около миллиона проверок на тест; эффективное решение — за один проход.</p>`,
      hint: `Идите по j слева направо. Когда j ≥ D, число a[j − D] «становится доступным»: запомните для его остатка по K наибольшее такое число (<code>best[r]</code>). Для a[j] нужная пара — <code>best[(K - a[j] % K) % K]</code>, если она есть.`,
      starter: py`
n, K, D = map(int, input().split())
a = list(map(int, input().split()))
`,
      solution: py`
n, K, D = map(int, input().split())
a = list(map(int, input().split()))
best = {}
ans = 0
for j in range(n):
    if j >= D:
        x = a[j - D]
        r = x % K
        if x > best.get(r, 0):
            best[r] = x
        need = (K - a[j] % K) % K
        if need in best:
            ans = max(ans, best[need] + a[j])
print(ans)`,
      tests: [{ input: "6 5 2\n1 9 4 6 3 11" }, { input: "3 7 2\n1 2 3" }, { input: "5 3 1\n3 3 3 3 3", hidden: true }, { input: "1500 7 40\n339564 993909 158177 414003 682555 50632 75955 861169 561914 98703 383453 611098 60817 953894 532085 225128 39318 90123 454711 438486 73249 252354 95120 577815 445141 61982 867018 592922 129816 993474 234084 661260 657912 611317 993745 64868 605137 613985 415950 51999 231822 48846 583706 900170 139644 303678 439500 151263 566951 123515 598647 323467 587473 855771 715132 189506 108062 609852 598952 669950 196998 390488 102164 574352 746703 65840 591784 62497 649079 215964 520529 713452 557550 448364 814984 329408 488219 614007 968299 475199 379147 314329 260495 832968 188500 732949 817711 255954 85832 602327 314835 550709 519168 917649 360161 764879 470637 301925 638540 76757 123801 536801 438434 172976 793920 358672 159368 978605 512715 442183 41112 700676 81391 801711 585185 600862 827426 918006 858106 328989 356645 729071 367189 623242 520802 608065 835602 478366 72104 880771 98143 990570 283052 497129 730902 696415 68158 63617 766677 735568 324647 678564 606021 714329 861851 467289 298421 751439 404532 930130 701134 363862 23659 986342 484123 372732 176212 640596 122784 517675 61819 228808 805551 301395 135624 774231 259643 417226 409941 961352 913753 520626 84496 174448 471008 421155 576130 291336 926296 143578 859078 451435 905954 576948 291946 740711 435470 376199 715888 927144 398922 241961 158253 87016 184778 158648 243225 690505 244671 12650 508521 871465 617741 191201 275510 295626 4293 152753 439298 560560 387191 639435 593852 334089 999396 131588 724036 900939 540532 996383 647593 686783 709048 775721 56616 478826 943229 913289 817858 998126 916994 713635 836631 586439 411440 417407 418360 413265 108567 504914 665101 419895 65272 199869 70620 218905 462031 170188 115269 356573 629909 55130 107353 245 594316 158613 562686 106394 995045 381273 643551 26740 73732 916804 218055 643899 394506 155767 665227 264512 364265 631536 381854 497184 128810 120957 890175 511777 488626 503731 507338 327001 90057 151119 107152 786091 359280 776315 277618 501872 869118 725675 169281 541416 24218 215184 997181 998267 553919 379325 153724 723589 569558 958552 28357 794971 553763 312570 674148 905262 95432 730016 886517 273800 543579 384513 952379 175157 372975 809436 233616 558464 567875 816899 527117 345679 667358 233877 643017 850932 826697 795159 894047 204626 845235 251017 858085 420149 775814 842349 237754 209630 542784 516720 372835 766514 30388 29295 828495 292992 495180 271765 203052 726162 634535 361005 468953 847843 982538 758255 366498 382349 84451 231172 107120 237866 492915 206262 354144 214302 506099 654382 944042 639907 881261 2002 502765 953365 684698 360718 838488 674374 88897 875193 692675 125729 953971 407410 820305 746055 786580 209002 501254 932196 187194 455004 827469 666729 348670 90964 839725 992127 756889 415067 485660 420885 779462 992789 89045 760007 166573 178262 133210 28888 158493 619512 948807 487959 845679 687718 153275 641282 866660 624816 497400 689196 983006 367429 163487 575312 574920 137347 22437 14935 838187 761655 681234 107765 552161 785904 978977 146015 454883 914089 204269 866287 916358 221294 29354 264068 223116 307198 525507 252224 800777 614924 341825 271964 570796 439367 874717 137441 63864 954223 775865 370970 941311 480417 694656 611686 854639 948224 541864 441061 867319 962301 920827 526018 137116 557659 159212 548937 535348 19614 915204 461505 814226 192003 638116 4124 813736 837991 157080 180719 148436 496494 649175 760421 126183 583507 64756 341818 715477 543529 556507 582424 505925 822370 814209 111264 926132 587514 59583 260566 200600 290369 44249 809775 102494 532377 474141 589016 29220 796911 937440 956814 66448 464780 341431 642283 530111 635582 537041 209090 726382 290651 474319 532841 559191 846581 501258 532417 987236 259686 733184 548626 919115 918529 987948 972879 272203 967610 586693 936122 989088 212430 880804 469268 143796 436876 127530 411424 463595 331329 76071 703758 252329 449146 76673 223022 701993 317488 822017 128294 940601 814673 161950 985143 750907 674715 692330 383972 149925 265403 925718 143922 490457 230255 782953 998773 98698 417603 927920 510930 170704 700274 872882 234580 169310 740634 452484 540652 423426 355590 441741 205254 373938 333999 96673 757231 383730 20430 354398 580964 480952 461854 737308 18961 403015 347601 542569 654235 309807 537146 67414 118332 963168 826659 239657 918964 109870 88145 278465 285130 41512 949904 816839 190371 283584 792490 135849 859599 442766 890858 955687 708810 858762 991955 271172 425668 156624 562665 963822 539789 598313 518639 734441 342936 93808 292619 60321 838429 721636 192251 445978 938775 75932 281987 983931 17650 665259 92869 840569 273209 87811 637721 897821 233212 69859 277297 904686 127589 475817 12108 355627 579930 438054 971684 959895 280872 651904 135503 45305 552511 744004 250019 983697 114769 169292 274618 52827 189946 211570 977532 327148 659210 319822 556884 796392 215872 304046 467337 524381 704808 186542 283664 363857 842719 19046 262615 38745 16092 19330 768691 530217 577817 198660 539215 497823 257614 980045 468772 111445 690299 858701 681686 453172 688401 519047 572425 875157 931897 412181 531299 322734 721150 225634 240718 359352 208273 872716 924769 741056 764249 666871 146506 424357 364435 57031 877646 136125 14948 74159 655831 776879 922595 268010 451665 171177 58093 88589 697542 882135 399384 912826 530520 703116 295629 627865 253979 726334 307295 47435 481772 194356 165186 282106 467481 3799 276031 381830 344905 573649 339250 256321 36121 925252 324585 228449 373906 191846 1121 351622 400165 87966 497700 292479 527187 687885 210743 260235 529254 813945 5192 95265 277001 856734 94114 150854 418918 615306 43691 413117 23587 314202 319024 660257 244119 88587 614029 554896 894695 786999 162794 689485 936170 750774 822127 921794 625538 408438 801439 341978 755685 518197 156724 297981 759333 648762 674465 151784 45916 864926 875865 749744 935270 537900 657806 450096 769500 735108 851674 530099 146075 954087 549200 789439 528872 596094 875496 852394 843766 16861 866553 719818 612433 836730 936200 745733 716068 727006 674119 241111 89226 32675 43896 139559 668069 378230 110013 394913 876423 473313 585659 53248 658262 19756 656647 557260 713729 256440 513063 276607 3476 479146 836447 73518 784614 977802 527404 941472 561198 96409 691326 551541 69259 781953 772579 496877 264445 848528 78067 887236 278458 246191 764764 793187 215187 241945 775767 681504 482702 517943 886604 401144 80468 502279 954694 716908 301276 804227 49019 646945 663532 673986 207923 81236 628837 154587 347890 266276 683184 779320 726545 319205 651324 595342 139924 13075 505855 63608 509397 281829 704645 104354 725809 228269 708531 513398 304986 743306 541627 299415 487235 488530 488993 804436 124260 937074 575749 208929 326815 90025 981734 495919 18355 303656 481266 80179 859726 531229 471284 281708 405640 220031 961078 991521 975738 220945 78238 609718 94690 148626 783797 549523 274527 999021 377020 139047 632675 860060 662353 533458 293149 929943 118151 737503 382928 242624 522074 941313 918705 509756 413224 26041 166793 3765 996105 515581 714697 472657 425113 316619 762507 147543 436398 360669 394376 331432 126783 881047 347419 1826 340313 787202 354705 879872 417606 125873 985537 971400 205250 747660 12292 945362 775850 303912 265513 390304 68134 411985 409114 912232 617797 80112 378232 970369 448846 792364 288522 895752 50613 294270 106651 54125 875222 694135 299498 665808 981038 156149 261436 278637 457432 535784 330933 199072 810742 391486 823282 448526 927221 30421 851405 798654 661543 419475 957795 918266 986395 581072 575908 213318 754527 84492 51880 978810 767928 430846 472762 644785 789230 145304 675798 911715 300112 509163 51357 956202 971797 576831 133496 179058 495121 435020 360357 295433 312237 268166 774932 774631 684530 272808 425942 687861 250259 315450 506654 584395 701368 413525 125560 175461 674450 169510 78823 217971 524923 949968 851262 521222 577123 230714 474991 950282 349003 796130 471818 448186 146378 574395 201754 255943 95122 183182 358567 582877 95520 334798 250743 386197 270908 848674 597288 211962 930351 21058 786073 912907 432833 401435 433989 782071 549631 220207 395173 283368 354632 788646 65075 522344 290997 602178 377640 131989 720113 527849 554934 660212 828703 904776 889856 226454 97097 284186 940353 260523 403242 419176 677162 467517 452814 327173 889910 853897 915293 22870 133429 33810 445855 743978 800788 939206 843317 496258 615700 513619 188 76691 410540 975426 971849 973248 865694 553503 897018 490893 470759 260535 821148 114344 234672 161878 159456 547741 715208 114180 987225 865490 756795 735056 678794 887629 801952 938357 479541 89133 578291 814599 41468 1433 820300 131756 243875 597041 964607 39418 676862 749755 318539 134183 656905 264026 553914 667200 458680 732517 800949 117580 104276 73770 314940 549912 989374 611206 201014 406934 273555 234444 828886 630259 1208 10970 563585 316168 483070 292138 331725 675887 880187 926705 254131 498393 551843 246173 573574 259060 30704 431815 738883 681208 322330 57996 22846 203545 522517 927831 707226 678606 440419 85032 269753 238909 699773 444935 970102 388202 237803 516889 35754 729624 354473 753226 440986 379920 715724 415612 207702 7082 835783 306301 775034 886204 529404 70709 215188 519775 210150 326858 803060 859838 203354 242021 487708 232200 277896 797412 932535 309260 114304 998168 653889 519847 639735 196413 940024 234173 508615 437287 954620 697612 59158 994849 623696 153494 966707 412573 56999 223294 24777 625085 148805 435563 54359 744341 63057 193048 412428 471484 941797 746623 926505 329463 768317 118705 83217 976849 173680 345237 199947 194524 684163 981343 550291 782562 490331 33443 326975 696706 760614 397012 879889 392046 347811 463927 177483 114251 3011 82043 293399 84687 368540 440594 928171 129718 588387 795665 217478 398595 373953 806075 861483 323695 861938 842989 453456 92024 51651 739516 496464 205223 390820 567835 964173 468030 202403 339015 381943 773136 940566 497586 31754 662346 430757 260061 851260 655789 803910 424435 42625 393812 36548 486593 65620 842362 964771 65016 269501 204411 783588 65905 942200 635035 355541 380607 285543 351243 646949 45703 274908 782697 751448 723075 331858 969124 289020 311853 3955 756624 792359 624499 960978 844795 664777 992465 989070 68506 25435 866143 245227", hidden: true }],
    },
  ];

  for (const [mid, list] of Object.entries(T)) {
    const mod = window.COURSE.modules.find((m) => m.id === mid);
    if (mod) list.forEach((t) => mod.tasks.push(Object.assign({ x3: true, section: "🔥 Отработка 3.0 — сложный и сверхсложный уровень" }, t)));
  }
})();
