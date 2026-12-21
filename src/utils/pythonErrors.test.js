import { describe, expect, it } from 'vitest';
import { explainPythonError } from './pythonErrors';

describe('explainPythonError', () => {
  it('explains a NameError and extracts the source line', () => {
    const result = explainPythonError('Traceback (most recent call last):\n  File "<exec>", line 3, in <module>\nNameError: name \'scoree\' is not defined');
    expect(result.title).toBe('Неизвестное имя');
    expect(result.line).toBe(3);
    expect(result.hint).toContain('переменную');
  });

  it('explains indentation errors', () => {
    const result = explainPythonError('IndentationError: unexpected indent');
    expect(result.title).toBe('Ошибка отступа');
  });

  it('explains execution timeouts', () => {
    const result = explainPythonError('ExecutionTimeout: Выполнение программы заняло слишком много времени');
    expect(result.title).toBe('Превышено время выполнения');
  });

  it('keeps an understandable fallback for unknown errors', () => {
    const result = explainPythonError('Some unexpected runtime issue');
    expect(result.title).toBe('Ошибка выполнения');
    expect(result.message).toBe('Some unexpected runtime issue');
  });
});
