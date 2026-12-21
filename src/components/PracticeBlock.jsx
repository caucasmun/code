import TextTask from './TextTask';
import PythonTask from './PythonTask';
import CodeTask from './CodeTask';

export default function PracticeBlock({ task, isCompleted = false, onSolved, language = 'javascript' }) {
  if (task.type === 'text') {
    return <div className="practice-block"><TextTask task={task} isCompleted={isCompleted} onSolved={onSolved} /></div>;
  }
  return <div className="practice-block">
    {language === 'python'
      ? <PythonTask task={task} isCompleted={isCompleted} onSolved={onSolved} />
      : <CodeTask task={task} isCompleted={isCompleted} onSolved={onSolved} />}
  </div>;
}