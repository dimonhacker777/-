import React, { useState, useEffect } from 'react';
import './App.css';
function App() {
  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem('goals');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  useEffect(() => {
    localStorage.setItem('goals', JSON.stringify(goals));
  }, [goals]);
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const newGoal = {
      id: Date.now(),
      title: trimmed,
      deadline: deadline || null,
      progress: 0,
      done: false,
      createdAt: new Date().toISOString(),
    };
    setGoals([...goals, newGoal]);
    setTitle('');
    setDeadline('');
  };
  const removeGoal = (id) => {
    setGoals(goals.filter((g) => g.id !== id));
  };
  const toggleDone = (id) => {
    setGoals(
      goals.map((g) => {
        if (g.id !== id) return g;
        const newDone = !g.done;
        return {
          ...g,
          done: newDone,
          progress: newDone ? 100 : g.progress,
        };
      })
    );
  };
  const updateProgress = (id, value) => {
    const num = Math.max(0, Math.min(100, Number(value)));
    setGoals(
      goals.map((g) =>
        g.id === id
          ? { ...g, progress: num, done: num === 100 }
          : g
      )
    );
  };
  const startEdit = (goal) => {
    setEditingId(goal.id);
    setEditValue(goal.title);
  };
  const saveEdit = (id) => {
    const trimmed = editValue.trim();
    if (trimmed) {
      setGoals(
        goals.map((g) =>
          g.id === id ? { ...g, title: trimmed } : g
        )
      );
    }
    setEditingId(null);
    setEditValue('');
  };
  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };
  const handleEditKeyDown = (e, id) => {
    if (e.key === 'Enter') saveEdit(id);
    if (e.key === 'Escape') cancelEdit();
  };
  const doneCount = goals.filter((g) => g.done).length;
  const activeCount = goals.length - doneCount;
  const avgProgress =
    goals.length > 0
      ? Math.round(
          goals.reduce((acc, g) => acc + g.progress, 0) / goals.length
        )
      : 0;
  const filteredGoals = goals.filter((g) => {
    if (filter === 'active') return !g.done;
    if (filter === 'done') return g.done;
    return true;
  });

  const isOverdue = (goal) => {
    if (!goal.deadline || goal.done) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(goal.deadline) < today;
  };
  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('ru-RU');
  };
  return (
    <div className="app">
      <h1>Список целей</h1>
      <form className="add-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Название цели"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
        <button type="submit">Добавить</button>
      </form>

      <div className="filters">
        <button
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          Все ({goals.length})
        </button>
        <button
          className={filter === 'active' ? 'active' : ''}
          onClick={() => setFilter('active')}
        >
          Активные ({activeCount})
        </button>
        <button
          className={filter === 'done' ? 'active' : ''}
          onClick={() => setFilter('done')}
        >
          Выполненные ({doneCount})
        </button>
      </div>
      <ul className="list">
        {filteredGoals.map((goal) => (
          <li 
            key={goal.id} 
            className={[
              goal.done ? 'done' : '',
              isOverdue(goal) ? 'overdue' : '',
            ].join(' ')}
          >
            <input
              type="checkbox"
              checked={goal.done}
              onChange={() => toggleDone(goal.id)}
            />
            <div className="goal-body">
              {editingId === goal.id ? (
                <input
                  className="edit-input"
                  value={editValue}
                  autoFocus
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => handleEditKeyDown(e, goal.id)}
                  onBlur={() => saveEdit(goal.id)}
                />
              ) : (
                <span
                  className="goal-title"
                  onDoubleClick={() => startEdit(goal)}
                  title="Двойной клик для редактирования"
                >
                  {goal.title}
                </span>
              )}
              <div className="goal-meta">
                <span>
                  {formatDate(goal.deadline)}
                  {isOverdue(goal) && (
                    <span className="overdue-label"> просрочено</span>
                  )}
                </span>
                <span className="progress-value">{goal.progress}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={goal.progress}
                onChange={(e) => updateProgress(goal.id, e.target.value)}
                className="progress-slider"
              />
            </div>
            <button
              className="delete-btn"
              onClick={() => removeGoal(goal.id)}
            >
              Х
            </button>
          </li>
        ))}
      </ul>
      {filteredGoals.length === 0 && <p className="empty">Целей нет</p>}
      <div className="footer">
        <span>
          Активных: {activeCount} | Выполнено: {doneCount} |
          Средний прогресс: {avgProgress}%
        </span>
      </div>
    </div>
  );
}
export default App;