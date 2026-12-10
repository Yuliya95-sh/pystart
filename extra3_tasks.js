/* =========================================================
   Easy Python — «Отработка 3.0»: сложные и сверхсложные задачи
   для модулей 3–7 (модули 8–12 — в extra3_tasks_b.js).
   Задачи помечены x3: true — сайт показывает их отдельным блоком «🔥 Отработка 3.0».
   Они не входят в зачёт модуля (бонус), но решаются и проверяются как обычные.
   Ожидаемый вывод тестов сайт вычисляет сам, запуская эталонное решение.
   ========================================================= */
(function () {
  const T = {};

  /* ---------------- Модуль 3. Циклы ---------------- */
  T.m3 = [
    {
      id: "x3_1", title: "Числа Армстронга", level: "Сложная",
      statement: `<p>Число Армстронга равно сумме своих цифр, каждая из которых возведена в степень, равную количеству цифр числа. Например, <code>153 = 1³ + 5³ + 3³</code>.</p>
<p>Даны числа a и b (0 ≤ a ≤ b ≤ 100000) в одной строке. Выведите в одной строке через пробел все числа Армстронга на отрезке [a; b] (если таких нет — слово <code>нет</code>), а затем строку <code>Всего: K</code>.</p>`,
      hint: `Количество цифр — <code>len(str(n))</code>. Цифры удобно получать циклом <code>while x > 0</code>: последняя цифра <code>x % 10</code>, затем <code>x //= 10</code>.`,
      starter: py`
a, b = map(int, input().split())
`,
      solution: py`
a, b = map(int, input().split())
cnt = 0
line = ""
for n in range(a, b + 1):
    k = len(str(n))
    s = 0
    x = n
    while x > 0:
        s += (x % 10) ** k
        x //= 10
    if s == n:
        line += str(n) + " "
        cnt += 1
print(line.strip() if cnt else "нет")
print("Всего:", cnt)`,
      tests: [{ input: "1 1000" }, { input: "10 99" }, { input: "100 999", hidden: true }, { input: "0 100000", hidden: true }],
    },
    {
      id: "x3_2", title: "Рамка с диагоналями", level: "Сложная",
      statement: `<p>Дано n (3 ≤ n ≤ 20). Нарисуйте квадрат n × n: клетки на краю квадрата — <code>#</code>, остальные клетки на главной или побочной диагонали — <code>*</code>, все прочие — <code>.</code>. Символы в строке выводятся без пробелов.</p>
<p>После рисунка выведите строку <code>Звёздочек: K</code>.</p>`,
      hint: `Клетка (i, j) с нуля: край — <code>i == 0 or j == 0 or i == n - 1 or j == n - 1</code>; главная диагональ — <code>i == j</code>; побочная — <code>i + j == n - 1</code>. Проверяйте сначала край.`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
stars = 0
for i in range(n):
    row = ""
    for j in range(n):
        if i == 0 or j == 0 or i == n - 1 or j == n - 1:
            row += "#"
        elif i == j or i + j == n - 1:
            row += "*"
            stars += 1
        else:
            row += "."
    print(row)
print("Звёздочек:", stars)`,
      tests: [{ input: "5" }, { input: "6" }, { input: "3", hidden: true }, { input: "11", hidden: true }],
    },
    {
      id: "x3_3", title: "НОД и НОК последовательности", level: "Сложная",
      statement: `<p>В первой строке n (1 ≤ n ≤ 20), далее n строк — натуральные числа до 10⁶. Найдите наибольший общий делитель и наименьшее общее кратное всех чисел. Выведите <code>НОД: g</code> и <code>НОК: l</code>.</p>
<p>Используйте алгоритм Евклида в цикле, без <code>math.gcd</code>.</p>`,
      hint: `НОД двух чисел: <code>while b: a, b = b, a % b</code>. НОД нескольких чисел считается по очереди: g = НОД(g, x). НОК двух чисел: <code>a * b // НОД(a, b)</code> — и тоже по очереди.`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
g = 0
l = 1
for _ in range(n):
    x = int(input())
    a, b = g, x
    while b:
        a, b = b, a % b
    g = a
    a, b = l, x
    while b:
        a, b = b, a % b
    l = l * x // a
print("НОД:", g)
print("НОК:", l)`,
      tests: [{ input: "3\n12\n18\n30" }, { input: "2\n7\n13" }, { input: "1\n100", hidden: true }, { input: "5\n4\n6\n8\n10\n12", hidden: true }, { input: "4\n1000000\n999999\n17\n2", hidden: true }],
    },
    {
      id: "x3_4", title: "Счастливые билеты", level: "Сверхсложная",
      statement: `<p>Билет — строка из 2k цифр (ведущие нули разрешены). Билет счастливый, если сумма первых k цифр равна сумме последних k цифр. Дано k (1 ≤ k ≤ 6).</p>
<p>Выведите <code>Счастливых билетов: N</code>, а затем <code>Самая частая сумма половины: s, способов: c</code> — сумма цифр k-значной половины, которая получается наибольшим числом способов (при равенстве — меньшая сумма), и это число способов.</p>
<p>Перебор всех 10<sup>2k</sup> билетов слишком медленный: при k = 6 это триллион вариантов.</p>`,
      hint: `Посчитайте, сколькими способами k цифр дают сумму s: <code>ways[s]</code>. Начните с одной цифры (по 1 способу для s = 0…9) и k − 1 раз «добавляйте цифру»: new[s + d] += ways[s] для d от 0 до 9. Тогда ответ — сумма <code>ways[s] ** 2</code> по всем s.`,
      starter: py`
k = int(input())
`,
      solution: py`
k = int(input())
ways = [1]
for _ in range(k):
    new = [0] * (len(ways) + 9)
    for s in range(len(ways)):
        for d in range(10):
            new[s + d] += ways[s]
    ways = new
total = 0
best = 0
for s in range(len(ways)):
    total += ways[s] ** 2
    if ways[s] > ways[best]:
        best = s
print("Счастливых билетов:", total)
print(f"Самая частая сумма половины: {best}, способов: {ways[best]}")`,
      tests: [{ input: "1" }, { input: "3" }, { input: "2", hidden: true }, { input: "6", hidden: true }],
    },
    {
      id: "x3_5", title: "Треугольник Паскаля по центру", level: "Сверхсложная",
      statement: `<p>Дано n (1 ≤ n ≤ 15). Выведите n строк треугольника Паскаля: в строке r (с нуля) — числа C(r, 0), C(r, 1), …, C(r, r) через один пробел.</p>
<p>Каждую строку выровняйте по центру относительно ширины <b>последней</b> строки W: перед строкой длины L поставьте <code>(W − L) // 2</code> пробелов. Пробелы в конце строк не важны. Списки не нужны: соседние числа строки связаны формулой.</p>`,
      hint: `В строке r: C(r, 0) = 1, а дальше <code>c = c * (r - k) // (k + 1)</code>. Сначала соберите последнюю строку, чтобы узнать W, — или вычислите её отдельным циклом.`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())

def row(r):
    c = 1
    s = "1"
    for k in range(r):
        c = c * (r - k) // (k + 1)
        s += " " + str(c)
    return s

W = len(row(n - 1))
for r in range(n):
    s = row(r)
    print(" " * ((W - len(s)) // 2) + s)`,
      tests: [{ input: "5" }, { input: "7" }, { input: "1", hidden: true }, { input: "15", hidden: true }],
    },
    {
      id: "x3_6", title: "Ряд Фарея", level: "Сверхсложная",
      statement: `<p>Ряд Фарея порядка n — все несократимые дроби a/b с 0 ≤ a/b ≤ 1 и 1 ≤ b ≤ n, упорядоченные по возрастанию. Например, для n = 3: <code>0/1 1/3 1/2 2/3 1/1</code>.</p>
<p>Дано n (1 ≤ n ≤ 12). Выведите ряд в одной строке через пробел, затем <code>Всего: K</code>.</p>`,
      hint: `Есть красивое свойство: если a/b и c/d — две соседние дроби ряда, то следующая равна <code>(k·c − a)/(k·d − b)</code>, где <code>k = (n + b) // d</code>. Начинайте с 0/1 и 1/n. Можно решить и перебором всех дробей с проверкой НОД и сортировкой.`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
a, b, c, d = 0, 1, 1, n
line = "0/1"
cnt = 1
while c <= n:
    k = (n + b) // d
    a, b, c, d = c, d, k * c - a, k * d - b
    line += f" {a}/{b}"
    cnt += 1
print(line)
print("Всего:", cnt)`,
      tests: [{ input: "3" }, { input: "5" }, { input: "1", hidden: true }, { input: "12", hidden: true }],
    },
  ];

  /* ---------------- Модуль 4. Строки ---------------- */
  T.m4 = [
    {
      id: "x3_1", title: "Сжатие RLE туда и обратно", level: "Сложная",
      statement: `<p>В первой строке команда <code>zip</code> или <code>unzip</code>, во второй — строка.</p>
<ul><li><code>zip</code>: строка из букв; каждую группу одинаковых подряд идущих символов замените символом и длиной группы, длину 1 не пишите: <code>aaabccdddd → a3bc2d4</code>.</li>
<li><code>unzip</code>: обратное преобразование; число после символа может быть многозначным: <code>x12y → xxxxxxxxxxxxy</code>.</li></ul>
<p>Выведите результат, а на второй строке <code>Длина: X -> Y</code> — длины исходной строки и результата.</p>`,
      hint: `Для zip удобно два индекса: i — начало группы, j бежит вперёд, пока <code>s[j] == s[i]</code>. Для unzip: взяли символ, затем собираем подряд идущие цифры (<code>isdigit()</code>) в число.`,
      starter: py`
cmd = input()
s = input()
`,
      solution: py`
cmd = input().strip()
s = input().strip()
res = ""
i = 0
if cmd == "zip":
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        res += s[i] + (str(j - i) if j - i > 1 else "")
        i = j
else:
    while i < len(s):
        ch = s[i]
        i += 1
        num = ""
        while i < len(s) and s[i].isdigit():
            num += s[i]
            i += 1
        res += ch * (int(num) if num else 1)
print(res)
print("Длина:", len(s), "->", len(res))`,
      tests: [{ input: "zip\naaabccdddd" }, { input: "unzip\na12b3c" }, { input: "zip\nabc", hidden: true }, { input: "unzip\nx", hidden: true }, { input: "zip\nzzzzzzzzzzzzqq", hidden: true }],
    },
    {
      id: "x3_2", title: "Взлом шифра Цезаря", level: "Сложная",
      statement: `<p>Алфавит — 32 строчные русские буквы без «ё»: <code>абвгдежзийклмнопрстуфхцчшщъыьэюя</code>. При шифровании каждая буква сдвигается на k позиций вперёд по кругу, остальные символы не меняются.</p>
<p>В первой строке — зашифрованный текст, во второй — слово, которое точно есть в исходном тексте. Найдите <b>наименьший</b> сдвиг k (0 ≤ k ≤ 31), при котором расшифрованный текст содержит это слово (как подстроку). Выведите <code>Сдвиг: k</code> и расшифрованный текст. Если такого сдвига нет — <code>Не найдено</code>.</p>`,
      hint: `Расшифровка буквы: <code>A[(A.index(c) - k) % 32]</code>. Переберите k от 0 до 31 и остановитесь на первом подходящем.`,
      starter: py`
A = "абвгдежзийклмнопрстуфхцчшщъыьэюя"
text = input()
word = input()
`,
      solution: py`
A = "абвгдежзийклмнопрстуфхцчшщъыьэюя"
text = input()
word = input().strip()
found = False
for k in range(32):
    plain = ""
    for c in text:
        plain += A[(A.index(c) - k) % 32] if c in A else c
    if word in plain:
        print("Сдвиг:", k)
        print(plain)
        found = True
        break
if not found:
    print("Не найдено")`,
      tests: [{ input: "тулеих плу, нгн зиог?\nмир" }, { input: "щъшнъкццтъшмкчтп чк щтьшчп\nпитоне" }, { input: "чзуп хджяпю кдвйн бжкнлясы\nцезаря", hidden: true }, { input: "абв где\nкот", hidden: true }, { input: "кот спит\nкот", hidden: true }],
    },
    {
      id: "x3_3", title: "Самая длинная общая подстрока", level: "Сложная",
      statement: `<p>Даны две строки (до 60 символов каждая). Найдите самую длинную строку, которая является подстрокой (непрерывным куском) обеих. Если таких несколько — ту, что раньше всех начинается в первой строке.</p>
<p>Выведите эту подстроку и строку <code>Длина: L</code>. Если общих символов нет — выведите <code>нет</code> и <code>Длина: 0</code>.</p>`,
      hint: `Перебирайте начало i в первой строке и удлиняйте кусок <code>a[i:j]</code>, пока он входит в b (<code>in</code>). Запоминайте кусок, только если он строго длиннее найденного.`,
      starter: py`
a = input()
b = input()
`,
      solution: py`
a = input()
b = input()
best = ""
for i in range(len(a)):
    j = i + len(best) + 1
    while j <= len(a) and a[i:j] in b:
        best = a[i:j]
        j += 1
print(best if best else "нет")
print("Длина:", len(best))`,
      tests: [{ input: "программирование\nграмматика" }, { input: "abcdxyz\nxyzabcd" }, { input: "кот\nпёс", hidden: true }, { input: "aaaa\naa", hidden: true }, { input: "the quick brown fox\nquick brown cow", hidden: true }],
    },
    {
      id: "x3_4", title: "Римские числа туда и обратно", level: "Сверхсложная",
      statement: `<p>В первой строке n, далее n строк. В каждой строке — либо арабское число, либо римское (буквы <code>IVXLCDM</code>).</p>
<ul><li>Арабское число от 1 до 3999 переведите в римское, иначе выведите <code>Ошибка</code>.</li>
<li>Римское переведите в арабское, но только если оно записано <b>правильно</b> (в единственно верной форме: <code>IV</code>, а не <code>IIII</code>; <code>XC</code>, а не <code>LXL</code>). Неправильную запись и любые другие символы — <code>Ошибка</code>.</li></ul>`,
      hint: `Проверить правильность проще всего так: переведите римское число в арабское «наивно» (меньшая цифра перед большей вычитается), затем обратно в римское — и сравните со входной строкой.`,
      starter: py`
n = int(input())
`,
      solution: py`
VALS = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
        (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
D = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}


def to_roman(x):
    s = ""
    for v, r in VALS:
        while x >= v:
            s += r
            x -= v
    return s


def from_roman(s):
    total = 0
    for i in range(len(s)):
        v = D[s[i]]
        if i + 1 < len(s) and D[s[i + 1]] > v:
            total -= v
        else:
            total += v
    return total


n = int(input())
for _ in range(n):
    s = input().strip()
    if s.isdigit():
        x = int(s)
        print(to_roman(x) if 1 <= x <= 3999 else "Ошибка")
    elif s and all(c in D for c in s):
        x = from_roman(s)
        print(x if 1 <= x <= 3999 and to_roman(x) == s else "Ошибка")
    else:
        print("Ошибка")`,
      tests: [{ input: "4\n1994\nMCMXCIV\nIIII\n0" }, { input: "3\n3999\nXLII\nIC" }, { input: "5\nMMXXVI\n4000\nVX\nabc\n1", hidden: true }, { input: "4\nCDXLIV\nDCCC\nMMMM\nXCIX", hidden: true }],
    },
    {
      id: "x3_5", title: "Число прописью", level: "Сверхсложная",
      statement: `<p>Дано целое n (0 ≤ n ≤ 999999). Запишите его словами по-русски, слова — через один пробел, без «и» и запятых.</p>
<p>Обратите внимание на тысячи: <code>одна тысяча</code>, <code>две тысячи</code>, <code>пять тысяч</code>, <code>двадцать одна тысяча</code>, <code>одиннадцать тысяч</code>. Ноль — <code>ноль</code>.</p>
<p>Пример: 345678 → <code>триста сорок пять тысяч шестьсот семьдесят восемь</code>.</p>`,
      hint: `Напишите функцию для числа от 1 до 999 (сотни, затем десятки, причём 10–19 — отдельные слова) с параметром «женский род» для единиц (одна/две). Форма слова «тысяча» зависит от последних двух цифр числа тысяч: 11–19 → «тысяч», иначе по последней цифре: 1 → «тысяча», 2–4 → «тысячи», остальное → «тысяч».`,
      starter: py`
n = int(input())
`,
      solution: py`
ONES_M = ["", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"]
ONES_F = ["", "одна", "две", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"]
TEENS = ["десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать",
         "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать"]
TENS = ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"]
HUND = ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"]


def three(x, fem):
    w = []
    if x // 100:
        w.append(HUND[x // 100])
    t = x % 100
    if 10 <= t <= 19:
        w.append(TEENS[t - 10])
    else:
        if t // 10:
            w.append(TENS[t // 10])
        if t % 10:
            w.append((ONES_F if fem else ONES_M)[t % 10])
    return w


def form(x):
    x %= 100
    if 11 <= x <= 19:
        return "тысяч"
    if x % 10 == 1:
        return "тысяча"
    if 2 <= x % 10 <= 4:
        return "тысячи"
    return "тысяч"


n = int(input())
if n == 0:
    print("ноль")
else:
    words = []
    th = n // 1000
    if th:
        words += three(th, True) + [form(th)]
    words += three(n % 1000, False)
    print(" ".join(words))`,
      tests: [{ input: "345678" }, { input: "2002" }, { input: "0", hidden: true }, { input: "21000", hidden: true }, { input: "111111", hidden: true }, { input: "999999", hidden: true }, { input: "12", hidden: true }],
    },
    {
      id: "x3_6", title: "Минимальное окно", level: "Сверхсложная",
      statement: `<p>Даны строка s (до 300 символов) и строка t. Найдите самую короткую подстроку s, которая содержит все символы t с учётом количества (если в t две буквы «а», в окне их должно быть не меньше двух). Если коротких окон несколько — самое левое.</p>
<p>Выведите окно и <code>Длина: L</code>. Если подходящего окна нет — <code>нет</code>.</p>`,
      hint: `Метод двух указателей: правый конец j расширяет окно, пока в нём не хватает символов; как только хватает — двигайте левый конец i, пока окно остаётся подходящим, и обновляйте ответ. Счётчики удобно хранить в словаре.`,
      starter: py`
s = input()
t = input()
`,
      solution: py`
s = input()
t = input()
need = {}
for c in t:
    need[c] = need.get(c, 0) + 1
missing = len(t)
have = {}
best = None
i = 0
for j in range(len(s)):
    c = s[j]
    have[c] = have.get(c, 0) + 1
    if c in need and have[c] <= need[c]:
        missing -= 1
    while missing == 0:
        if best is None or j - i + 1 < best[1] - best[0]:
            best = (i, j + 1)
        d = s[i]
        have[d] -= 1
        if d in need and have[d] < need[d]:
            missing += 1
        i += 1
if best is None:
    print("нет")
else:
    print(s[best[0]:best[1]])
    print("Длина:", best[1] - best[0])`,
      tests: [{ input: "ADOBECODEBANC\nABC" }, { input: "мама мыла раму\nмм" }, { input: "abc\nabcd", hidden: true }, { input: "aaaaab\nab", hidden: true }, { input: "xyzzyx\nzz", hidden: true }],
    },
  ];

  /* ---------------- Модуль 5. Списки и матрицы ---------------- */
  T.m5 = [
    {
      id: "x3_1", title: "Обход зигзагом по диагоналям", level: "Сложная",
      statement: `<p>Дана матрица n × m (в первой строке n и m, далее n строк по m чисел). Выведите её элементы в одну строку в порядке «зигзага по диагоналям» (как в формате JPEG):</p>
<p>диагонали нумеруются d = i + j = 0, 1, 2, …; на чётной диагонали идём <b>снизу вверх</b> (i убывает), на нечётной — <b>сверху вниз</b> (i растёт).</p>
<p>Например, для матрицы 3 × 3 с числами 1…9 по строкам: <code>1 2 4 7 5 3 6 8 9</code>.</p>`,
      hint: `Для диагонали d подходят строки i от <code>max(0, d - m + 1)</code> до <code>min(d, n - 1)</code>, столбец j = d − i. Соберите их, а для чётных d разверните порядок.`,
      starter: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
`,
      solution: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
res = []
for d in range(n + m - 1):
    rows = list(range(max(0, d - m + 1), min(d, n - 1) + 1))
    if d % 2 == 0:
        rows.reverse()
    for i in rows:
        res.append(a[i][d - i])
print(*res)`,
      tests: [{ input: "3 3\n1 2 3\n4 5 6\n7 8 9" }, { input: "2 4\n1 2 3 4\n5 6 7 8" }, { input: "1 1\n42", hidden: true }, { input: "4 2\n1 2\n3 4\n5 6\n7 8", hidden: true }],
    },
    {
      id: "x3_2", title: "Сумма в прямоугольнике", level: "Сложная",
      statement: `<p>Дана матрица n × m (n, m ≤ 50), затем число запросов q и q строк <code>r1 c1 r2 c2</code> (нумерация с 1, r1 ≤ r2, c1 ≤ c2). Для каждого запроса выведите сумму элементов прямоугольника с углами (r1, c1) и (r2, c2) включительно.</p>
<p>Запросов может быть много, поэтому постарайтесь отвечать на каждый за O(1) с помощью <b>префиксных сумм</b>.</p>`,
      hint: `Постройте P размера (n+1) × (m+1): <code>P[i][j] = a[i-1][j-1] + P[i-1][j] + P[i][j-1] - P[i-1][j-1]</code>. Тогда сумма прямоугольника = <code>P[r2][c2] - P[r1-1][c2] - P[r2][c1-1] + P[r1-1][c1-1]</code>.`,
      starter: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
q = int(input())
`,
      solution: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
P = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    for j in range(1, m + 1):
        P[i][j] = a[i - 1][j - 1] + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1]
q = int(input())
for _ in range(q):
    r1, c1, r2, c2 = map(int, input().split())
    print(P[r2][c2] - P[r1 - 1][c2] - P[r2][c1 - 1] + P[r1 - 1][c1 - 1])`,
      tests: [{ input: "3 3\n1 2 3\n4 5 6\n7 8 9\n3\n1 1 3 3\n2 2 3 3\n1 2 1 3" }, { input: "2 3\n-1 5 0\n2 -3 4\n2\n1 1 2 1\n1 1 2 3" }, { input: "1 1\n7\n1\n1 1 1 1", hidden: true }, { input: "3 4\n1 1 1 1\n2 2 2 2\n3 3 3 3\n4\n1 1 1 4\n3 1 3 4\n1 2 3 3\n2 4 3 4", hidden: true }],
    },
    {
      id: "x3_3", title: "Слияние отрезков", level: "Сложная",
      statement: `<p>В первой строке n, далее n строк <code>l r</code> (l ≤ r, целые). Объедините пересекающиеся и касающиеся отрезки (например, [1; 3] и [3; 5] дают [1; 5]).</p>
<p>Выведите итоговые отрезки по возрастанию левого конца, по одному в строке <code>l r</code>, а затем <code>Покрыто: S</code> — сумму длин (r − l) итоговых отрезков.</p>`,
      hint: `Отсортируйте отрезки по левому концу. Идите по ним, держа «текущий» отрезок: если следующий начинается не правее его конца — расширяйте конец через <code>max</code>, иначе сохраняйте текущий и начинайте новый.`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
seg = sorted(tuple(map(int, input().split())) for _ in range(n))
merged = []
for l, r in seg:
    if merged and l <= merged[-1][1]:
        merged[-1][1] = max(merged[-1][1], r)
    else:
        merged.append([l, r])
for l, r in merged:
    print(l, r)
print("Покрыто:", sum(r - l for l, r in merged))`,
      tests: [{ input: "4\n1 3\n8 10\n2 6\n15 18" }, { input: "3\n1 3\n3 5\n5 5" }, { input: "1\n-5 5", hidden: true }, { input: "5\n10 20\n1 2\n3 4\n2 3\n19 25", hidden: true }],
    },
    {
      id: "x3_4", title: "Поворот слоёв матрицы", level: "Сверхсложная",
      statement: `<p>Дана матрица n × m и число k (в первой строке <code>n m k</code>, далее n строк по m чисел). Матрица состоит из «слоёв» — колец от края к центру. Поверните <b>каждый</b> слой по часовой стрелке на k позиций: каждый элемент сдвигается вдоль своего кольца на k шагов.</p>
<p>Выведите получившуюся матрицу (числа в строке через пробел). Слой может быть и вырожденным — одной строкой или одним столбцом в центре.</p>`,
      hint: `Для каждого слоя составьте список координат кольца по часовой стрелке: верхняя строка слева направо, правый столбец вниз, нижняя строка справа налево, левый столбец вверх (аккуратно с вырожденными слоями). Элемент с позиции p переходит на позицию (p + k) % L.`,
      starter: py`
n, m, k = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
`,
      solution: py`
n, m, k = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
res = [row[:] for row in a]
t, l, b, r = 0, 0, n - 1, m - 1
while t <= b and l <= r:
    cs = [(t, j) for j in range(l, r + 1)]
    cs += [(i, r) for i in range(t + 1, b + 1)]
    if t < b:
        cs += [(b, j) for j in range(r - 1, l - 1, -1)]
    if l < r:
        cs += [(i, l) for i in range(b - 1, t, -1)]
    L = len(cs)
    for p in range(L):
        i, j = cs[(p + k) % L]
        res[i][j] = a[cs[p][0]][cs[p][1]]
    t, l, b, r = t + 1, l + 1, b - 1, r - 1
for row in res:
    print(*row)`,
      tests: [{ input: "3 3 1\n1 2 3\n4 5 6\n7 8 9" }, { input: "4 4 2\n1 2 3 4\n5 6 7 8\n9 10 11 12\n13 14 15 16" }, { input: "3 4 5\n1 2 3 4\n5 6 7 8\n9 10 11 12", hidden: true }, { input: "1 5 2\n1 2 3 4 5", hidden: true }, { input: "5 3 7\n1 2 3\n4 5 6\n7 8 9\n10 11 12\n13 14 15", hidden: true }],
    },
    {
      id: "x3_5", title: "Лабиринт: кратчайшие пути", level: "Сверхсложная",
      statement: `<p>Дан лабиринт n × m (в первой строке n и m, далее n строк из символов): <code>.</code> — проход, <code>#</code> — стена, <code>S</code> — старт, <code>E</code> — выход. Ходить можно на соседнюю клетку вверх, вниз, влево или вправо.</p>
<p>Выведите <code>Длина: L</code> — наименьшее число шагов от S до E и <code>Путей: P</code> — сколько существует различных кратчайших путей. Если выход недостижим — одну строку <code>Длина: -1</code>.</p>`,
      hint: `Поиск в ширину (очередь): dist[клетка] — расстояние от S, cnt[клетка] — число кратчайших путей до неё. Когда из клетки u приходите в соседа v: если v ещё не посещена — dist[v] = dist[u] + 1, cnt[v] = cnt[u]; если dist[v] == dist[u] + 1 — cnt[v] += cnt[u].`,
      starter: py`
n, m = map(int, input().split())
g = [input() for _ in range(n)]
`,
      solution: py`
from collections import deque
n, m = map(int, input().split())
g = [input() for _ in range(n)]
for i in range(n):
    for j in range(m):
        if g[i][j] == "S":
            s = (i, j)
        if g[i][j] == "E":
            e = (i, j)
dist = {s: 0}
cnt = {s: 1}
q = deque([s])
while q:
    i, j = q.popleft()
    for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        v = (i + di, j + dj)
        if 0 <= v[0] < n and 0 <= v[1] < m and g[v[0]][v[1]] != "#":
            if v not in dist:
                dist[v] = dist[(i, j)] + 1
                cnt[v] = cnt[(i, j)]
                q.append(v)
            elif dist[v] == dist[(i, j)] + 1:
                cnt[v] += cnt[(i, j)]
if e in dist:
    print("Длина:", dist[e])
    print("Путей:", cnt[e])
else:
    print("Длина: -1")`,
      tests: [{ input: "3 3\nS..\n...\n..E" }, { input: "3 5\nS.#..\n.##.#\n....E" }, { input: "2 2\nS#\n#E", hidden: true }, { input: "4 6\nS.....\n.#.##.\n.#....\n...#.E", hidden: true }, { input: "1 4\nSE..", hidden: true }],
    },
    {
      id: "x3_6", title: "Возрастающие подпоследовательности", level: "Сверхсложная",
      statement: `<p>Дана последовательность из n чисел (n ≤ 200) в одной строке. Подпоследовательность получается вычёркиванием некоторых чисел. Найдите длину самой длинной <b>строго возрастающей</b> подпоследовательности и количество таких подпоследовательностей наибольшей длины (подпоследовательности различаются набором позиций).</p>
<p>Выведите <code>Длина: L</code> и <code>Количество: C</code>.</p>`,
      hint: `Динамика: len[i] — длина самой длинной возрастающей подпоследовательности, заканчивающейся на i-м числе, cnt[i] — сколько их. Для каждого j &lt; i с a[j] &lt; a[i]: если len[j] + 1 больше len[i] — обновите обе величины, если равно — прибавьте cnt[j] к cnt[i].`,
      starter: py`
a = list(map(int, input().split()))
`,
      solution: py`
a = list(map(int, input().split()))
n = len(a)
ln = [1] * n
cnt = [1] * n
for i in range(n):
    for j in range(i):
        if a[j] < a[i]:
            if ln[j] + 1 > ln[i]:
                ln[i] = ln[j] + 1
                cnt[i] = cnt[j]
            elif ln[j] + 1 == ln[i]:
                cnt[i] += cnt[j]
L = max(ln)
print("Длина:", L)
print("Количество:", sum(c for l, c in zip(ln, cnt) if l == L))`,
      tests: [{ input: "1 3 5 4 7" }, { input: "2 2 2 2" }, { input: "5 4 3 2 1", hidden: true }, { input: "3 1 2 1 8 5 6 4 7 9 2", hidden: true }, { input: "1 2 1 2 1 2 1 2 1 2 1 2", hidden: true }],
    },
  ];

  /* ---------------- Модуль 6. Функции и рекурсия ---------------- */
  T.m6 = [
    {
      id: "x3_1", title: "Быстрое возведение в степень", level: "Сложная",
      statement: `<p>В первой строке q, далее q строк <code>a n m</code> (0 ≤ a ≤ 10⁹, 0 ≤ n ≤ 10¹⁸, 1 ≤ m ≤ 10⁹). Для каждой строки выведите <code>aⁿ mod m</code>.</p>
<p>Напишите <b>рекурсивную</b> функцию <code>power(a, n, m)</code> без встроенного <code>pow</code> и оператора <code>**</code> для больших степеней: при n до 10¹⁸ простой цикл не успеет.</p>`,
      hint: `Если n чётное: aⁿ = (a^(n/2))². Если нечётное: aⁿ = a · aⁿ⁻¹. Каждое действие берите по модулю m. Глубина рекурсии — всего около 2·log₂n. Не забудьте: при m = 1 ответ всегда 0.`,
      starter: py`
def power(a, n, m):
    pass

q = int(input())
`,
      solution: py`
def power(a, n, m):
    if n == 0:
        return 1 % m
    if n % 2 == 0:
        h = power(a, n // 2, m)
        return h * h % m
    return a % m * power(a, n - 1, m) % m


q = int(input())
for _ in range(q):
    a, n, m = map(int, input().split())
    print(power(a, n, m))`,
      tests: [{ input: "3\n2 10 1000\n3 0 7\n5 3 13" }, { input: "2\n2 1000000000000000000 1000000007\n7 123456789 1" }, { input: "2\n0 0 5\n0 5 5", hidden: true }, { input: "3\n123456789 987654321987654321 999999937\n10 18 1000000000\n2 62 1000000000000", hidden: true }],
    },
    {
      id: "x3_2", title: "Вложенный список", level: "Сложная",
      statement: `<p>Дана одна строка — список Python с целыми числами и вложенными списками, например <code>[1, [2, [3, 4]], [], 5]</code>. Напишите рекурсивные функции и выведите:</p>
<ul><li><code>Сумма: S</code> — сумма всех чисел на любом уровне;</li>
<li><code>Чисел: K</code> — сколько всего чисел;</li>
<li><code>Глубина: D</code> — максимальная глубина вложенности (у <code>[]</code> и <code>[1, 2]</code> глубина 1, у <code>[1, [2]]</code> — 2).</li></ul>`,
      hint: `Превратить строку в список можно через <code>eval(input())</code>. Проверка «элемент — список»: <code>isinstance(x, list)</code>. Глубина списка = 1 + максимум глубин вложенных списков (0, если вложенных нет).`,
      starter: py`
data = eval(input())
`,
      solution: py`
def total(a):
    return sum(total(x) if isinstance(x, list) else x for x in a)


def count(a):
    return sum(count(x) if isinstance(x, list) else 1 for x in a)


def depth(a):
    return 1 + max([depth(x) for x in a if isinstance(x, list)], default=0)


data = eval(input())
print("Сумма:", total(data))
print("Чисел:", count(data))
print("Глубина:", depth(data))`,
      tests: [{ input: "[1, [2, [3, 4]], [], 5]" }, { input: "[]" }, { input: "[[[[[7]]]], -7, [1, 2, 3]]", hidden: true }, { input: "[1, 2, 3, 4, 5]", hidden: true }, { input: "[[], [[]], [[], [[], [10]]]]", hidden: true }],
    },
    {
      id: "x3_3", title: "Правильные скобочные последовательности", level: "Сложная",
      statement: `<p>Дано n (1 ≤ n ≤ 6). Выведите все правильные скобочные последовательности из n пар круглых скобок в лексикографическом порядке (считаем, что <code>(</code> меньше <code>)</code>), по одной в строке, а затем <code>Всего: K</code>.</p>`,
      hint: `Рекурсия gen(s, open, close): открывающую скобку можно добавить, если open &lt; n; закрывающую — если close &lt; open. Если сначала пробовать «(», а потом «)», последовательности получатся сразу в нужном порядке.`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
res = []


def gen(s, op, cl):
    if len(s) == 2 * n:
        res.append(s)
        return
    if op < n:
        gen(s + "(", op + 1, cl)
    if cl < op:
        gen(s + ")", op, cl + 1)


gen("", 0, 0)
print("\n".join(res))
print("Всего:", len(res))`,
      tests: [{ input: "2" }, { input: "3" }, { input: "1", hidden: true }, { input: "6", hidden: true }],
    },
    {
      id: "x3_4", title: "Расставь знаки", level: "Сверхсложная",
      statement: `<p>Выпишите подряд цифры от 1 до n (2 ≤ n ≤ 9). Между соседними цифрами можно поставить <code>+</code>, <code>-</code> или ничего (тогда цифры склеиваются в многозначное число). Найдите все выражения, значение которых равно S.</p>
<p>Во входе одна строка <code>n S</code>. Выведите подходящие выражения без пробелов, отсортированные как строки (обычная сортировка Python), а затем <code>Всего: K</code>. Например, <code>123-45-67+89</code> = 100.</p>`,
      hint: `Рекурсивно перебирайте, что поставить после очередной цифры: три варианта на каждый из n − 1 промежутков, всего 3ⁿ⁻¹ выражений. Значение готового выражения можно посчитать через <code>eval</code> — или вести сумму прямо в рекурсии.`,
      starter: py`
n, S = map(int, input().split())
`,
      solution: py`
n, S = map(int, input().split())
found = []


def go(i, expr):
    if i > n:
        if eval(expr) == S:
            found.append(expr)
        return
    for op in ("+", "-", ""):
        go(i + 1, expr + op + str(i))


go(2, "1")
for e in sorted(found):
    print(e)
print("Всего:", len(found))`,
      tests: [{ input: "9 100" }, { input: "4 10" }, { input: "3 0", hidden: true }, { input: "5 1000", hidden: true }, { input: "7 28", hidden: true }],
    },
    {
      id: "x3_5", title: "Ходы конём", level: "Сверхсложная",
      statement: `<p>Шахматный конь стоит на поле доски 8 × 8. Во входе одна строка: начальное поле, конечное поле (в шахматной записи, например <code>a1 h8</code>) и число k (0 ≤ k ≤ 12).</p>
<p>Выведите <code>Путей: P</code> — сколькими различными последовательностями ровно из k ходов конь может прийти с начального поля на конечное (выходить за доску нельзя, поля можно посещать повторно), и <code>Минимум ходов: M</code> — наименьшее число ходов между полями.</p>`,
      hint: `Рекурсия ways(x, y, k) = сумма ways по всем 8 ходам коня из (x, y) с k − 1; при k = 0 ответ 1, если стоим на цели. Без запоминания (<code>functools.lru_cache</code> или словарь) при k = 12 счёт будет очень долгим. Минимум ходов — поиск в ширину или наименьшее k, при котором путей больше нуля.`,
      starter: py`
a, b, k = input().split()
k = int(k)
`,
      solution: py`
from functools import lru_cache
from collections import deque

a, b, k = input().split()
k = int(k)
sx, sy = ord(a[0]) - 97, int(a[1]) - 1
tx, ty = ord(b[0]) - 97, int(b[1]) - 1
MOVES = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]


@lru_cache(None)
def ways(x, y, k):
    if k == 0:
        return 1 if (x, y) == (tx, ty) else 0
    total = 0
    for dx, dy in MOVES:
        nx, ny = x + dx, y + dy
        if 0 <= nx < 8 and 0 <= ny < 8:
            total += ways(nx, ny, k - 1)
    return total


dist = {(sx, sy): 0}
q = deque([(sx, sy)])
while q:
    x, y = q.popleft()
    for dx, dy in MOVES:
        v = (x + dx, y + dy)
        if 0 <= v[0] < 8 and 0 <= v[1] < 8 and v not in dist:
            dist[v] = dist[(x, y)] + 1
            q.append(v)
print("Путей:", ways(sx, sy, k))
print("Минимум ходов:", dist[(tx, ty)])`,
      tests: [{ input: "a1 b3 1" }, { input: "a1 h8 6" }, { input: "d4 d4 0", hidden: true }, { input: "a1 a1 2", hidden: true }, { input: "b1 g8 12", hidden: true }],
    },
    {
      id: "x3_6", title: "Разрезание на палиндромы", level: "Сверхсложная",
      statement: `<p>Дана строка s (1 ≤ длина ≤ 20). Её разрезают на куски так, чтобы <b>каждый</b> кусок был палиндромом (одна буква — тоже палиндром).</p>
<p>Выведите <code>Разбиений: N</code> — сколькими способами это можно сделать, и <code>Минимум разрезов: C</code> — наименьшее число разрезов (у строки-палиндрома это 0).</p>`,
      hint: `Рекурсия от позиции i: перебирайте конец первого куска j; если s[i:j] — палиндром, продолжайте с позиции j. Число способов — сумма по таким j, минимум кусков — 1 + минимум. Запоминайте результаты для каждого i, иначе на длинных строках счёт будет экспоненциальным.`,
      starter: py`
s = input()
`,
      solution: py`
from functools import lru_cache

s = input().strip()
n = len(s)


@lru_cache(None)
def ways(i):
    if i == n:
        return 1
    return sum(ways(j) for j in range(i + 1, n + 1) if s[i:j] == s[i:j][::-1])


@lru_cache(None)
def pieces(i):
    if i == n:
        return 0
    return 1 + min(pieces(j) for j in range(i + 1, n + 1) if s[i:j] == s[i:j][::-1])


print("Разбиений:", ways(0))
print("Минимум разрезов:", pieces(0) - 1)`,
      tests: [{ input: "aab" }, { input: "шалаш" }, { input: "a", hidden: true }, { input: "abcde", hidden: true }, { input: "aaaaaaaaaaaaaaaaaaaa", hidden: true }, { input: "abacabadabacaba", hidden: true }],
    },
  ];

  /* ---------------- Модуль 7. Словари, множества, файлы ---------------- */
  const DOCS = "Кот спит на окне.\nСобака и кот играют во дворе.\nПтица поёт на крыше!\nКот и птица — не друзья.\nСобака спит.";
  T.m7 = [
    {
      id: "x3_1", title: "Поисковый индекс", level: "Сложная",
      statement: `<p>В файле <code>docs.txt</code> каждая строка — отдельный документ (строки нумеруются с 1). Слова — это последовательности букв; регистр не важен, знаки препинания не входят в слова.</p>
<p>Во входе: число запросов q, далее q строк, в каждой одно или несколько слов. Для каждого запроса выведите номера документов, содержащих <b>все</b> слова запроса, по возрастанию через пробел, или <code>нет</code>.</p>
<p>Постройте «инвертированный индекс» — словарь: слово → множество номеров документов.</p>`,
      hint: `Слова строки: замените все не-буквы пробелами (<code>"".join(c if c.isalpha() else " " for c in line.lower())</code>) и сделайте <code>split()</code>. Ответ на запрос — пересечение множеств (<code>&amp;</code>) для всех его слов.`,
      starter: py`
with open("docs.txt", encoding="utf-8") as f:
    lines = f.read().splitlines()
q = int(input())
`,
      solution: py`
def words(text):
    return "".join(c if c.isalpha() else " " for c in text.lower()).split()


with open("docs.txt", encoding="utf-8") as f:
    lines = f.read().splitlines()
index = {}
for no, line in enumerate(lines, 1):
    for w in words(line):
        index.setdefault(w, set()).add(no)
q = int(input())
for _ in range(q):
    ws = words(input())
    res = set(range(1, len(lines) + 1))
    for w in ws:
        res &= index.get(w, set())
    print(*sorted(res)) if res else print("нет")`,
      tests: [
        { input: "3\nкот\nсобака спит\nптица", files: { "docs.txt": DOCS } },
        { input: "2\nКОТ И\nслон", files: { "docs.txt": DOCS } },
        { input: "2\nна\nкот спит окне", files: { "docs.txt": DOCS }, hidden: true },
        { input: "1\nпоёт крыше птица", files: { "docs.txt": DOCS }, hidden: true },
      ],
    },
    {
      id: "x3_2", title: "Частые пары букв", level: "Сложная",
      statement: `<p>Дана строка текста. Биграмма — две соседние буквы внутри одного слова (регистр не важен; слова — последовательности букв). Например, в слове «кот» биграммы «ко» и «от».</p>
<p>Выведите до пяти самых частых биграмм в формате <code>биграмма количество</code>: по убыванию количества, при равенстве — по алфавиту.</p>`,
      hint: `Разбейте текст на слова, для каждого слова переберите пары <code>w[i:i + 2]</code> и считайте их в словаре. Сортировка: <code>sorted(d.items(), key=lambda p: (-p[1], p[0]))</code>.`,
      starter: py`
text = input()
`,
      solution: py`
text = input()
ws = "".join(c if c.isalpha() else " " for c in text.lower()).split()
d = {}
for w in ws:
    for i in range(len(w) - 1):
        bg = w[i:i + 2]
        d[bg] = d.get(bg, 0) + 1
for bg, c in sorted(d.items(), key=lambda p: (-p[1], p[0]))[:5]:
    print(bg, c)`,
      tests: [{ input: "Мама мыла раму, а папа мыл пол." }, { input: "Ананас, банан и манна." }, { input: "a b c", hidden: true }, { input: "Тот, кто стоит на посту, стоит тихо и стойко.", hidden: true }],
    },
    {
      id: "x3_3", title: "Родословная", level: "Сложная",
      statement: `<p>В первой строке n, далее n строк <code>ребёнок родитель</code> (у каждого человека указан не больше чем один родитель). Затем q и q строк-запросов <code>X Y</code> (X ≠ Y). Для каждого запроса выведите:</p>
<ul><li><code>предок</code> — если Y является предком X (родителем, родителем родителя и т. д.);</li>
<li><code>потомок</code> — если Y является потомком X;</li>
<li><code>родственники</code> — если у них есть общий предок;</li>
<li><code>нет связи</code> — во всех остальных случаях.</li></ul>`,
      hint: `Словарь parent: ребёнок → родитель. Функция ancestors(x) идёт вверх по словарю и собирает множество всех предков. Общий предок — непустое пересечение множеств предков.`,
      starter: py`
n = int(input())
parent = {}
`,
      solution: py`
n = int(input())
parent = {}
for _ in range(n):
    c, p = input().split()
    parent[c] = p


def ancestors(x):
    res = set()
    while x in parent:
        x = parent[x]
        res.add(x)
    return res


q = int(input())
for _ in range(q):
    x, y = input().split()
    ax, ay = ancestors(x), ancestors(y)
    if y in ax:
        print("предок")
    elif x in ay:
        print("потомок")
    elif ax & ay:
        print("родственники")
    else:
        print("нет связи")`,
      tests: [{ input: "4\nАня Борис\nБорис Вера\nГлеб Вера\nДина Глеб\n4\nАня Вера\nВера Дина\nАня Дина\nАня Егор" }, { input: "2\nb a\nc a\n2\nb c\na b" }, { input: "3\nx y\ny z\nw v\n3\nx w\nz x\nw v", hidden: true }],
    },
    {
      id: "x3_4", title: "Порядок изучения курсов", level: "Сверхсложная",
      statement: `<p>В первой строке n, далее n строк вида <code>курс: пред1 пред2 ...</code> — чтобы взять курс, нужно сначала пройти все перечисленные (список может быть пустым: <code>курс:</code>). Все курсы, упомянутые где-либо, считаются существующими.</p>
<p>Составьте порядок прохождения: на каждом шаге берите <b>по алфавиту первый</b> курс из тех, что уже можно пройти. Выведите порядок через пробел. Если пройти все курсы нельзя (есть циклическая зависимость), после порядка (он может быть пустым) выведите строку <code>Невозможно: курс1 курс2 ...</code> — оставшиеся курсы по алфавиту.</p>`,
      hint: `Для каждого курса храните множество непройденных предшественников. На каждом шаге выбирайте <code>min</code> из курсов с пустым множеством (это «топологическая сортировка»).`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
need = {}
for _ in range(n):
    course, rest = input().split(":")
    course = course.strip()
    need.setdefault(course, set()).update(rest.split())
    for p in rest.split():
        need.setdefault(p, set())
order = []
left = set(need)
while True:
    ready = [c for c in left if not (need[c] & left)]
    if not ready:
        break
    c = min(ready)
    order.append(c)
    left.remove(c)
print(" ".join(order))
if left:
    print("Невозможно:", " ".join(sorted(left)))`,
      tests: [{ input: "4\nalgo: python math\npython:\nml: algo stats\nstats: math" }, { input: "3\na: b\nb: c\nc: a" }, { input: "4\nx: y\ny:\nz: w\nw: z", hidden: true }, { input: "5\nд: в г\nв: а\nг: б\nб:\nа:", hidden: true }],
    },
    {
      id: "x3_5", title: "Журнал оценок в CSV", level: "Сверхсложная",
      statement: `<p>В файле <code>grades.csv</code> строки вида <code>ученик;предмет;оценка</code>. Пустые строки пропускайте молча. Строка с ошибкой (не три поля, пустое имя или предмет, оценка не целое число от 1 до 5) — пропускается и учитывается как ошибочная.</p>
<p>Для каждого предмета по алфавиту выведите строку</p>
<pre>предмет: средний X.XX, лучший — ученик (Y.YY)</pre>
<p>где X.XX — средняя оценка по предмету, а «лучший» — ученик с наибольшей средней оценкой по этому предмету (при равенстве — первый по алфавиту) и его средняя. В конце — <code>Пропущено строк: K</code>.</p>`,
      hint: `Словарь предмет → словарь ученик → список оценок. Проверку оценки сделайте через <code>isdigit()</code> или <code>try/except</code>. Средние форматируйте <code>f"{x:.2f}"</code>.`,
      starter: py`
with open("grades.csv", encoding="utf-8") as f:
    lines = f.read().splitlines()
`,
      solution: py`
with open("grades.csv", encoding="utf-8") as f:
    lines = f.read().splitlines()
data = {}
bad = 0
for line in lines:
    if not line.strip():
        continue
    parts = [p.strip() for p in line.split(";")]
    if len(parts) != 3 or not parts[0] or not parts[1] or not parts[2].isdigit() or not 1 <= int(parts[2]) <= 5:
        bad += 1
        continue
    name, subj, g = parts[0], parts[1], int(parts[2])
    data.setdefault(subj, {}).setdefault(name, []).append(g)
for subj in sorted(data):
    allg = [g for gs in data[subj].values() for g in gs]
    avg = {nm: sum(gs) / len(gs) for nm, gs in data[subj].items()}
    best = min(avg, key=lambda nm: (-avg[nm], nm))
    print(f"{subj}: средний {sum(allg) / len(allg):.2f}, лучший — {best} ({avg[best]:.2f})")
print("Пропущено строк:", bad)`,
      tests: [
        { files: { "grades.csv": "Аня;математика;5\nБорис;математика;4\nАня;физика;3\nВера;физика;5\nБорис;математика;5\n\nГлеб;математика;отлично\nДина;химия\n" } },
        { files: { "grades.csv": "a;x;2\nb;x;2\nc;x;2\nb;y;5\nb;y;4\nz;y;5\nq;y;4" } },
        { files: { "grades.csv": "Аня;информатика;6\n;информатика;5\nБорис;;4\nВера;информатика; 5 \nВера;информатика;4;доп" }, hidden: true },
      ],
    },
    {
      id: "x3_6", title: "Группы друзей", level: "Сверхсложная",
      statement: `<p>В первой строке n, далее n строк <code>A B</code> — A и B дружат. Друзья друзей попадают в одну группу. Люди — только те, кто упомянут.</p>
<p>Выведите <code>Групп: G</code>, затем <code>Размеры: …</code> — размеры групп по убыванию через пробел, затем <code>Самая большая: …</code> — участники самой большой группы по алфавиту через пробел (если самых больших несколько — та, чей первый по алфавиту участник раньше).</p>`,
      hint: `Постройте словарь «человек → множество друзей» и обходите группы поиском в глубину или ширину, отмечая посещённых. Другой способ — система непересекающихся множеств.`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
g = {}
for _ in range(n):
    a, b = input().split()
    g.setdefault(a, set()).add(b)
    g.setdefault(b, set()).add(a)
seen = set()
groups = []
for p in sorted(g):
    if p in seen:
        continue
    stack = [p]
    seen.add(p)
    comp = []
    while stack:
        x = stack.pop()
        comp.append(x)
        for y in g[x]:
            if y not in seen:
                seen.add(y)
                stack.append(y)
    groups.append(sorted(comp))
print("Групп:", len(groups))
print("Размеры:", *sorted((len(c) for c in groups), reverse=True))
big = min(groups, key=lambda c: (-len(c), c[0]))
print("Самая большая:", *big)`,
      tests: [{ input: "5\nАня Борис\nБорис Вера\nГлеб Дина\nЕва Жора\nЖора Зоя" }, { input: "1\nx y" }, { input: "4\nd e\nb c\na b\nf d", hidden: true }, { input: "6\n1 2\n3 4\n5 6\n2 3\n6 7\n8 9", hidden: true }],
    },
  ];

  for (const [mid, list] of Object.entries(T)) {
    const mod = window.COURSE.modules.find((m) => m.id === mid);
    if (mod) list.forEach((t) => mod.tasks.push(Object.assign({ x3: true, section: "🔥 Отработка 3.0 — сложный и сверхсложный уровень" }, t)));
  }
})();
