import TextTask from './TextTask';
import PythonTask from './PythonTask';

export default function PracticeBlock({ task, isCompleted = false, onSolved }) {
  if (task.type === 'text') {
    return <div className="practice-block"><TextTask task={task} isCompleted={isCompleted} onSolved={onSolved} /></div>;
  }
  return <div className="practice-block">
    <PythonTask task={task} isCompleted={isCompleted} onSolved={onSolved} />
  </div>;
}
