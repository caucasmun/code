export const EGE_TASKS = [
  { n: 1, title: 'Графы и таблицы дорог', area: 'Графы', templates: [
    { name: 'Перебор соответствий вершин', code: "from itertools import permutations\n\n# Заполни таблицу смежности для каждой вершины\ntable = ['12', '03', '12', '']\nedges = [('A', 'B'), ('B', 'C')]\n\nfor order in permutations('ABCD'):\n    pos = {letter: str(i) for i, letter in enumerate(order)}\n    if all(pos[v] in table[int(pos[u])] for u, v in edges):\n        print(''.join(order))" }
  ]},
  { n: 2, title: 'Таблицы истинности', area: 'Логика', templates: [
    { name: 'Перебор всех значений', code: "from itertools import product\n\ndef f(x, y, z):\n    return (x <= y) and (not z)\n\nfor x, y, z in product([0, 1], repeat=3):\n    if f(x, y, z):\n        print(x, y, z)" },
    { name: 'Поиск порядка столбцов', code: "from itertools import product, permutations\n\ndef f(x, y, z):\n    return (x or y) and not z\n\nrows = [(1, 0, 0), (0, 1, 0), (1, 1, 1)]\nfor order in permutations('xyz'):\n    result = [f(**dict(zip(order, row))) for row in rows]\n    if result == [1, 1, 0]:\n        print(''.join(order))" }
  ]},
  { n: 3, title: 'Электронные таблицы и ВПР', area: 'Таблицы', templates: [
    { name: 'Поиск значения в таблице (Python-аналог)', code: "products = {\n    101: ('Хлеб', 55),\n    102: ('Молоко', 89),\n    103: ('Яблоки', 120),\n}\narticle = 102\nname, price = products[article]\nprint('Товар:', name)\nprint('Цена:', price)\n\n# В таблице: =ВПР(D2;$Товар.$A$2:$F$61;3;0)" }
  ]},
  { n: 4, title: 'Условие Фано и кодирование', area: 'Кодирование', templates: [
    { name: 'Подсчёт длины кодового слова', code: "codes = {'A': '0', 'B': '10', 'C': '110', 'D': '111'}\nmessage = 'ABAC'\nencoded = ''.join(codes[ch] for ch in message)\nprint('Код:', encoded)\nprint('Длина:', len(encoded))\n\n# Проверяй, чтобы ни одно кодовое слово\n# не являлось началом другого." }
  ]},
  { n: 5, title: 'Алгоритмы с двоичной записью', area: 'Системы счисления', templates: [
    { name: 'Построение двоичной записи', code: "results = []\nfor n in range(1, 1000):\n    b = bin(n)[2:]\n    if n % 2 == 0:\n        b += '10'\n    else:\n        b += '01'\n    r = int(b, 2)\n    if r > 100:\n        results.append(r)\nprint(min(results))" }
  ]},
  { n: 6, title: 'Исполнитель Черепаха', area: 'Исполнители', templates: [
    { name: 'Расчёт площади прямоугольной сетки', code: "width = 20\nheight = 22\n# Число узлов сетки с границами\nprint((width + 1) * (height + 1))\n# Число внутренних клеток\nprint(width * height)\n\n# Для графической Черепахи в браузере\n# модуль turtle может быть недоступен." }
  ]},
  { n: 7, title: 'Объём информации: звук и изображения', area: 'Информация', templates: [
    { name: 'Размер звукового файла', code: "frequency = 32000\nbits = 16\nchannels = 2\nseconds = 147\nsize_bytes = frequency * bits * channels * seconds / 8\nprint('Кбайт:', size_bytes / 1024)" },
    { name: 'Сравнение изображений', code: "old = 1024 * 768 * 30\nnew = 800 * 600 * 28\ncount = 100\nsaved_kb = (old - new) * count / 8 / 1024\nprint('Экономия, Кбайт:', int(saved_kb))" }
  ]},
  { n: 8, title: 'Перебор слов и комбинаторика', area: 'Комбинаторика', templates: [
    { name: 'Перебор слов', code: "from itertools import product\nalphabet = 'АБВГ'\nk = 0\nfor letters in product(alphabet, repeat=4):\n    word = ''.join(letters)\n    if word[0] != 'А' and 'В' in word:\n        k += 1\nprint(k)" },
    { name: 'Перебор чисел в системе счисления', code: "from itertools import product\ndigits = '0123456789AB'\nk = 0\nfor row in product(digits, repeat=4):\n    number = ''.join(row)\n    if number[0] != '0' and number.count('7') == 1:\n        k += 1\nprint(k)" }
  ]},
  { n: 9, title: 'Обработка числовых таблиц', area: 'Файлы и таблицы', templates: [
    { name: 'Проверка строк файла', code: "from io import StringIO\ndata = '''1 2 3 4 5 6\n2 2 3 4 5 6\n1 1 1 2 3 4'''\nk = 0\nfor line in StringIO(data):\n    a = sorted(map(int, line.split()))\n    if len(a) == len(set(a)):\n        if 2 * (a[0] + a[-1]) > sum(a[1:-1]):\n            k += 1\nprint(k)\n\n# Для своего файла: open('9.txt')" },
    { name: 'Поиск повторений', code: "from collections import Counter\nrows = [[1, 1, 1, 2, 3, 4], [5, 5, 2, 2, 7, 8]]\nfor a in rows:\n    counts = Counter(a)\n    print('Тройки:', [x for x, c in counts.items() if c == 3])\n    print('Пары:', [x for x, c in counts.items() if c == 2])" }
  ]},
  { n: 10, title: 'Поиск информации в текстовом документе', area: 'Текст', templates: [
    { name: 'Подсчёт отдельных слов', code: "import re\ntext = 'Слово и ещё одно слово. И — союз.'\nword = 'и'\nfound = re.findall(r'(?iu)(?<!\\w)' + re.escape(word) + r'(?!\\w)', text)\nprint('Количество:', len(found))\n\n# Вставь текст нужного фрагмента в переменную text." }
  ]},
  { n: 11, title: 'Объём памяти и серийные номера', area: 'Информация', templates: [
    { name: 'Расчёт длины номера', code: "from math import ceil, log2\nalphabet_size = 157\ncount = 1000\nbytes_per_item = ceil(ceil(log2(alphabet_size)) / 8)\nprint('Байт на номер:', bytes_per_item)\nprint('Всего байт:', bytes_per_item * count)" }
  ]},
  { n: 12, title: 'Машина Тьюринга', area: 'Моделирование', templates: [
    { name: 'Симуляция ленты', code: "tape = list('  1011   ')\nhead = 2\n# Пример простого прохода по ленте\nwhile head < len(tape) and tape[head] != ' ':\n    tape[head] = '1' if tape[head] == '0' else '0'\n    head += 1\nprint(''.join(tape).strip())\n\n# Правила переходов удобно хранить в словаре." }
  ]},
  { n: 13, title: 'IP-адреса и маски подсети', area: 'Сети', templates: [
    { name: 'Адрес сети и диапазон', code: "from ipaddress import ip_network\nnet = ip_network('192.168.10.25/255.255.255.0', strict=False)\nprint('Сеть:', net.network_address)\nprint('Первый узел:', net[1])\nprint('Последний узел:', net[-2])\nprint('Broadcast:', net.broadcast_address)\nprint('Адресов:', net.num_addresses)" },
    { name: 'Поиск маски', code: "from ipaddress import ip_network\nip = '192.168.15.12'\nfor prefix in range(33):\n    net = ip_network(f'{ip}/{prefix}', strict=False)\n    if str(net.network_address) == '192.168.15.0':\n        print(prefix, net.netmask, net.num_addresses)" }
  ]},
  { n: 14, title: 'Системы счисления и разряды', area: 'Системы счисления', templates: [
    { name: 'Подсчёт цифр в системе', code: "number = 2 * 2187**5 + 729**4 - 243**3\nbase = 27\nk = 0\nwhile number > 0:\n    digit = number % base\n    if digit % 2 == 0 and digit > 9:\n        k += 1\n    number //= base\nprint(k)" },
    { name: 'Перебор неизвестной цифры', code: "digits = '0123456789ABCDEFGHIJKL'\nfor x in digits:\n    a = int('1' + x + '23', 22)\n    b = int('2' + x + '11', 22)\n    if (a + b) % 7 == 0:\n        print(x, (a + b) // 7)" }
  ]},
  { n: 15, title: 'Логические выражения и отрезки', area: 'Логика', templates: [
    { name: 'Поиск минимального отрезка', code: "def f(x, a, b):\n    p = 10 <= x <= 30\n    q = 20 <= x <= 40\n    r = a <= x <= b\n    return (p <= q) or r\n\nfor a in range(0, 50):\n    for b in range(a, 50):\n        if all(f(x, a, b) for x in range(0, 50)):\n            print(a, b, b - a)\n            break" },
    { name: 'Перебор параметра', code: "def f(x, a):\n    return (x % 3 == 0) <= (x + a > 20)\nfor a in range(100):\n    if all(f(x, a) for x in range(1, 100)):\n        print(a)" }
  ]},
  { n: 16, title: 'Рекурсивные алгоритмы', area: 'Рекурсия', templates: [
    { name: 'Рекурсия с мемоизацией', code: "from functools import lru_cache\n@lru_cache(None)\ndef f(n):\n    if n <= 1:\n        return 1\n    return n * f(n - 1)\n\nprint(f(10))" },
    { name: 'Две рекурсивные функции', code: "from functools import lru_cache\n@lru_cache(None)\ndef g(n):\n    if n <= 2: return n\n    return g(n - 1) + g(n - 2)\n@lru_cache(None)\ndef f(n):\n    return g(n - 1) + 1\nprint(f(12))" }
  ]},
  { n: 17, title: 'Обработка последовательностей и файлов', area: 'Файлы и таблицы', templates: [
    { name: 'Поиск подходящих пар', code: "data = [12, 33, 45, 66, 21, 99]\nminimum = min(data)\nresults = []\nfor i in range(len(data) - 1):\n    a, b = data[i], data[i + 1]\n    if a % 33 == minimum or b % 33 == minimum:\n        results.append(a + b)\nprint(len(results), max(results) if results else 0)\n\n# Для файла: data = [int(x) for x in open('17.txt')]" },
    { name: 'Проверка свойств чисел', code: "def f(x):\n    return 99 < abs(x) < 1000 and abs(x) % 10 == 5\na = [105, 230, -315, 47, 995]\nfor i in range(len(a) - 1):\n    if f(a[i]) + f(a[i + 1]) == 1:\n        print(a[i], a[i + 1])" }
  ]},
  { n: 18, title: 'Электронные таблицы: маршруты и динамика', area: 'Таблицы', templates: [
    { name: 'Динамическое программирование на сетке', code: "grid = [\n    [1, 3, 2, 4],\n    [2, 1, 5, 1],\n    [4, 2, 1, 3],\n]\ndp = [[0] * len(grid[0]) for _ in grid]\ndp[0][0] = grid[0][0]\nfor r in range(len(grid)):\n    for c in range(len(grid[0])):\n        if r: dp[r][c] = max(dp[r][c], dp[r-1][c] + grid[r][c])\n        if c: dp[r][c] = max(dp[r][c], dp[r][c-1] + grid[r][c])\nprint(dp[-1][-1])" }
  ]},
  { n: 19, title: 'Теория игр: одна куча', area: 'Теория игр', templates: [
    { name: 'Рекурсивная проверка выигрышной позиции', code: "from functools import lru_cache\n@lru_cache(None)\ndef game(s, moves):\n    if s <= 15: return moves % 2 == 0\n    if moves == 0: return False\n    next_positions = [s - 3, s - 7, s // 4]\n    outcomes = [game(x, moves - 1) for x in next_positions]\n    return any(outcomes) if (moves - 1) % 2 == 0 else all(outcomes)\nprint([s for s in range(16, 60) if game(s, 2)])" }
  ]},
  { n: 20, title: 'Теория игр: стратегия второго хода', area: 'Теория игр', templates: [
    { name: 'Проверка стратегии на 2 и 3 хода', code: "from functools import lru_cache\n@lru_cache(None)\ndef game(s, moves):\n    if s >= 50: return moves % 2 == 0\n    if moves == 0: return False\n    outcomes = [game(s + 1, moves - 1), game(s * 2, moves - 1)]\n    return any(outcomes) if (moves - 1) % 2 == 0 else all(outcomes)\nfor m in (2, 3):\n    print(m, [s for s in range(1, 50) if game(s, m)])" }
  ]},
  { n: 21, title: 'Теория игр: гарантированная победа', area: 'Теория игр', templates: [
    { name: 'Поиск выигрышных начальных значений', code: "from functools import lru_cache\n@lru_cache(None)\ndef game(a, b, moves):\n    if a + b >= 100: return moves % 2 == 0\n    if moves == 0: return False\n    outcomes = [game(a + 1, b, moves - 1), game(a, b + 1, moves - 1),\n                game(a * 2, b, moves - 1), game(a, b * 2, moves - 1)]\n    return any(outcomes) if (moves - 1) % 2 == 0 else all(outcomes)\nprint([b for b in range(1, 50) if game(10, b, 4)])" }
  ]},
  { n: 22, title: 'Обработка процессов и расписаний', area: 'Таблицы', templates: [
    { name: 'Вычисление времени завершения процессов', code: "tasks = {\n    'A': (2, []),\n    'B': (3, ['A']),\n    'C': (4, ['A']),\n    'D': (2, ['B', 'C']),\n}\nfinish = {}\nwhile len(finish) < len(tasks):\n    for name, (duration, deps) in tasks.items():\n        if name not in finish and all(dep in finish for dep in deps):\n            finish[name] = duration + max([finish[d] for d in deps], default=0)\nprint(finish)\nprint('Общее время:', max(finish.values()))" }
  ]},
  { n: 23, title: 'Количество программ и маршрутов', area: 'Рекурсия', templates: [
    { name: 'Подсчёт количества путей', code: "def f(a, b):\n    if a == b: return 1\n    if a > b or a == 7: return 0\n    return f(a + 1, b) + f(a + 3, b) + f(a * 2, b)\nprint(f(2, 15) * f(15, 25))" },
    { name: 'Маршрут через обязательное число', code: "def f(a, b):\n    if a == b: return 1\n    if a > b: return 0\n    return f(a + 1, b) + f(a + 2, b)\nprint(f(1, 7) * f(7, 12))" }
  ]}
];
