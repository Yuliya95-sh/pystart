/* =========================================================
   Easy Python — «Отработка 2.0»: комбинированные задачи повышенного уровня
   для модулей 3–7 (модули 8–12 — в extra2_tasks_b.js).
   Задачи помечены x2: true — сайт показывает их отдельным блоком «⚡ Отработка 2.0».
   Они не входят в зачёт модуля (бонус), но решаются и проверяются как обычные.
   Ожидаемый вывод тестов сайт вычисляет сам, запуская эталонное решение.
   ========================================================= */
(function () {
  const T = {};

  /* ---------------- Модуль 3. Циклы ---------------- */
  T.m3 = [
    {
      id: "x2_1", title: "Звезда из звёздочек", level: "Сложная",
      statement: `<p>Нарисуйте звезду из символов <code>*</code>. Дано число <b>k</b> (2 ≤ k ≤ 10) — размер звезды.</p>
<ul><li><b>Верхний луч:</b> k строк, в строке i (с 1) — <code>2·i − 1</code> звёздочек.</li>
<li><b>Перекладина:</b> k строк шириной <code>W = 4k + 1</code>, <code>W − 2</code>, <code>W − 4</code>, … (каждая следующая на 2 короче).</li>
<li><b>Ноги:</b> k + 1 строк вида «s звёздочек — пробелы — s звёздочек», s = k+1, k, …, 1. Общая ширина каждой такой строки — <code>2(k+1) + 3</code>.</li></ul>
<p>Каждая строка выровнена по центру относительно ширины W: перед ней <code>(W − длина строки) // 2</code> пробелов. Пробелы в конце строк не важны.</p>`,
      hint: `Удобно сначала собрать каждую строку без отступа, а при выводе добавить слева <code>" " * ((W - len(row)) // 2)</code>.`,
      starter: py`
k = int(input())
W = 4 * k + 1
`,
      solution: py`
k = int(input())
W = 4 * k + 1
legw = 2 * (k + 1) + 3
for i in range(1, k + 1):
    row = "*" * (2 * i - 1)
    print(" " * ((W - len(row)) // 2) + row)
for i in range(k):
    row = "*" * (W - 2 * i)
    print(" " * ((W - len(row)) // 2) + row)
for s in range(k + 1, 0, -1):
    row = "*" * s + " " * (legw - 2 * s) + "*" * s
    print(" " * ((W - len(row)) // 2) + row)`,
      tests: [{ input: "5" }, { input: "3" }, { input: "2", hidden: true }, { input: "7", hidden: true }],
    },
    {
      id: "x2_2", title: "Ромб из цифр", level: "Средняя",
      statement: `<p>Дано n (1 ≤ n ≤ 9). Выведите ромб из 2n − 1 строк: в i-й строке верхней половины — цифры <code>1 2 … i … 2 1</code> без пробелов, перед ними n − i пробелов. Нижняя половина зеркальна верхней (средняя строка одна).</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
for i in list(range(1, n + 1)) + list(range(n - 1, 0, -1)):
    s = ""
    for d in range(1, i + 1):
        s += str(d)
    for d in range(i - 1, 0, -1):
        s += str(d)
    print(" " * (n - i) + s)`,
      tests: [{ input: "3" }, { input: "5" }, { input: "1", hidden: true }, { input: "9", hidden: true }],
    },
    {
      id: "x2_3", title: "Песочные часы", level: "Средняя",
      statement: `<p>Дано n (2 ≤ n ≤ 15). Нарисуйте песочные часы: строки из <code>2n−1, 2n−3, …, 3, 1, 3, …, 2n−1</code> звёздочек, выровненные по центру (строка с одной звёздочкой — одна). Перед строкой из <code>2i−1</code> звёздочек стоит <code>n−i</code> пробелов.</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
for i in list(range(n, 0, -1)) + list(range(2, n + 1)):
    print(" " * (n - i) + "*" * (2 * i - 1))`,
      tests: [{ input: "3" }, { input: "5" }, { input: "2", hidden: true }, { input: "8", hidden: true }],
    },
    {
      id: "x2_4", title: "Простые числа-близнецы", level: "Сложная",
      statement: `<p>Даны a и b (1 ≤ a ≤ b ≤ 5000). Близнецы — пара простых чисел p и p + 2. Выведите все пары, у которых <b>оба числа</b> лежат на отрезке [a; b], по одной паре в строке, по возрастанию. В конце выведите <code>Пар: N</code>. Если пар нет — выведите только <code>НЕТ</code>.</p>`,
      hint: `Проверку на простоту делайте перебором делителей до √x (пока <code>d * d &lt;= x</code>).`,
      starter: py`
a, b = map(int, input().split())
`,
      solution: py`
a, b = map(int, input().split())
found = 0
for p in range(max(a, 2), b - 1):
    ok = True
    for x in (p, p + 2):
        d = 2
        while d * d <= x:
            if x % d == 0:
                ok = False
                break
            d += 1
    if ok:
        print(p, p + 2)
        found += 1
if found == 0:
    print("НЕТ")
else:
    print("Пар:", found)`,
      tests: [{ input: "1 50" }, { input: "90 100" }, { input: "4 4", hidden: true }, { input: "4000 5000", hidden: true }, { input: "3 5", hidden: true }],
    },
    {
      id: "x2_5", title: "Совершенные числа", level: "Средняя",
      statement: `<p>Число называется совершенным, если оно равно сумме своих делителей, меньших его самого (6 = 1 + 2 + 3). Дано n (1 ≤ n ≤ 10000). Выведите все совершенные числа от 2 до n по одному в строке, а затем <code>Всего: K</code>.</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
cnt = 0
for x in range(2, n + 1):
    s = 1
    d = 2
    while d * d <= x:
        if x % d == 0:
            s += d
            if d != x // d:
                s += x // d
        d += 1
    if s == x:
        print(x)
        cnt += 1
print("Всего:", cnt)`,
      tests: [{ input: "30" }, { input: "500" }, { input: "5", hidden: true }, { input: "10000", hidden: true }],
    },
    {
      id: "x2_6", title: "Самая длинная цепочка Коллатца", level: "Сложная",
      statement: `<p>Шаг Коллатца: чётное x заменяется на x // 2, нечётное — на 3x + 1. Длина цепочки числа — сколько шагов нужно, чтобы дойти до 1 (у числа 1 длина 0). Дано n (1 ≤ n ≤ 10000). Найдите число от 1 до n с самой длинной цепочкой (при равенстве — меньшее) и выведите его и длину цепочки через пробел.</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
best, best_len = 1, 0
for s in range(1, n + 1):
    x, steps = s, 0
    while x != 1:
        x = x // 2 if x % 2 == 0 else 3 * x + 1
        steps += 1
    if steps > best_len:
        best, best_len = s, steps
print(best, best_len)`,
      tests: [{ input: "10" }, { input: "100" }, { input: "1", hidden: true }, { input: "10000", hidden: true }],
    },
    {
      id: "x2_7", title: "Таблица умножения в столбиках", level: "Средняя",
      statement: `<p>Дано n (1 ≤ n ≤ 20). Выведите таблицу умножения n × n: в строке i — произведения i·1, i·2, …, i·n. Каждое число занимает <code>w = len(str(n*n)) + 1</code> символов и прижато вправо (недостающие символы — пробелы слева).</p>`,
      hint: `Выравнивание вправо по ширине w: <code>f"{x:&gt;{w}}"</code>.`,
      starter: py`
n = int(input())
w = len(str(n * n)) + 1
`,
      solution: py`
n = int(input())
w = len(str(n * n)) + 1
for i in range(1, n + 1):
    line = ""
    for j in range(1, n + 1):
        line += f"{i * j:>{w}}"
    print(line)`,
      tests: [{ input: "3" }, { input: "5" }, { input: "1", hidden: true }, { input: "12", hidden: true }],
    },
    {
      id: "x2_8", title: "Число π по формуле Лейбница", level: "Сложная",
      statement: `<p>π = 4 − 4/3 + 4/5 − 4/7 + … Дано eps (0 &lt; eps &lt; 1). Складывайте слагаемые по порядку, пока модуль очередного слагаемого <b>не меньше</b> eps (первое слагаемое, которое меньше eps, не добавляется). Выведите сумму с 6 знаками после точки и число сложенных слагаемых через пробел.</p>`,
      starter: py`
eps = float(input())
`,
      solution: py`
eps = float(input())
s, k = 0.0, 0
while True:
    term = 4 / (2 * k + 1)
    if term < eps:
        break
    s += term if k % 2 == 0 else -term
    k += 1
print(f"{s:.6f}", k)`,
      tests: [{ input: "0.5" }, { input: "0.01" }, { input: "0.0001", hidden: true }, { input: "0.9", hidden: true }],
    },
  ];

  /* ---------------- Модуль 4. Строки ---------------- */
  T.m4 = [
    {
      id: "x2_1", title: "Шифр Виженера", level: "Сложная",
      statement: `<p>Даны строка текста и ключ (латинские буквы). Зашифруйте шифром Виженера: каждая <b>латинская</b> буква сдвигается вперёд по алфавиту на номер очередной буквы ключа (a = 0, b = 1, …, z = 25), регистр буквы сохраняется. Остальные символы не меняются и <b>не тратят</b> букву ключа. Ключ повторяется по кругу.</p>`,
      starter: py`
text = input()
key = input().lower()
`,
      solution: py`
text = input()
key = input().lower()
res = ""
i = 0
for ch in text:
    if "a" <= ch.lower() <= "z":
        shift = ord(key[i % len(key)]) - ord("a")
        base = ord("a") if ch.islower() else ord("A")
        res += chr((ord(ch) - base + shift) % 26 + base)
        i += 1
    else:
        res += ch
print(res)`,
      tests: [{ input: "ATTACKATDAWN\nlemon" }, { input: "Hello, World!\nkey" }, { input: "Python 3.12 — easy!\nb", hidden: true }, { input: "zzz ZZZ\nabc", hidden: true }],
    },
    {
      id: "x2_2", title: "Правильные скобки трёх видов", level: "Сложная",
      statement: `<p>Дана строка, в которой могут встречаться скобки <code>()</code>, <code>[]</code>, <code>{}</code> и другие символы. Выведите <code>YES</code>, если скобки расставлены правильно (каждая закрывается парной в правильном порядке), иначе <code>NO</code>.</p>`,
      hint: `Храните открытые скобки в строке-«стопке»: открывающую добавляйте в конец, закрывающая должна совпадать по виду с последней.`,
      starter: py`
s = input()
`,
      solution: py`
s = input()
stack = ""
ok = True
for ch in s:
    if ch in "([{":
        stack += ch
    elif ch in ")]}":
        if stack and "([{".index(stack[-1]) == ")]}".index(ch):
            stack = stack[:-1]
        else:
            ok = False
            break
print("YES" if ok and stack == "" else "NO")`,
      tests: [{ input: "a[b(c){d}]e" }, { input: "([)]" }, { input: "((x)", hidden: true }, { input: "print({'a': [1, (2, 3)]})", hidden: true }, { input: "}{", hidden: true }],
    },
    {
      id: "x2_3", title: "Самое частое слово", level: "Средняя",
      statement: `<p>Дана строка текста. Регистр не важен, знаки <code>. , ! ? ; : - " ( )</code> считаются разделителями. Найдите слово, которое встречается чаще всех (при равенстве — то, что встретилось в тексте раньше), и выведите его в нижнем регистре и число повторений через пробел.</p>`,
      starter: py`
text = input().lower()
`,
      solution: py`
text = input().lower()
for p in '.,!?;:-"()':
    text = text.replace(p, " ")
words = text.split()
best, cnt = "", 0
for w in words:
    c = words.count(w)
    if c > cnt:
        best, cnt = w, c
print(best, cnt)`,
      tests: [{ input: "Мама мыла раму, а рама — мамина. Мама!" }, { input: "to be, or not to be: that is the question" }, { input: "Python", hidden: true }, { input: "a b c b a", hidden: true }],
    },
    {
      id: "x2_4", title: "Выравнивание по ширине", level: "Сложная",
      statement: `<p>Даны ширина w и строка текста. Разбейте слова на строки жадно: слово добавляется в текущую строку, если её длина (слова через один пробел) не превысит w, иначе начинается новая строка. Затем каждую строку, <b>кроме последней</b> и кроме строк из одного слова, растяните до ширины w: добавьте пробелы между словами поровну, а лишние — по одному в левые промежутки.</p>`,
      starter: py`
w = int(input())
words = input().split()
`,
      solution: py`
w = int(input())
words = input().split()
lines, cur = [], []
for word in words:
    if cur and len(" ".join(cur + [word])) > w:
        lines.append(cur)
        cur = [word]
    else:
        cur.append(word)
if cur:
    lines.append(cur)
for k, line in enumerate(lines):
    if k == len(lines) - 1 or len(line) == 1:
        print(" ".join(line))
    else:
        total = w - sum(len(x) for x in line)
        gaps = len(line) - 1
        out = ""
        for i, x in enumerate(line[:-1]):
            out += x + " " * (total // gaps + (1 if i < total % gaps else 0))
        print(out + line[-1])`,
      tests: [{ input: "16\nThis is an example of text justification." }, { input: "20\nPython — простой и мощный язык программирования для всех" }, { input: "5\nсуперкалифраджилистик и ок", hidden: true }, { input: "30\nкоротко", hidden: true }],
    },
    {
      id: "x2_5", title: "Самый длинный палиндром", level: "Сложная",
      statement: `<p>Дана строка (до 100 символов). Найдите самую длинную подстроку-палиндром (читается одинаково в обе стороны, учитываются все символы). Если таких несколько — ту, что начинается раньше. Выведите подстроку и её длину через пробел.</p>`,
      starter: py`
s = input()
`,
      solution: py`
s = input()
best = s[0]
for i in range(len(s)):
    for j in range(i + len(best) + 1, len(s) + 1):
        t = s[i:j]
        if t == t[::-1]:
            best = t
print(best, len(best))`,
      tests: [{ input: "babad" }, { input: "abacdfgdcabba" }, { input: "x", hidden: true }, { input: "казак шалаш потоп", hidden: true }, { input: "abcde", hidden: true }],
    },
    {
      id: "x2_6", title: "Распаковка строки", level: "Средняя",
      statement: `<p>Дана сжатая строка: перед буквой может стоять число повторов (если числа нет — буква один раз), например <code>3a12bc</code> → <code>aaabbbbbbbbbbbbc</code>. Выведите распакованную строку, а на второй строке — её длину.</p>`,
      starter: py`
s = input()
`,
      solution: py`
s = input()
res = ""
num = ""
for ch in s:
    if ch.isdigit():
        num += ch
    else:
        res += ch * (int(num) if num else 1)
        num = ""
print(res)
print(len(res))`,
      tests: [{ input: "3a12bc" }, { input: "abc" }, { input: "10x2y1z", hidden: true }, { input: "2П1и3т", hidden: true }],
    },
    {
      id: "x2_7", title: "Почти анаграммы", level: "Средняя",
      statement: `<p>Даны две фразы. Пробелы не учитываются, регистр не важен. Выведите <code>YES</code>, если фразы — анаграммы, иначе <code>NO</code>. На второй строке выведите, сколько символов минимум нужно удалить (из обеих фраз вместе), чтобы они стали анаграммами.</p>`,
      starter: py`
a = input().lower().replace(" ", "")
b = input().lower().replace(" ", "")
`,
      solution: py`
a = input().lower().replace(" ", "")
b = input().lower().replace(" ", "")
seen = ""
dels = 0
for ch in a + b:
    if ch not in seen:
        seen += ch
        dels += abs(a.count(ch) - b.count(ch))
print("YES" if dels == 0 else "NO")
print(dels)`,
      tests: [{ input: "Апельсин\nспаниель" }, { input: "hello\nbillion" }, { input: "A gentleman\nElegant man", hidden: true }, { input: "abc\nxyz", hidden: true }],
    },
    {
      id: "x2_8", title: "Нормализация номера телефона", level: "Сложная",
      statement: `<p>Дан номер телефона в произвольном виде. Допустимые символы — цифры, пробел, <code>+ - ( )</code>; если встретилось что-то другое — <code>ОШИБКА</code>. Из цифр: если их 11 и первая 7 или 8 — это номер с кодом страны; если 10 — код страны 7 не указан. Иначе — <code>ОШИБКА</code>. Выведите номер в виде <code>+7 XXX XXX XX XX</code>.</p>`,
      starter: py`
s = input()
`,
      solution: py`
s = input()
digits = ""
bad = False
for ch in s:
    if ch.isdigit():
        digits += ch
    elif ch not in " +-()":
        bad = True
if not bad and len(digits) == 11 and digits[0] in "78":
    digits = digits[1:]
if bad or len(digits) != 10:
    print("ОШИБКА")
else:
    print(f"+7 {digits[0:3]} {digits[3:6]} {digits[6:8]} {digits[8:10]}")`,
      tests: [{ input: "8 (701) 123-45-67" }, { input: "+7-777-000-11-22" }, { input: "7071234567", hidden: true }, { input: "+7 701 12A 45 67", hidden: true }, { input: "12345", hidden: true }, { input: "9 701 123 45 67", hidden: true }],
    },
  ];

  /* ---------------- Модуль 5. Списки и матрицы ---------------- */
  T.m5 = [
    {
      id: "x2_1", title: "Спиральная матрица", level: "Сложная",
      statement: `<p>Даны n и m (1 ≤ n, m ≤ 10). Заполните матрицу n × m числами 1, 2, …, n·m по спирали: по первой строке вправо, затем вниз по последнему столбцу, влево, вверх и так далее внутрь. Выведите матрицу: числа через один пробел, каждое выровнено вправо по ширине самого длинного числа <code>len(str(n*m))</code>.</p>`,
      starter: py`
n, m = map(int, input().split())
a = [[0] * m for _ in range(n)]
`,
      solution: py`
n, m = map(int, input().split())
a = [[0] * m for _ in range(n)]
top, bottom, left, right = 0, n - 1, 0, m - 1
k = 1
while top <= bottom and left <= right:
    for j in range(left, right + 1):
        a[top][j] = k
        k += 1
    top += 1
    for i in range(top, bottom + 1):
        a[i][right] = k
        k += 1
    right -= 1
    if top <= bottom:
        for j in range(right, left - 1, -1):
            a[bottom][j] = k
            k += 1
        bottom -= 1
    if left <= right:
        for i in range(bottom, top - 1, -1):
            a[i][left] = k
            k += 1
        left += 1
w = len(str(n * m))
for row in a:
    print(" ".join(str(x).rjust(w) for x in row))`,
      tests: [{ input: "3 4" }, { input: "4 4" }, { input: "1 5", hidden: true }, { input: "5 1", hidden: true }, { input: "10 10", hidden: true }],
    },
    {
      id: "x2_2", title: "Поворот матрицы k раз", level: "Средняя",
      statement: `<p>В первой строке n и m, далее n строк по m чисел, в последней строке k (0 ≤ k ≤ 10⁹). Поверните матрицу на 90° <b>по часовой стрелке</b> k раз и выведите результат (числа через пробел).</p>`,
      hint: `Четыре поворота возвращают матрицу на место — достаточно повернуть <code>k % 4</code> раз.`,
      starter: py`
n, m = map(int, input().split())
a = [input().split() for _ in range(n)]
k = int(input())
`,
      solution: py`
n, m = map(int, input().split())
a = [input().split() for _ in range(n)]
k = int(input()) % 4
for _ in range(k):
    a = [[a[len(a) - 1 - i][j] for i in range(len(a))] for j in range(len(a[0]))]
for row in a:
    print(*row)`,
      tests: [{ input: "2 3\n1 2 3\n4 5 6\n1" }, { input: "3 3\n1 2 3\n4 5 6\n7 8 9\n2" }, { input: "2 2\n1 2\n3 4\n1000000003", hidden: true }, { input: "1 4\n5 6 7 8\n4", hidden: true }],
    },
    {
      id: "x2_3", title: "Седловые точки", level: "Сложная",
      statement: `<p>Дана матрица n × m (первая строка — n и m). Элемент называется седловой точкой, если он <b>наименьший в своей строке</b> и одновременно <b>наибольший в своём столбце</b> (равные значения допускаются). Выведите все седловые точки построчно в виде <code>строка столбец значение</code> (нумерация с 1). Если таких нет — <code>НЕТ</code>.</p>`,
      starter: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
`,
      solution: py`
n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
found = False
for i in range(n):
    for j in range(m):
        x = a[i][j]
        if x == min(a[i]) and x == max(a[r][j] for r in range(n)):
            print(i + 1, j + 1, x)
            found = True
if not found:
    print("НЕТ")`,
      tests: [{ input: "3 3\n1 2 3\n4 5 6\n7 8 9" }, { input: "2 2\n1 2\n2 1" }, { input: "2 3\n5 5 5\n5 5 5", hidden: true }, { input: "3 4\n3 8 1 9\n6 4 5 7\n2 0 4 1", hidden: true }],
    },
    {
      id: "x2_4", title: "Игра «Жизнь»", level: "Сложная",
      statement: `<p>Поле n × m из символов <code>#</code> (живая клетка) и <code>.</code> (пустая), за краями поля клеток нет. За один ход: живая клетка с 2 или 3 живыми соседями (из 8) выживает, иначе умирает; пустая клетка с ровно 3 живыми соседями оживает. Первая строка — n, m, k. Выведите поле после k ходов.</p>`,
      starter: py`
n, m, k = map(int, input().split())
g = [list(input()) for _ in range(n)]
`,
      solution: py`
n, m, k = map(int, input().split())
g = [list(input()) for _ in range(n)]
for _ in range(k):
    new = [["."] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            c = 0
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1):
                    if (di or dj) and 0 <= i + di < n and 0 <= j + dj < m and g[i + di][j + dj] == "#":
                        c += 1
            if g[i][j] == "#" and c in (2, 3) or g[i][j] == "." and c == 3:
                new[i][j] = "#"
    g = new
for row in g:
    print("".join(row))`,
      tests: [{ input: "5 5 1\n.....\n..#..\n..#..\n..#..\n....." }, { input: "6 6 4\n......\n..#...\n...#..\n.###..\n......\n......" }, { input: "3 3 2\n###\n###\n###", hidden: true }, { input: "4 4 3\n##..\n##..\n..##\n..##", hidden: true }],
    },
    {
      id: "x2_5", title: "Отрезок с наибольшей суммой", level: "Сложная",
      statement: `<p>Дан список целых чисел (в одной строке). Найдите непустой отрезок подряд идущих элементов с наибольшей суммой. Выведите сумму, номер первого и последнего элемента отрезка (с 1). Если отрезков с наибольшей суммой несколько — с наименьшим началом, а при равном начале — самый короткий.</p>`,
      starter: py`
a = list(map(int, input().split()))
`,
      solution: py`
a = list(map(int, input().split()))
best, bi, bj = a[0], 0, 0
for i in range(len(a)):
    s = 0
    for j in range(i, len(a)):
        s += a[j]
        if s > best:
            best, bi, bj = s, i, j
print(best, bi + 1, bj + 1)`,
      tests: [{ input: "-2 1 -3 4 -1 2 1 -5 4" }, { input: "-5 -2 -8" }, { input: "3 -3 3", hidden: true }, { input: "1 2 3 -10 6", hidden: true }, { input: "0 0 5 -5 5", hidden: true }],
    },
    {
      id: "x2_6", title: "Слияние и медиана", level: "Средняя",
      statement: `<p>Даны два списка, каждый отсортирован по неубыванию (по строке на список). Слейте их в один отсортированный список <b>без функции sorted и метода sort</b> — двумя указателями. Выведите объединённый список, а на второй строке — медиану: средний элемент, а при чётной длине — среднее двух средних (если оно целое, выведите без дробной части).</p>`,
      starter: py`
a = list(map(int, input().split()))
b = list(map(int, input().split()))
`,
      solution: py`
a = list(map(int, input().split()))
b = list(map(int, input().split()))
i = j = 0
c = []
while i < len(a) and j < len(b):
    if a[i] <= b[j]:
        c.append(a[i])
        i += 1
    else:
        c.append(b[j])
        j += 1
c += a[i:] + b[j:]
print(*c)
n = len(c)
if n % 2:
    print(c[n // 2])
else:
    med = (c[n // 2 - 1] + c[n // 2]) / 2
    print(int(med) if med == int(med) else med)`,
      tests: [{ input: "1 3 5\n2 4 6" }, { input: "1 2\n3 4 5" }, { input: "-5 0 0\n-1", hidden: true }, { input: "7\n7 8 8", hidden: true }],
    },
    {
      id: "x2_7", title: "Магический квадрат", level: "Средняя",
      statement: `<p>Дана квадратная матрица n × n (первая строка — n). Она — магический квадрат, если в ней встречаются все числа от 1 до n² ровно по одному разу, а суммы всех строк, всех столбцов и обеих диагоналей равны. Выведите <code>YES</code> или <code>NO</code>.</p>`,
      starter: py`
n = int(input())
a = [list(map(int, input().split())) for _ in range(n)]
`,
      solution: py`
n = int(input())
a = [list(map(int, input().split())) for _ in range(n)]
nums = sorted(x for row in a for x in row)
s = sum(a[0])
sums = [sum(row) for row in a]
sums += [sum(a[i][j] for i in range(n)) for j in range(n)]
sums += [sum(a[i][i] for i in range(n)), sum(a[i][n - 1 - i] for i in range(n))]
print("YES" if nums == list(range(1, n * n + 1)) and all(x == s for x in sums) else "NO")`,
      tests: [{ input: "3\n2 7 6\n9 5 1\n4 3 8" }, { input: "3\n1 2 3\n4 5 6\n7 8 9" }, { input: "3\n5 5 5\n5 5 5\n5 5 5", hidden: true }, { input: "4\n16 3 2 13\n5 10 11 8\n9 6 7 12\n4 15 14 1", hidden: true }],
    },
    {
      id: "x2_8", title: "Сапёр", level: "Средняя",
      statement: `<p>Поле n × m: <code>*</code> — мина, <code>.</code> — пусто (первая строка — n и m). Выведите поле, где вместо каждой пустой клетки стоит число мин среди её 8 соседей, а если мин рядом нет — точка. Мины остаются звёздочками.</p>`,
      starter: py`
n, m = map(int, input().split())
g = [input() for _ in range(n)]
`,
      solution: py`
n, m = map(int, input().split())
g = [input() for _ in range(n)]
for i in range(n):
    row = ""
    for j in range(m):
        if g[i][j] == "*":
            row += "*"
            continue
        c = 0
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                if 0 <= i + di < n and 0 <= j + dj < m and g[i + di][j + dj] == "*":
                    c += 1
        row += str(c) if c else "."
    print(row)`,
      tests: [{ input: "3 4\n*...\n..*.\n...." }, { input: "3 3\n***\n*.*\n***" }, { input: "1 1\n.", hidden: true }, { input: "4 5\n.*...\n...*.\n*....\n....*", hidden: true }],
    },
  ];

  /* ---------------- Модуль 6. Функции и рекурсия ---------------- */
  T.m6 = [
    {
      id: "x2_1", title: "Ханойская башня", level: "Сложная",
      statement: `<p>На стержне 1 лежат n дисков (1 ≤ n ≤ 8), диски пронумерованы по размеру: 1 — самый маленький, n — самый большой. Переложите их на стержень 3: за ход переносится один верхний диск, больший диск нельзя класть на меньший. Напишите рекурсивную функцию и ведите <b>учёт перестановок</b>.</p>
<p>Для каждого хода выведите строку</p>
<pre>Ход K: диск D, A -> B | [..] [..] [..]</pre>
<p>где K — номер хода, D — номер перенесённого диска, A и B — стержни, а в конце — содержимое трёх стержней <b>после</b> хода (списки снизу вверх, как печатает Python).</p>
<p>После всех ходов выведите <code>Ходов: K</code>, а затем для каждого диска от 1 до n — сколько раз его переносили: <code>Диск D: M</code>.</p>`,
      hint: `Чтобы перенести n дисков с a на c: перенесите n−1 диск с a на b, затем самый большой с a на c, затем n−1 диск с b на c. Стержни удобно хранить словарём списков: <code>rods = {1: [n, ..., 1], 2: [], 3: []}</code>; ход — это <code>rods[c].append(rods[a].pop())</code>. Счётчики переносов дисков — список <code>cnt</code> длины n + 1.`,
      starter: py`
def hanoi(n, a, b, c):
    pass

n = int(input())
`,
      solution: py`
n = int(input())
rods = {1: list(range(n, 0, -1)), 2: [], 3: []}
cnt = [0] * (n + 1)
moves = 0

def hanoi(k, a, b, c):
    global moves
    if k == 0:
        return
    hanoi(k - 1, a, c, b)
    disk = rods[a].pop()
    rods[c].append(disk)
    moves += 1
    cnt[disk] += 1
    print(f"Ход {moves}: диск {disk}, {a} -> {c} |", rods[1], rods[2], rods[3])
    hanoi(k - 1, b, a, c)

hanoi(n, 1, 2, 3)
print("Ходов:", moves)
for d in range(1, n + 1):
    print(f"Диск {d}: {cnt[d]}")`,
      tests: [{ input: "2" }, { input: "3" }, { input: "1", hidden: true }, { input: "5", hidden: true }],
    },
    {
      id: "x2_2", title: "Все перестановки", level: "Сложная",
      statement: `<p>Дана строка (до 7 символов, символы могут повторяться). Выведите все <b>различные</b> перестановки её символов в алфавитном порядке, по одной в строке, а затем <code>Всего: K</code>. Перестановки постройте рекурсивной функцией (без itertools).</p>`,
      starter: py`
def perms(s):
    pass

s = input()
`,
      solution: py`
def perms(s):
    if len(s) <= 1:
        return [s]
    res = []
    for i in range(len(s)):
        for p in perms(s[:i] + s[i + 1:]):
            res.append(s[i] + p)
    return res

s = input()
r = sorted(set(perms(s)))
for p in r:
    print(p)
print("Всего:", len(r))`,
      tests: [{ input: "abc" }, { input: "aab" }, { input: "z", hidden: true }, { input: "baca", hidden: true }],
    },
    {
      id: "x2_3", title: "Разбиения числа на слагаемые", level: "Сложная",
      statement: `<p>Дано n (1 ≤ n ≤ 12). Выведите все способы записать n суммой натуральных слагаемых, идущих по <b>невозрастанию</b>, в виде <code>5 = 3+1+1</code>. Порядок: сначала разбиения с большим первым слагаемым, при равенстве — с большим вторым и т. д. (как в словаре по убыванию). В конце — <code>Всего: K</code>.</p>`,
      starter: py`
def gen(n, max_part, prefix):
    pass

n = int(input())
`,
      solution: py`
result = []

def gen(n, max_part, prefix):
    if n == 0:
        result.append(prefix)
        return
    for first in range(min(n, max_part), 0, -1):
        gen(n - first, first, prefix + [first])

n = int(input())
gen(n, n, [])
for p in result:
    print(n, "=", "+".join(map(str, p)))
print("Всего:", len(result))`,
      tests: [{ input: "4" }, { input: "5" }, { input: "1", hidden: true }, { input: "9", hidden: true }],
    },
    {
      id: "x2_4", title: "Калькулятор со скобками", level: "Сложная",
      statement: `<p>Дано арифметическое выражение: целые неотрицательные числа, операции <code>+ - *</code>, скобки и пробелы; перед числом или скобкой может стоять унарный минус. Вычислите его <b>без eval</b> — рекурсивным разбором: выражение — это слагаемые через + и −, слагаемое — множители через *, множитель — число, −множитель или выражение в скобках.</p>`,
      starter: py`
s = input().replace(" ", "")
`,
      solution: py`
def expr(s, i):
    val, i = term(s, i)
    while i < len(s) and s[i] in "+-":
        op = s[i]
        rhs, i = term(s, i + 1)
        val = val + rhs if op == "+" else val - rhs
    return val, i

def term(s, i):
    val, i = factor(s, i)
    while i < len(s) and s[i] == "*":
        rhs, i = factor(s, i + 1)
        val *= rhs
    return val, i

def factor(s, i):
    if s[i] == "(":
        val, i = expr(s, i + 1)
        return val, i + 1
    if s[i] == "-":
        val, i = factor(s, i + 1)
        return -val, i
    j = i
    while j < len(s) and s[j].isdigit():
        j += 1
    return int(s[i:j]), j

s = input().replace(" ", "")
print(expr(s, 0)[0])`,
      tests: [{ input: "2 + 3 * 4" }, { input: "(2 + 3) * (4 - 6)" }, { input: "-(-5) * 3 - 2 * (1 + 1)", hidden: true }, { input: "10 - 2 - 3", hidden: true }, { input: "((7))", hidden: true }],
    },
    {
      id: "x2_5", title: "Расстановка ферзей", level: "Сложная",
      statement: `<p>Дано n (1 ≤ n ≤ 8). Сколькими способами можно расставить n ферзей на доске n × n так, чтобы они не били друг друга? Выведите количество, а на второй строке — первую расстановку в словарном порядке: для каждой горизонтали номер вертикали ферзя (с 1) через пробел. Если расстановок нет — во второй строке <code>НЕТ</code>.</p>`,
      starter: py`
n = int(input())
`,
      solution: py`
n = int(input())
cols = []
count = 0
first = None

def place(row):
    global count, first
    if row == n:
        count += 1
        if first is None:
            first = [c + 1 for c in cols]
        return
    for c in range(n):
        if all(c != cc and abs(c - cc) != row - r for r, cc in enumerate(cols)):
            cols.append(c)
            place(row + 1)
            cols.pop()

place(0)
print(count)
print(*first if first else ["НЕТ"])`,
      tests: [{ input: "4" }, { input: "5" }, { input: "3", hidden: true }, { input: "8", hidden: true }, { input: "1", hidden: true }],
    },
    {
      id: "x2_6", title: "Острова на карте", level: "Средняя",
      statement: `<p>Карта n × m: <code>#</code> — суша, <code>.</code> — вода (первая строка — n и m). Остров — группа клеток суши, соединённых сторонами. С помощью рекурсивной функции посчитайте число островов и площадь самого большого. Выведите два числа через пробел (если суши нет — <code>0 0</code>).</p>`,
      starter: py`
n, m = map(int, input().split())
g = [list(input()) for _ in range(n)]
`,
      solution: py`
n, m = map(int, input().split())
g = [list(input()) for _ in range(n)]

def flood(i, j):
    if not (0 <= i < n and 0 <= j < m) or g[i][j] != "#":
        return 0
    g[i][j] = "."
    return 1 + flood(i + 1, j) + flood(i - 1, j) + flood(i, j + 1) + flood(i, j - 1)

count, biggest = 0, 0
for i in range(n):
    for j in range(m):
        if g[i][j] == "#":
            count += 1
            biggest = max(biggest, flood(i, j))
print(count, biggest)`,
      tests: [{ input: "4 5\n##..#\n#...#\n..#..\n....#" }, { input: "3 3\n###\n#.#\n###" }, { input: "2 2\n..\n..", hidden: true }, { input: "5 6\n#.#.#.\n.#.#.#\n######\n......\n##..##", hidden: true }],
    },
    {
      id: "x2_7", title: "Подмножества с заданной суммой", level: "Средняя",
      statement: `<p>В первой строке числа (до 15 штук), во второй — S. Сколько существует наборов элементов (по позициям, каждый элемент берётся не более раза, пустой набор тоже набор), сумма которых равна S? Решите рекурсией: каждый элемент либо берём, либо нет.</p>`,
      starter: py`
a = list(map(int, input().split()))
S = int(input())
`,
      solution: py`
a = list(map(int, input().split()))
S = int(input())

def count(i, s):
    if i == len(a):
        return 1 if s == S else 0
    return count(i + 1, s + a[i]) + count(i + 1, s)

print(count(0, 0))`,
      tests: [{ input: "1 2 3 4 5\n5" }, { input: "2 2 2\n4" }, { input: "1 -1 2 -2\n0", hidden: true }, { input: "3 5 7 9 11 13 15 17 19 21 23 25 27 29 31\n50", hidden: true }],
    },
    {
      id: "x2_8", title: "Рекурсивный двоичный поиск", level: "Средняя",
      statement: `<p>В первой строке отсортированный по возрастанию список различных чисел, во второй — x. Напишите рекурсивную функцию двоичного поиска: на отрезке индексов [lo; hi] проверяется mid = (lo + hi) // 2. Выведите через пробел все проверенные индексы mid (с 0), а на второй строке — индекс x или −1.</p>`,
      starter: py`
def search(a, x, lo, hi, path):
    pass

a = list(map(int, input().split()))
x = int(input())
`,
      solution: py`
def search(a, x, lo, hi, path):
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    path.append(mid)
    if a[mid] == x:
        return mid
    if a[mid] < x:
        return search(a, x, mid + 1, hi, path)
    return search(a, x, lo, mid - 1, path)

a = list(map(int, input().split()))
x = int(input())
path = []
r = search(a, x, 0, len(a) - 1, path)
print(*path)
print(r)`,
      tests: [{ input: "1 3 5 7 9 11 13\n11" }, { input: "2 4 6 8\n5" }, { input: "10\n10", hidden: true }, { input: "-9 -4 0 3 8 15 21 30 44\n-9", hidden: true }],
    },
  ];

  /* ---------------- Модуль 7. Словари, множества и файлы ---------------- */
  T.m7 = [
    {
      id: "x2_1", title: "Три самых частых слова", level: "Средняя",
      statement: `<p>Дана строка текста. Регистр не важен, знаки <code>. , ! ? ; : - " ( )</code> — разделители. Выведите три самых частых слова в формате <code>слово количество</code>: по убыванию количества, при равенстве — по алфавиту. Если разных слов меньше трёх — выведите все.</p>`,
      starter: py`
text = input().lower()
`,
      solution: py`
text = input().lower()
for p in '.,!?;:-"()':
    text = text.replace(p, " ")
cnt = {}
for w in text.split():
    cnt[w] = cnt.get(w, 0) + 1
for w, c in sorted(cnt.items(), key=lambda x: (-x[1], x[0]))[:3]:
    print(w, c)`,
      tests: [{ input: "the cat and the dog and the bird" }, { input: "Да, да. Нет! Да?" }, { input: "один", hidden: true }, { input: "b a c b a c d", hidden: true }],
    },
    {
      id: "x2_2", title: "Телефонная книга", level: "Средняя",
      statement: `<p>Первая строка — число команд n, далее команды: <code>ADD имя телефон</code> (добавить или заменить), <code>DEL имя</code>, <code>FIND имя</code>, <code>LIST</code>. FIND выводит телефон или <code>НЕТ ЗАПИСИ</code>; DEL для отсутствующего имени выводит <code>НЕТ ЗАПИСИ</code>; LIST выводит все записи <code>имя телефон</code> по алфавиту или <code>ПУСТО</code>.</p>`,
      starter: py`
book = {}
n = int(input())
`,
      solution: py`
book = {}
n = int(input())
for _ in range(n):
    cmd = input().split()
    if cmd[0] == "ADD":
        book[cmd[1]] = cmd[2]
    elif cmd[0] == "DEL":
        if cmd[1] in book:
            del book[cmd[1]]
        else:
            print("НЕТ ЗАПИСИ")
    elif cmd[0] == "FIND":
        print(book.get(cmd[1], "НЕТ ЗАПИСИ"))
    else:
        if book:
            for name in sorted(book):
                print(name, book[name])
        else:
            print("ПУСТО")`,
      tests: [{ input: "6\nADD Алия 87011112233\nADD Ернур 87775556677\nFIND Алия\nDEL Марат\nADD Алия 87010000000\nLIST" }, { input: "3\nLIST\nFIND Кто\nDEL Кто" }, { input: "5\nADD b 2\nADD a 1\nDEL b\nFIND b\nLIST", hidden: true }],
    },
    {
      id: "x2_3", title: "Группы анаграмм", level: "Сложная",
      statement: `<p>Дана строка слов. Анаграммы — слова из одних и тех же букв (регистр не важен). Найдите группы из двух и более анаграмм. Выведите каждую группу в строке: слова группы (как в тексте, без повторов) по алфавиту через пробел; группы упорядочьте по первому слову. Если групп нет — <code>НЕТ</code>.</p>`,
      starter: py`
words = input().split()
`,
      solution: py`
words = input().split()
groups = {}
for w in words:
    key = "".join(sorted(w.lower()))
    groups.setdefault(key, set()).add(w)
res = sorted(sorted(g) for g in groups.values() if len(g) > 1)
for g in res:
    print(*g)
if not res:
    print("НЕТ")`,
      tests: [{ input: "listen silent enlist google tinsel banana" }, { input: "кот ток окт дом мод год" }, { input: "abc def", hidden: true }, { input: "ab ba ab BA cd dc", hidden: true }],
    },
    {
      id: "x2_4", title: "Журнал оценок", level: "Средняя",
      statement: `<p>Первая строка — n, далее n строк <code>Имя Предмет Оценка</code>. Для каждого ученика (по алфавиту) выведите <code>Имя средний_балл</code> с двумя знаками после точки. В последней строке — <code>Лучший: Имя</code> (наибольший средний; при равенстве — первый по алфавиту).</p>`,
      starter: py`
n = int(input())
marks = {}
`,
      solution: py`
n = int(input())
marks = {}
for _ in range(n):
    name, subject, mark = input().split()
    marks.setdefault(name, []).append(int(mark))
best, best_avg = None, -1
for name in sorted(marks):
    avg = sum(marks[name]) / len(marks[name])
    print(name, f"{avg:.2f}")
    if avg > best_avg:
        best, best_avg = name, avg
print("Лучший:", best)`,
      tests: [{ input: "5\nАлия математика 5\nЕрнур физика 4\nАлия физика 4\nЕрнур математика 5\nДана информатика 3" }, { input: "3\nB x 5\nA x 5\nC x 2" }, { input: "1\nМарат история 4", hidden: true }],
    },
    {
      id: "x2_5", title: "Общие друзья", level: "Средняя",
      statement: `<p>Первая строка — m, далее m пар <code>A B</code> (A и B дружат, дружба взаимная). Последняя строка — два имени. Выведите их общих друзей по алфавиту через пробел или <code>НЕТ</code>.</p>`,
      starter: py`
friends = {}
m = int(input())
`,
      solution: py`
friends = {}
m = int(input())
for _ in range(m):
    a, b = input().split()
    friends.setdefault(a, set()).add(b)
    friends.setdefault(b, set()).add(a)
x, y = input().split()
common = sorted(friends.get(x, set()) & friends.get(y, set()))
print(*common if common else ["НЕТ"])`,
      tests: [{ input: "5\nАлия Дана\nЕрнур Дана\nАлия Марат\nЕрнур Марат\nАлия Ернур\nАлия Ернур" }, { input: "2\nA B\nC D\nA C" }, { input: "3\nA B\nB C\nA C\nA Z", hidden: true }],
    },
    {
      id: "x2_6", title: "Два склада", level: "Средняя",
      statement: `<p>В двух строках — товары на первом и втором складе (через пробел, могут повторяться). Выведите три строки: <code>Оба: …</code>, <code>Только первый: …</code>, <code>Только второй: …</code> — товары по алфавиту без повторов; если товаров нет — после двоеточия ставится <code>-</code>.</p>`,
      starter: py`
a = set(input().split())
b = set(input().split())
`,
      solution: py`
a = set(input().split())
b = set(input().split())
for title, s in (("Оба", a & b), ("Только первый", a - b), ("Только второй", b - a)):
    print(title + ":", " ".join(sorted(s)) if s else "-")`,
      tests: [{ input: "мука сахар соль соль\nсахар чай мука" }, { input: "a b\na b" }, { input: "x\ny", hidden: true }],
    },
    {
      id: "x2_7", title: "Отчёт о продажах из файла", level: "Сложная",
      statement: `<p>В файле <code>sales.txt</code> каждая строка — <code>товар количество цена</code>, товар может повторяться. Посчитайте выручку по каждому товару (количество × цена) и выведите строки <code>товар выручка</code> по убыванию выручки (при равенстве — по алфавиту), а в конце — <code>Итого: X</code>. Пустые строки в файле пропускайте.</p>`,
      starter: py`
with open("sales.txt", encoding="utf-8") as f:
    lines = f.read().splitlines()
`,
      solution: py`
with open("sales.txt", encoding="utf-8") as f:
    lines = f.read().splitlines()
total = {}
for line in lines:
    if not line.strip():
        continue
    item, qty, price = line.split()
    total[item] = total.get(item, 0) + int(qty) * int(price)
for item, s in sorted(total.items(), key=lambda x: (-x[1], x[0])):
    print(item, s)
print("Итого:", sum(total.values()))`,
      tests: [
        { files: { "sales.txt": "хлеб 3 200\nмолоко 2 450\nхлеб 1 200\nсыр 1 2500" } },
        { files: { "sales.txt": "a 1 100\n\nb 2 50\nc 4 25" } },
        { files: { "sales.txt": "чай 10 900" }, hidden: true },
      ],
    },
    {
      id: "x2_8", title: "Словесная лестница", level: "Сложная",
      statement: `<p>В первой строке два слова одинаковой длины — начало и конец, во второй — словарь (слова через пробел). За шаг можно заменить одну букву так, чтобы получилось слово из словаря (конечное слово можно использовать, даже если его нет в словаре). Найдите длину самой короткой цепочки (считая начальное и конечное слово) или выведите −1. Подсказка: обход в ширину.</p>`,
      starter: py`
start, end = input().split()
words = set(input().split())
`,
      solution: py`
from collections import deque

start, end = input().split()
words = set(input().split()) | {end}
dist = {start: 1}
q = deque([start])
while q:
    w = q.popleft()
    if w == end:
        break
    for i in range(len(w)):
        for v in words:
            if len(v) == len(w) and v[:i] == w[:i] and v[i + 1:] == w[i + 1:] and v not in dist:
                dist[v] = dist[w] + 1
                q.append(v)
print(dist.get(end, -1))`,
      tests: [{ input: "hit cog\nhot dot dog lot log cog" }, { input: "кот дом\nкит кол ток" }, { input: "кот рот\nмост", hidden: true }, { input: "aaa aaa\nbbb", hidden: true }, { input: "мама папа\nпама папа мапа", hidden: true }],
    },
  ];

  for (const [mid, list] of Object.entries(T)) {
    const mod = window.COURSE.modules.find((m) => m.id === mid);
    if (mod) list.forEach((t) => mod.tasks.push(Object.assign({ x2: true, section: "⚡ Отработка 2.0 — повышенный уровень" }, t)));
  }
})();
