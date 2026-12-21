const ERROR_GUIDES = [
  { pattern: /SyntaxError:\s*(.+)/i, title: 'Синтаксическая ошибка', hint: 'Проверь кавычки, скобки, двоеточия и правильность записи команды.' },
  { pattern: /IndentationError:\s*(.+)/i, title: 'Ошибка отступа', hint: 'В Python отступы важны. Внутри одного блока используй одинаковый отступ — обычно 4 пробела.' },
  { pattern: /NameError:\s*name ['"](.+?)['"] is not defined/i, title: 'Неизвестное имя', hint: 'Python не знает такую переменную или функцию. Проверь написание и убедись, что она создана до использования.' },
  { pattern: /TypeError:\s*(.+)/i, title: 'Несовместимые типы данных', hint: 'Проверь, подходят ли типы значений для этой операции. Например, строку и число не всегда можно складывать.' },
  { pattern: /ZeroDivisionError/i, title: 'Деление на ноль', hint: 'Нельзя делить число на 0. Проверь значение делителя перед вычислением.' },
  { pattern: /IndexError/i, title: 'Индекс вне диапазона', hint: 'Ты обращаешься к элементу списка, которого нет. Индексация начинается с нуля.' },
  { pattern: /KeyError:\s*['"]?(.+?)['"]?$/i, title: 'Ключ не найден', hint: 'Проверь, существует ли такой ключ в словаре.' },
  { pattern: /ValueError:\s*(.+)/i, title: 'Неподходящее значение', hint: 'Значение имеет правильный тип, но его содержимое не подходит для этой операции.' },
  { pattern: /ModuleNotFoundError|ImportError/i, title: 'Модуль не найден', hint: 'Этот модуль недоступен в текущей среде Python. Проверь название или используй уже изученные средства языка.' },
];

export function explainPythonError(rawError) {
  const source = String(rawError || 'Неизвестная ошибка');
  const lineMatch = source.match(/File ["'][^"']+["'], line (\d+)/) || source.match(/line (\d+)/i);
  const line = lineMatch ? Number(lineMatch[1]) : null;
  const lines = source.split('\n').map((item) => item.trim()).filter(Boolean);
  const pythonLine = [...lines].reverse().find((item) => /^(SyntaxError|IndentationError|NameError|TypeError|ZeroDivisionError|IndexError|KeyError|ValueError|ModuleNotFoundError|ImportError|RuntimeError|EOFError|KeyboardInterrupt):/.test(item));
  const detail = pythonLine || lines[lines.length - 1] || 'Не удалось определить причину ошибки.';
  const guide = ERROR_GUIDES.find((item) => item.pattern.test(detail));

  if (guide) {
    return { title: guide.title, message: detail.replace(/^[A-Za-z]+Error:\s*/, ''), hint: guide.hint, line };
  }

  if (/executiontimeout|слишком много времени|бесконечный цикл/i.test(source)) {
    return { title: 'Превышено время выполнения', message: 'Программа выполнялась слишком долго.', hint: 'Проверь условия циклов while и убедись, что цикл может завершиться.', line };
  }

  if (/runtime.?load|загрузить среду python|подключение к интернету/i.test(source)) {
    return { title: 'Не удалось загрузить Python', message: 'Среда Python пока недоступна.', hint: 'Проверь подключение к интернету и попробуй запустить программу ещё раз.', line: null };
  }

  return { title: 'Ошибка выполнения', message: detail.replace(/^PythonError:\s*/, ''), hint: 'Посмотри на указанную строку и проверь названия переменных, типы данных и последовательность команд.', line };
}
