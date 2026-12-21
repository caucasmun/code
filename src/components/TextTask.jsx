import { useEffect, useState } from 'react';

export default function TextTask({ task, isCompleted = false, onSolved }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setSelectedIndex(null);
    setFeedback(null);
  }, [task.id]);

  const handleOptionClick = (index) => {
    setSelectedIndex(index);
    if (index === task.correctOptionIndex) {
      setFeedback('correct');
      onSolved?.(task.id);
    } else {
      setFeedback('wrong');
    }
  };

  return <div className="practice text-task">
    <div className="practice__description">
      <h4 className="practice__title">{task.title}</h4>
      <p className="practice__text">{task.description}</p>
      {task.criteria ? <p className="practice__criteria"><strong>Критерий: </strong>{task.criteria}</p> : null}
      {feedback ? <div className={`feedback ${feedback === 'correct' ? 'feedback--success' : 'feedback--error'}`} role="status" aria-live="polite">
        <p className="feedback__title">{feedback === 'correct' ? 'Верно! 🎉' : 'Неправильно, попробуйте ещё раз.'}</p>
        {feedback === 'wrong' && task.hints?.length ? <p className="feedback__text">Подсказка: {task.hints[0]}</p> : null}
      </div> : null}
    </div>
    <div className="task-options">
      {task.options.map((option, index) => <button key={index} type="button" className={`task-option-btn ${isCompleted || feedback === 'correct' ? (index === task.correctOptionIndex ? 'correct' : '') : selectedIndex === index ? 'incorrect' : ''}`} onClick={() => handleOptionClick(index)} disabled={isCompleted || feedback === 'correct'}>
        {option}
      </button>)}
    </div>
    {isCompleted ? <span className="badge badge--success">Выполнено</span> : null}
  </div>;
}