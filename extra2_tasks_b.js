/* =========================================================
   Easy Python — «Отработка 2.0» для модулей 8–12 (начало — в extra2_tasks.js).
   ========================================================= */
(function () {
  const T = {};

  /* ---------------- Модуль 8. Системы счисления и мини-проекты ---------------- */
  T.m8 = [
    {
      id: "x2_1", title: "Дробь в двоичную систему", level: "Средняя",
      statement: `<p>Даны десятичная дробь x (0 &lt; x &lt; 1) и k (1 ≤ k ≤ 20). Переведите x в двоичную систему: умножайте дробную часть на 2 и записывайте целую часть результата. Остановитесь после k цифр или раньше, если дробная часть стала 0. Выведите запись вида <code>0.101</code>.</p>`,
      starter: py`
x = float(input())
k = int(input())
`,
      solution: py`
x = float(input())
k = int(input())
s = "0."
for _ in range(k):
    x *= 2
    d = int(x)
    s += str(d)
    x -= d
    if x == 0:
        break
print(s)`,
      tests: [{ input: "0.625\n10" }, { input: "0.1\n8" }, { input: "0.5\n5", hidden: true }, { input: "0.7\n20", hidden: true }],
    },
    {
      id: "x2_2", title: "Сумма чисел из разных систем", level: "Средняя",
      statement: `<p>Первая строка — n и основание результата b (2 ≤ b ≤ 36). Далее n строк <code>число основание</code> (цифры больше 9 — латинские буквы). Сложите все числа и выведите сумму в системе с основанием b (буквы заглавные).</p>`,
      starter: py`
n, b = map(int, input().split())
DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
`,
      solution: py`
n, b = map(int, input().split())
DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
total = 0
for _ in range(n):
    num, base = input().split()
    total += int(num, int(base))
s = ""
while total > 0:
    s = DIGITS[total % b] + s
    total //= b
print(s or "0")`,
      tests: [{ input: "3 10\n1010 2\nFF 16\n17 8" }, { input: "2 2\n10 10\n7 8" }, { input: "2 36\nZZ 36\n1 2", hidden: true }, { input: "1 16\n0 7", hidden: true }],
    },
    {
      id: "x2_3", title: "Двойные палиндромы", level: "Средняя",
      statement: `<p>Дано N (1 ≤ N ≤ 100000). Найдите числа от 1 до N, которые являются палиндромами одновременно в десятичной и в двоичной записи (например, 9 = 1001₂). Выведите их через пробел, а на второй строке — их количество.</p>`,
      starter: py`
N = int(input())
`,
      solution: py`
N = int(input())
res = [x for x in range(1, N + 1) if str(x) == str(x)[::-1] and bin(x)[2:] == bin(x)[2:][::-1]]
print(*res)
print(len(res))`,
      tests: [{ input: "10" }, { input: "1000" }, { input: "100000", hidden: true }, { input: "2", hidden: true }],
    },
    {
      id: "x2_4", title: "IP-адреса и подсеть", level: "Сложная",
      statement: `<p>Даны два IPv4-адреса и длина маски k (0 ≤ k ≤ 32) в одной строке. Выведите первый адрес в двоичном виде — четыре байта по 8 бит через точку. На второй строке выведите <code>YES</code>, если первые k бит адресов совпадают (адреса в одной подсети), иначе <code>NO</code>.</p>`,
      starter: py`
ip1, ip2, k = input().split()
k = int(k)
`,
      solution: py`
ip1, ip2, k = input().split()
k = int(k)
b1 = "".join(f"{int(x):08b}" for x in ip1.split("."))
b2 = "".join(f"{int(x):08b}" for x in ip2.split("."))
print(".".join(b1[i:i + 8] for i in range(0, 32, 8)))
print("YES" if b1[:k] == b2[:k] else "NO")`,
      tests: [{ input: "192.168.1.10 192.168.1.200 24" }, { input: "10.0.0.1 10.0.1.1 24" }, { input: "172.16.5.4 172.31.0.1 12", hidden: true }, { input: "1.2.3.4 5.6.7.8 0", hidden: true }],
    },
    {
      id: "x2_5", title: "Код Грея", level: "Средняя",
      statement: `<p>Дано n (1 ≤ n ≤ 6). Выведите все 2ⁿ кодов Грея длины n по порядку, по одному в строке: i-й код — двоичная запись числа <code>i ^ (i >> 1)</code>, дополненная нулями слева до n цифр. Соседние коды отличаются ровно одним битом.</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
for i in range(2 ** n):
    print(format(i ^ (i >> 1), "b").zfill(n))`,
      tests: [{ input: "2" }, { input: "3" }, { input: "1", hidden: true }, { input: "5", hidden: true }],
    },
    {
      id: "x2_6", title: "Банкомат", level: "Сложная",
      statement: `<p>Банкомат выдаёт купюры 20000, 10000, 5000, 2000, 1000, 500 и 200 тенге (их сколько угодно). Дана сумма (до 1 000 000). Выдайте её <b>наименьшим числом купюр</b>. Выведите строки <code>купюра x количество</code> по убыванию номинала (только использованные), а затем <code>Купюр: K</code>. Если выдать нельзя — <code>НЕВОЗМОЖНО</code>.</p>`,
      hint: `Жадный способ «сначала крупные» не всегда работает: 600 = 200 + 200 + 200, а 500 + … не выйдет. Посчитайте минимум купюр для каждой суммы от 0 до нужной (динамическое программирование).`,
      starter: py`
amount = int(input())
NOTES = [20000, 10000, 5000, 2000, 1000, 500, 200]
`,
      solution: py`
amount = int(input())
NOTES = [20000, 10000, 5000, 2000, 1000, 500, 200]
INF = float("inf")
if amount % 100:
    print("НЕВОЗМОЖНО")
else:
    n = amount // 100
    best = [0] + [INF] * n
    last = [0] * (n + 1)
    for s in range(1, n + 1):
        for note in NOTES:
            c = note // 100
            if c <= s and best[s - c] + 1 < best[s]:
                best[s] = best[s - c] + 1
                last[s] = note
    if best[n] == INF:
        print("НЕВОЗМОЖНО")
    else:
        used = {}
        s = n
        while s > 0:
            used[last[s]] = used.get(last[s], 0) + 1
            s -= last[s] // 100
        for note in NOTES:
            if note in used:
                print(note, "x", used[note])
        print("Купюр:", best[n])`,
      tests: [{ input: "600" }, { input: "47700" }, { input: "300", hidden: true }, { input: "1000000", hidden: true }, { input: "100", hidden: true }],
    },
    {
      id: "x2_7", title: "Номер карты по алгоритму Луна", level: "Средняя",
      statement: `<p>Дан номер карты (цифры, возможно с пробелами). Алгоритм Луна: начиная с предпоследней цифры справа, каждую вторую цифру удваивают (если получилось больше 9 — вычитают 9), затем складывают все цифры. Номер верен, если сумма делится на 10. Выведите <code>ВЕРНО</code>, иначе <code>ОШИБКА</code> и на второй строке — какой должна быть последняя цифра, чтобы номер стал верным.</p>`,
      starter: py`
digits = input().replace(" ", "")
`,
      solution: py`
def luhn_sum(d):
    s = 0
    for i, ch in enumerate(reversed(d)):
        x = int(ch)
        if i % 2 == 1:
            x *= 2
            if x > 9:
                x -= 9
        s += x
    return s

digits = input().replace(" ", "")
if luhn_sum(digits) % 10 == 0:
    print("ВЕРНО")
else:
    print("ОШИБКА")
    body = digits[:-1]
    for last in range(10):
        if luhn_sum(body + str(last)) % 10 == 0:
            print(last)
            break`,
      tests: [{ input: "4561 2612 1234 5467" }, { input: "4561 2612 1234 5464" }, { input: "79927398713", hidden: true }, { input: "0000 0000 0000 0001", hidden: true }],
    },
    {
      id: "x2_8", title: "Вклад с пополнением", level: "Сложная",
      statement: `<p>Даны начальная сумма, годовая ставка r (в процентах), срок в годах и ежемесячное пополнение (в одной строке). Каждый месяц сначала начисляются проценты: <code>сумма = сумма * (1 + r / 1200)</code>, затем добавляется пополнение. Выведите сумму на конец каждого года в виде <code>Год 1: 123456.78</code> (два знака после точки).</p>`,
      starter: py`
s, r, years, add = input().split()
s, r, years, add = float(s), float(r), int(years), float(add)
`,
      solution: py`
s, r, years, add = input().split()
s, r, years, add = float(s), float(r), int(years), float(add)
for y in range(1, years + 1):
    for _ in range(12):
        s = s * (1 + r / 1200)
        s += add
    print(f"Год {y}: {s:.2f}")`,
      tests: [{ input: "100000 12 2 0" }, { input: "500000 14.5 3 20000" }, { input: "0 10 1 1000", hidden: true }, { input: "1000000 0 2 5000", hidden: true }],
    },
  ];

  /* ---------------- Модуль 9. Контекстные задания ---------------- */
  T.m9 = [
    {
      id: "x2_1", title: "Поездки на такси", level: "Средняя",
      statement: `<p>Первая строка — тариф: стоимость посадки, цена за км и ночной коэффициент. Вторая — число поездок n, далее n строк <code>км ЧЧ:ММ</code> (время посадки). Ночные поездки — с 22:00 до 05:59 включительно: их цена (посадка + км × цена) умножается на коэффициент. Стоимость каждой поездки округляется <b>вверх</b> до целого. Выведите стоимость каждой поездки, затем <code>Итого: X</code> и <code>Самая дорогая: N</code> (номер с 1, при равенстве — первая).</p>`,
      starter: py`
import math

start, per_km, night = map(float, input().split())
n = int(input())
`,
      solution: py`
import math

start, per_km, night = map(float, input().split())
n = int(input())
costs = []
for _ in range(n):
    km, t = input().split()
    h = int(t.split(":")[0])
    cost = start + float(km) * per_km
    if h >= 22 or h < 6:
        cost *= night
    costs.append(math.ceil(round(cost, 6)))
for c in costs:
    print(c)
print("Итого:", sum(costs))
print("Самая дорогая:", costs.index(max(costs)) + 1)`,
      tests: [{ input: "400 150 1.5\n3\n5.5 08:30\n12 23:10\n3 05:59" }, { input: "500 120 2\n2\n10 06:00\n10 21:59" }, { input: "300 99.9 1.2\n1\n7.3 00:00", hidden: true }],
    },
    {
      id: "x2_2", title: "Ближайший автобус", level: "Средняя",
      statement: `<p>В первой строке — время отправлений автобуса за сутки <code>ЧЧ:ММ</code> через пробел (в любом порядке), во второй — текущее время. Найдите ближайший автобус, отправляющийся <b>не раньше</b> текущего времени, и выведите <code>ЧЧ:ММ через N мин</code>. Если сегодня автобусов больше нет — <code>Завтра в ЧЧ:ММ через N мин</code> (первый автобус следующего дня).</p>`,
      starter: py`
times = input().split()
now = input()
`,
      solution: py`
def to_min(t):
    h, m = map(int, t.split(":"))
    return h * 60 + m

times = sorted(input().split(), key=to_min)
now = to_min(input())
later = [t for t in times if to_min(t) >= now]
if later:
    print(later[0], "через", to_min(later[0]) - now, "мин")
else:
    print("Завтра в", times[0], "через", to_min(times[0]) + 1440 - now, "мин")`,
      tests: [{ input: "06:15 07:40 12:00 18:30 22:05\n12:00" }, { input: "09:00 06:30 21:45\n22:10" }, { input: "00:00 23:59\n23:59", hidden: true }, { input: "13:20 08:05\n08:06", hidden: true }],
    },
    {
      id: "x2_3", title: "Акции в магазине", level: "Средняя",
      statement: `<p>Первая строка — n, далее n строк <code>товар цена количество</code>. Акции: каждый третий одинаковый товар бесплатно (из 7 штук бесплатны 2); если после этого сумма не меньше 20000 — дополнительная скидка 10% (результат округляется вниз до целого). Выведите <code>Без скидок: A</code>, <code>Скидка: B</code>, <code>К оплате: C</code>.</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
full = 0
after = 0
for _ in range(n):
    name, price, qty = input().split()
    price, qty = int(price), int(qty)
    full += price * qty
    after += price * (qty - qty // 3)
if after >= 20000:
    after = after * 9 // 10
print("Без скидок:", full)
print("Скидка:", full - after)
print("К оплате:", after)`,
      tests: [{ input: "3\nмолоко 450 7\nхлеб 200 2\nсыр 2500 1" }, { input: "2\nнаушники 15000 1\nкабель 2500 3" }, { input: "1\nручка 100 1", hidden: true }, { input: "1\nтетрадь 333 9", hidden: true }],
    },
    {
      id: "x2_4", title: "Лифт", level: "Средняя",
      statement: `<p>Лифт стоит на этаже s. В строке ниже — этажи вызовов в порядке поступления; лифт едет на каждый по очереди. Выведите, сколько этажей он проехал всего, и самый посещаемый этаж среди вызовов (при равенстве — меньший).</p>`,
      starter: py`
s = int(input())
calls = list(map(int, input().split()))
`,
      solution: py`
s = int(input())
calls = list(map(int, input().split()))
total = 0
for f in calls:
    total += abs(f - s)
    s = f
print(total)
print(min(set(calls), key=lambda f: (-calls.count(f), f)))`,
      tests: [{ input: "1\n5 3 9 3 1" }, { input: "10\n10 10 2" }, { input: "4\n7", hidden: true }, { input: "1\n2 8 2 8 5", hidden: true }],
    },
    {
      id: "x2_5", title: "Итоги олимпиады", level: "Сложная",
      statement: `<p>Первая строка — n, далее n строк <code>Имя баллы время</code> (время решения в минутах). Места: больше баллов — выше; при равных баллах — меньше время выше; при равных баллах и времени участники делят место (следующее место пропускается, как 1, 2, 2, 4). Выведите <code>место Имя баллы</code>; участников с общим местом выводите по алфавиту.</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
rows = []
for _ in range(n):
    name, score, t = input().split()
    rows.append((-int(score), int(t), name))
rows.sort()
place = 0
for i, (ns, t, name) in enumerate(rows):
    if i == 0 or (ns, t) != rows[i - 1][:2]:
        place = i + 1
    print(place, name, -ns)`,
      tests: [{ input: "5\nАлия 90 120\nЕрнур 95 150\nДана 90 120\nМарат 90 100\nСеня 70 60" }, { input: "3\nB 50 10\nA 50 10\nC 50 10" }, { input: "1\nСолo 0 300", hidden: true }],
    },
    {
      id: "x2_6", title: "Платная парковка", level: "Сложная",
      statement: `<p>Первая строка — n, далее n событий <code>ЧЧ:ММ IN номер</code> или <code>ЧЧ:ММ OUT номер</code> в течение одних суток. Первые 15 минут бесплатно, далее 200 тенге за каждый <b>начатый</b> час всего времени стоянки (16 минут — 200, 61 минута — 400). При каждом выезде выведите <code>номер сумма</code>. В конце выведите <code>номер НЕ ВЫЕХАЛ</code> для оставшихся машин по алфавиту.</p>`,
      starter: py`
n = int(input())
inside = {}
`,
      solution: py`
n = int(input())
inside = {}
for _ in range(n):
    t, kind, car = input().split()
    h, m = map(int, t.split(":"))
    now = h * 60 + m
    if kind == "IN":
        inside[car] = now
    else:
        mins = now - inside.pop(car)
        fee = 0 if mins <= 15 else (mins + 59) // 60 * 200
        print(car, fee)
for car in sorted(inside):
    print(car, "НЕ ВЫЕХАЛ")`,
      tests: [{ input: "6\n08:00 IN 777ABC\n08:10 IN 123KZ\n08:20 OUT 123KZ\n09:01 OUT 777ABC\n10:00 IN 555XX\n12:00 IN 001AA" }, { input: "2\n10:00 IN A1\n12:00 OUT A1" }, { input: "4\n00:00 IN Z\n00:15 OUT Z\n01:00 IN Z\n01:16 OUT Z", hidden: true }],
    },
    {
      id: "x2_7", title: "Выборы старосты", level: "Средняя",
      statement: `<p>В строке — голоса (имена через пробел). Если у кандидата <b>больше половины</b> голосов — выведите <code>Победитель: Имя (P%)</code>, где P — процент с одним знаком после точки. Иначе — <code>Второй тур: A и B</code>: два кандидата с наибольшим числом голосов (при равенстве — по алфавиту), в порядке убывания голосов.</p>`,
      starter: py`
votes = input().split()
`,
      solution: py`
votes = input().split()
cnt = {}
for v in votes:
    cnt[v] = cnt.get(v, 0) + 1
order = sorted(cnt, key=lambda x: (-cnt[x], x))
top = order[0]
if cnt[top] * 2 > len(votes):
    print(f"Победитель: {top} ({cnt[top] / len(votes) * 100:.1f}%)")
else:
    print(f"Второй тур: {order[0]} и {order[1]}")`,
      tests: [{ input: "Алия Ернур Алия Дана Алия" }, { input: "A B C A B C D" }, { input: "Марат", hidden: true }, { input: "X Y X Y", hidden: true }],
    },
    {
      id: "x2_8", title: "Учёт на складе", level: "Средняя",
      statement: `<p>Первая строка — n, далее n операций <code>IN товар количество</code> или <code>OUT товар количество</code>. Если для OUT товара не хватает — выведите <code>ОТКАЗ товар</code> и не выполняйте операцию. В конце выведите остатки <code>товар количество</code> по алфавиту (только ненулевые) или <code>ПУСТО</code>.</p>`,
      starter: py`
n = int(input())
stock = {}
`,
      solution: py`
n = int(input())
stock = {}
for _ in range(n):
    op, item, qty = input().split()
    qty = int(qty)
    if op == "IN":
        stock[item] = stock.get(item, 0) + qty
    elif stock.get(item, 0) >= qty:
        stock[item] -= qty
    else:
        print("ОТКАЗ", item)
left = [(k, v) for k, v in sorted(stock.items()) if v > 0]
for k, v in left:
    print(k, v)
if not left:
    print("ПУСТО")`,
      tests: [{ input: "5\nIN мука 10\nOUT мука 4\nOUT сахар 1\nIN сахар 5\nOUT мука 7" }, { input: "2\nIN a 1\nOUT a 1" }, { input: "3\nIN b 2\nIN a 3\nOUT b 3", hidden: true }],
    },
  ];

  /* ---------------- Модуль 10. Комбинированное повторение ---------------- */
  T.m10 = [
    {
      id: "x2_1", title: "Палиндромы с простой суммой цифр", level: "Средняя",
      statement: `<p>Даны a и b (1 ≤ a ≤ b ≤ 100000). Найдите числа на отрезке [a; b], которые являются палиндромами и у которых сумма цифр — простое число. Выведите их количество и наибольшее из них через пробел (если таких нет — <code>0 -</code>).</p>`,
      starter: py`
a, b = map(int, input().split())
`,
      solution: py`
def is_prime(x):
    if x < 2:
        return False
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return True

a, b = map(int, input().split())
res = [x for x in range(a, b + 1) if str(x) == str(x)[::-1] and is_prime(sum(map(int, str(x))))]
print(len(res), res[-1] if res else "-")`,
      tests: [{ input: "1 100" }, { input: "100 999" }, { input: "10 10", hidden: true }, { input: "1 100000", hidden: true }],
    },
    {
      id: "x2_2", title: "Сортировка слов по длине", level: "Средняя",
      statement: `<p>Дана строка слов. Отсортируйте слова по длине, а слова одинаковой длины — по алфавиту без учёта регистра, и выведите их через пробел. На второй строке выведите, сколько слов имеют наибольшую длину.</p>`,
      starter: py`
words = input().split()
`,
      solution: py`
words = input().split()
words.sort(key=lambda w: (len(w), w.lower()))
print(*words)
print(sum(1 for w in words if len(w) == len(words[-1])))`,
      tests: [{ input: "Python is a very Popular language" }, { input: "кот Слон мышь ёж Аист" }, { input: "один", hidden: true }, { input: "bb Ab aa B a", hidden: true }],
    },
    {
      id: "x2_3", title: "Выше и ниже диагонали", level: "Средняя",
      statement: `<p>Дана квадратная матрица n × n (первая строка — n). Найдите сумму элементов выше главной диагонали и сумму элементов ниже неё. Выведите обе суммы и слово <code>ВЫШЕ</code>, <code>НИЖЕ</code> или <code>РАВНО</code> — где сумма больше.</p>`,
      starter: py`
n = int(input())
a = [list(map(int, input().split())) for _ in range(n)]
`,
      solution: py`
n = int(input())
a = [list(map(int, input().split())) for _ in range(n)]
up = sum(a[i][j] for i in range(n) for j in range(n) if j > i)
down = sum(a[i][j] for i in range(n) for j in range(n) if j < i)
print(up, down, "ВЫШЕ" if up > down else "НИЖЕ" if down > up else "РАВНО")`,
      tests: [{ input: "3\n1 2 3\n4 5 6\n7 8 9" }, { input: "2\n0 5\n5 0" }, { input: "1\n42", hidden: true }, { input: "4\n1 9 9 9\n0 1 9 9\n0 0 1 -50\n1 2 3 1", hidden: true }],
    },
    {
      id: "x2_4", title: "Гипотеза Гольдбаха", level: "Средняя",
      statement: `<p>Дано чётное n (4 ≤ n ≤ 100000). Представьте n суммой двух простых p + q, p ≤ q, с наименьшим p и выведите <code>n = p + q</code>. На второй строке выведите, сколько всего таких пар (p ≤ q).</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
sieve = [True] * (n + 1)
sieve[0] = sieve[1] = False
for i in range(2, int(n ** 0.5) + 1):
    if sieve[i]:
        for j in range(i * i, n + 1, i):
            sieve[j] = False
pairs = [p for p in range(2, n // 2 + 1) if sieve[p] and sieve[n - p]]
print(n, "=", pairs[0], "+", n - pairs[0])
print(len(pairs))`,
      tests: [{ input: "28" }, { input: "100" }, { input: "4", hidden: true }, { input: "100000", hidden: true }],
    },
    {
      id: "x2_5", title: "Гистограмма букв", level: "Средняя",
      statement: `<p>Дана строка. Для каждой буквы, встречающейся в ней (регистр не важен, учитываются только буквы), в алфавитном порядке выведите строку <code>буква: ###</code> — столько решёток, сколько раз встречается буква.</p>`,
      starter: py`
s = input().lower()
`,
      solution: py`
s = input().lower()
cnt = {}
for ch in s:
    if ch.isalpha():
        cnt[ch] = cnt.get(ch, 0) + 1
for ch in sorted(cnt):
    print(f"{ch}: " + "#" * cnt[ch])`,
      tests: [{ input: "Hello, World!" }, { input: "Мама мыла раму" }, { input: "123 !!!", hidden: true }, { input: "aAaBb", hidden: true }],
    },
    {
      id: "x2_6", title: "Цифровой корень с цепочкой", level: "Лёгкая",
      statement: `<p>Дано натуральное число. Пока в числе больше одной цифры, заменяйте его суммой цифр. Выведите всю цепочку через <code> -> </code>, например <code>9875 -> 29 -> 11 -> 2</code>.</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
chain = [n]
while n > 9:
    n = sum(map(int, str(n)))
    chain.append(n)
print(" -> ".join(map(str, chain)))`,
      tests: [{ input: "9875" }, { input: "7" }, { input: "999999999999", hidden: true }, { input: "10", hidden: true }],
    },
    {
      id: "x2_7", title: "Одно число в трёх системах", level: "Средняя",
      statement: `<p>Дано натуральное n. Выведите три строки: <code>2: запись сумма_цифр</code>, <code>8: …</code>, <code>16: …</code> (шестнадцатеричная запись — заглавными буквами, сумма цифр считается по их значениям, A = 10 и т. д.). В последней строке — основание с наибольшей суммой цифр (при равенстве — меньшее).</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
best, best_sum = None, -1
for base, s in ((2, bin(n)[2:]), (8, oct(n)[2:]), (16, hex(n)[2:].upper())):
    total = sum(int(ch, 16) for ch in s)
    print(f"{base}: {s} {total}")
    if total > best_sum:
        best, best_sum = base, total
print(best)`,
      tests: [{ input: "255" }, { input: "100" }, { input: "1", hidden: true }, { input: "65535", hidden: true }],
    },
    {
      id: "x2_8", title: "Лестница из монет", level: "Лёгкая",
      statement: `<p>Из n монет (0 ≤ n ≤ 10¹⁸) строят лестницу: в первом ряду 1 монета, во втором 2, в k-м — k. Сколько рядов получится заполнить полностью и сколько монет останется? Выведите два числа через пробел. Учтите, что n очень большое — простой перебор рядов будет слишком долгим.</p>`,
      hint: `k рядов требуют k·(k+1)/2 монет. Найдите наибольшее k двоичным поиском или через <code>math.isqrt</code>.`,
      starter: py`
n = int(input())
`,
      solution: py`
import math

n = int(input())
k = (math.isqrt(8 * n + 1) - 1) // 2
print(k, n - k * (k + 1) // 2)`,
      tests: [{ input: "8" }, { input: "0" }, { input: "1000000000000000000", hidden: true }, { input: "10", hidden: true }],
    },
  ];

  /* ---------------- Модуль 11. Теория информатики ---------------- */
  T.m11 = [
    {
      id: "x2_1", title: "Информационный объём текста", level: "Средняя",
      statement: `<p>Даны мощность алфавита N (N ≥ 2) и длина текста L. Каждый символ кодируется минимальным одинаковым числом бит i (2ⁱ ≥ N). Выведите i, объём в битах, объём в байтах (округление вверх) и в Кбайтах (1 Кбайт = 1024 байта) с двумя знаками после точки — каждое на отдельной строке.</p>`,
      starter: py`
N, L = map(int, input().split())
`,
      solution: py`
N, L = map(int, input().split())
i = (N - 1).bit_length()
bits = i * L
bytes_ = (bits + 7) // 8
print(i)
print(bits)
print(bytes_)
print(f"{bytes_ / 1024:.2f}")`,
      tests: [{ input: "64 4096" }, { input: "33 100" }, { input: "2 8", hidden: true }, { input: "1000 123456", hidden: true }],
    },
    {
      id: "x2_2", title: "Таблица истинности", level: "Средняя",
      statement: `<p>Дана логическая функция от x, y, z, записанная на Python (<code>and</code>, <code>or</code>, <code>not</code>, <code>==</code>, <code>&lt;=</code> для импликации и т. п.). Выведите заголовок <code>x y z F</code> и 8 строк таблицы истинности (x, y, z перебираются от 000 до 111), значения — 0 или 1 через пробел.</p>`,
      starter: py`
expr = input()
`,
      solution: py`
expr = input()
print("x y z F")
for x in (0, 1):
    for y in (0, 1):
        for z in (0, 1):
            f = int(bool(eval(expr, {"x": x, "y": y, "z": z})))
            print(x, y, z, f)`,
      tests: [{ input: "(x or y) and not z" }, { input: "(x <= y) == z" }, { input: "x and y and z", hidden: true }, { input: "not (x == y) or z", hidden: true }],
    },
    {
      id: "x2_3", title: "Объём растрового изображения", level: "Средняя",
      statement: `<p>Даны ширина и высота изображения в пикселях и число цветов в палитре. Глубина цвета — минимальное i бит, при котором 2ⁱ ≥ числа цветов. Выведите глубину цвета, объём в байтах (округление вверх) и в Кбайтах с двумя знаками после точки — каждое на отдельной строке.</p>`,
      starter: py`
w, h, colors = map(int, input().split())
`,
      solution: py`
w, h, colors = map(int, input().split())
i = (colors - 1).bit_length()
bytes_ = (w * h * i + 7) // 8
print(i)
print(bytes_)
print(f"{bytes_ / 1024:.2f}")`,
      tests: [{ input: "1024 768 256" }, { input: "640 480 16" }, { input: "3 3 2", hidden: true }, { input: "1920 1080 65536", hidden: true }],
    },
    {
      id: "x2_4", title: "Объём звукового файла", level: "Средняя",
      statement: `<p>Даны частота дискретизации (Гц), глубина кодирования (бит), длительность (секунд) и число каналов. Выведите объём файла в байтах (округление вверх) и в Мбайтах (1 Мбайт = 1024 × 1024 байта) с двумя знаками после точки.</p>`,
      starter: py`
rate, depth, sec, ch = map(int, input().split())
`,
      solution: py`
rate, depth, sec, ch = map(int, input().split())
bytes_ = (rate * depth * sec * ch + 7) // 8
print(bytes_)
print(f"{bytes_ / 1024 / 1024:.2f}")`,
      tests: [{ input: "44100 16 60 2" }, { input: "8000 8 10 1" }, { input: "48000 24 180 2", hidden: true }, { input: "11025 4 3 1", hidden: true }],
    },
    {
      id: "x2_5", title: "Время передачи файла", level: "Средняя",
      statement: `<p>Даны размер файла, единица (<code>байт</code>, <code>Кбайт</code>, <code>Мбайт</code> или <code>Гбайт</code>, множитель 1024) и скорость канала в бит/с. Выведите время передачи в секундах с двумя знаками после точки.</p>`,
      starter: py`
size, unit, speed = input().split()
`,
      solution: py`
size, unit, speed = input().split()
mult = {"байт": 1, "Кбайт": 1024, "Мбайт": 1024 ** 2, "Гбайт": 1024 ** 3}[unit]
t = float(size) * mult * 8 / float(speed)
print(f"{t:.2f}")`,
      tests: [{ input: "5 Мбайт 1048576" }, { input: "625 Кбайт 128000" }, { input: "1 Гбайт 100000000", hidden: true }, { input: "1000 байт 8000", hidden: true }],
    },
    {
      id: "x2_6", title: "Прямой, обратный и дополнительный код", level: "Сложная",
      statement: `<p>Дано целое x (−127 ≤ x ≤ 127). Выведите его 8-битный прямой, обратный и дополнительный код — каждый на отдельной строке в виде <code>прямой: 10000101</code>. Для неотрицательных чисел все три кода совпадают. Для отрицательных: прямой — знаковый бит 1 и модуль в остальных 7 битах; обратный — инверсия всех бит, кроме знакового; дополнительный — обратный + 1.</p>`,
      starter: py`
x = int(input())
`,
      solution: py`
x = int(input())
if x >= 0:
    direct = inverse = extra = f"{x:08b}"
else:
    direct = "1" + f"{-x:07b}"
    inverse = "1" + "".join("1" if b == "0" else "0" for b in direct[1:])
    extra = f"{(x + 256):08b}"
print("прямой:", direct)
print("обратный:", inverse)
print("дополнительный:", extra)`,
      tests: [{ input: "-5" }, { input: "37" }, { input: "-127", hidden: true }, { input: "0", hidden: true }, { input: "-1", hidden: true }],
    },
    {
      id: "x2_7", title: "Единицы в двоичной записи выражения", level: "Средняя",
      statement: `<p>Даны натуральные a, b, c. Сколько единиц в двоичной записи числа <code>4^a + 2^b − c</code>? (Такие задания часто встречаются в ЕНТ; Python легко работает с огромными числами.)</p>`,
      starter: py`
a, b, c = map(int, input().split())
`,
      solution: py`
a, b, c = map(int, input().split())
print(bin(4 ** a + 2 ** b - c).count("1"))`,
      tests: [{ input: "3 2 1" }, { input: "2020 2017 15" }, { input: "1 1 1", hidden: true }, { input: "500 1000 1000", hidden: true }],
    },
    {
      id: "x2_8", title: "Число решений логического выражения", level: "Сложная",
      statement: `<p>Первая строка — число переменных n (1 ≤ n ≤ 10), вторая — логическое выражение на Python от переменных <code>x1 … xn</code>. Сколько наборов значений переменных (0/1) делают выражение истинным?</p>`,
      starter: py`
n = int(input())
expr = input()
`,
      solution: py`
from itertools import product

n = int(input())
expr = input()
count = 0
for vals in product((0, 1), repeat=n):
    env = {f"x{i + 1}": v for i, v in enumerate(vals)}
    if eval(expr, env):
        count += 1
print(count)`,
      tests: [{ input: "2\nx1 or x2" }, { input: "4\n(x1 <= x2) and (x2 <= x3) and (x3 <= x4)" }, { input: "3\nx1 and not x1", hidden: true }, { input: "10\nx1 != x10", hidden: true }],
    },
  ];

  /* ---------------- Модуль 12. Практикум по типам задач ---------------- */
  T.m12 = [
    {
      id: "x2_1", title: "Числа с тремя условиями", level: "Средняя",
      statement: `<p>Даны a, b, d. Найдите числа на отрезке [a; b], которые делятся на d, имеют чётную сумму цифр и не оканчиваются на 5. Выведите их количество и наибольшее через пробел (если таких нет — <code>0 -</code>).</p>`,
      starter: py`
a, b, d = map(int, input().split())
`,
      solution: py`
a, b, d = map(int, input().split())
res = [x for x in range(a, b + 1) if x % d == 0 and sum(map(int, str(x))) % 2 == 0 and x % 10 != 5]
print(len(res), res[-1] if res else "-")`,
      tests: [{ input: "1 100 7" }, { input: "1000 9999 13" }, { input: "5 5 5", hidden: true }, { input: "1 1000000 37", hidden: true }],
    },
    {
      id: "x2_2", title: "Пары с условием", level: "Сложная",
      statement: `<p>Первая строка — k, вторая — последовательность целых чисел. Найдите количество пар (i &lt; j), у которых сумма делится на k и хотя бы одно число пары чётное, а также наибольшую сумму среди таких пар. Выведите два числа через пробел (если пар нет — <code>0 0</code>).</p>`,
      starter: py`
k = int(input())
a = list(map(int, input().split()))
`,
      solution: py`
k = int(input())
a = list(map(int, input().split()))
cnt, best = 0, None
for i in range(len(a)):
    for j in range(i + 1, len(a)):
        s = a[i] + a[j]
        if s % k == 0 and (a[i] % 2 == 0 or a[j] % 2 == 0):
            cnt += 1
            best = s if best is None else max(best, s)
print(cnt, best if best is not None else 0)`,
      tests: [{ input: "5\n1 4 6 9 10 15" }, { input: "3\n1 1 1" }, { input: "2\n-2 -4 6", hidden: true }, { input: "7\n7 14 21 28 35 42 49 56", hidden: true }],
    },
    {
      id: "x2_3", title: "Подстрока без повторов", level: "Сложная",
      statement: `<p>Дана строка. Найдите самую длинную подстроку, в которой все символы различны (если таких несколько — первую). Выведите её длину и саму подстроку через пробел.</p>`,
      starter: py`
s = input()
`,
      solution: py`
s = input()
best = ""
left = 0
last = {}
for right, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = right
    if right - left + 1 > len(best):
        best = s[left:right + 1]
print(len(best), best)`,
      tests: [{ input: "abcabcbb" }, { input: "pwwkew" }, { input: "aaaa", hidden: true }, { input: "программирование", hidden: true }],
    },
    {
      id: "x2_4", title: "Самый длинный возрастающий участок", level: "Средняя",
      statement: `<p>Дана последовательность целых чисел. Найдите самый длинный участок подряд идущих элементов, где каждый следующий <b>строго больше</b> предыдущего (при равной длине — первый). Выведите его длину и сумму элементов через пробел.</p>`,
      starter: py`
a = list(map(int, input().split()))
`,
      solution: py`
a = list(map(int, input().split()))
best_len, best_sum = 1, a[0]
cur_len, cur_sum = 1, a[0]
for i in range(1, len(a)):
    if a[i] > a[i - 1]:
        cur_len += 1
        cur_sum += a[i]
    else:
        cur_len, cur_sum = 1, a[i]
    if cur_len > best_len:
        best_len, best_sum = cur_len, cur_sum
print(best_len, best_sum)`,
      tests: [{ input: "1 2 3 1 2 3 4 0" }, { input: "5 4 3" }, { input: "-3 -2 -1 0 0 1", hidden: true }, { input: "7", hidden: true }],
    },
    {
      id: "x2_5", title: "Игра с кучей камней", level: "Сложная",
      statement: `<p>В куче S камней (1 ≤ S &lt; W). Игроки по очереди (первым ходит Петя) либо добавляют 1 камень, либо удваивают кучу. Выигрывает тот, после чьего хода в куче стало W или больше. Дано W (3 ≤ W ≤ 200). Выведите два числа: наименьшее S, при котором Петя выигрывает <b>первым ходом</b>, и наименьшее S, при котором Ваня выигрывает <b>своим первым ходом</b> при любой игре Пети (если такого S нет — 0).</p>`,
      starter: py`
W = int(input())
`,
      solution: py`
W = int(input())

def moves(s):
    return [s + 1, s * 2]

def petya1(s):
    return any(m >= W for m in moves(s))

def vanya1(s):
    return not petya1(s) and all(m < W and petya1(m) for m in moves(s))

p = min(s for s in range(1, W) if petya1(s))
v = [s for s in range(1, W) if vanya1(s)]
print(p, v[0] if v else 0)`,
      tests: [{ input: "29" }, { input: "50" }, { input: "3", hidden: true }, { input: "200", hidden: true }],
    },
    {
      id: "x2_6", title: "Числа по маске", level: "Сложная",
      statement: `<p>Даны маска, d и L. В маске цифры обозначают сами себя, <code>?</code> — ровно одну цифру, <code>*</code> — любую последовательность цифр (в том числе пустую). Найдите все числа от 1 до L, делящиеся на d и подходящие под маску, и выведите их по возрастанию в виде <code>число частное</code>. Если таких нет — <code>НЕТ</code>.</p>`,
      starter: py`
mask, d, L = input().split()
d, L = int(d), int(L)
`,
      solution: py`
import re

mask, d, L = input().split()
d, L = int(d), int(L)
pattern = re.compile(mask.replace("?", r"\d").replace("*", r"\d*"))
found = False
for x in range(d, L + 1, d):
    if pattern.fullmatch(str(x)):
        print(x, x // d)
        found = True
if not found:
    print("НЕТ")`,
      tests: [{ input: "1?2*5 15 100000" }, { input: "12*4 4 5000" }, { input: "9?9 7 10", hidden: true }, { input: "*77 77 100000", hidden: true }],
    },
    {
      id: "x2_7", title: "Ровно четыре делителя", level: "Средняя",
      statement: `<p>Даны a и b (b − a ≤ 5000, b ≤ 10⁶). Найдите все числа на отрезке [a; b], у которых ровно 4 натуральных делителя. Для каждого выведите <code>число наибольший_делитель</code>, где наибольший делитель — наибольший, отличный от самого числа. Если таких нет — <code>НЕТ</code>.</p>`,
      starter: py`
a, b = map(int, input().split())
`,
      solution: py`
a, b = map(int, input().split())
found = False
for x in range(a, b + 1):
    divs = set()
    d = 1
    while d * d <= x:
        if x % d == 0:
            divs.add(d)
            divs.add(x // d)
            if len(divs) > 4:
                break
        d += 1
    if len(divs) == 4:
        print(x, sorted(divs)[-2])
        found = True
if not found:
    print("НЕТ")`,
      tests: [{ input: "1 30" }, { input: "100 120" }, { input: "13 13", hidden: true }, { input: "999000 999100", hidden: true }],
    },
    {
      id: "x2_8", title: "Робот на клетчатом поле", level: "Сложная",
      statement: `<p>Поле n × m (первая строка — n и m), в каждой клетке — число монет (может быть отрицательным — штраф). Робот идёт из левой верхней клетки в правую нижнюю, двигаясь только вправо или вниз, и собирает числа во всех пройденных клетках (включая первую и последнюю). Выведите наибольшую и наименьшую возможную сумму через пробел.</p>`,
      starter: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
`,
      solution: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]

def best(f):
    d = [[0] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            prev = []
            if i > 0:
                prev.append(d[i - 1][j])
            if j > 0:
                prev.append(d[i][j - 1])
            d[i][j] = a[i][j] + (f(prev) if prev else 0)
    return d[n - 1][m - 1]

print(best(max), best(min))`,
      tests: [{ input: "3 3\n1 3 1\n1 5 1\n4 2 1" }, { input: "2 4\n5 -1 2 0\n-3 4 -2 6" }, { input: "1 1\n7", hidden: true }, { input: "4 3\n9 -9 9\n-9 9 -9\n9 -9 9\n-9 9 -9", hidden: true }],
    },
  ];

  for (const [mid, list] of Object.entries(T)) {
    const mod = window.COURSE.modules.find((m) => m.id === mid);
    if (mod) list.forEach((t) => mod.tasks.push(Object.assign({ x2: true, section: "⚡ Отработка 2.0 — повышенный уровень" }, t)));
  }
})();
