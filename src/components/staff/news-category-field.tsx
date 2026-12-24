import { useId, useState } from 'react';
import { Plus } from 'lucide-react';

export function NewsCategoryField({
  value,
  categories,
  onChange,
  onAdd,
}: {
  value: string;
  categories: string[];
  onChange: (value: string) => void;
  onAdd: (value: string) => void;
}) {
  const id = useId();
  const [selected, setSelected] = useState(value);
  const [draft, setDraft] = useState<string>();
  const known =
    selected && !categories.includes(selected)
      ? [selected, ...categories]
      : categories;
  const trimmed = draft?.trim() ?? '';
  function choose(name: string) {
    setSelected(name);
    onChange(name);
    setDraft(undefined);
  }
  function add() {
    if (!trimmed) return;
    const name =
      known.find(
        (entry) =>
          entry.toLocaleLowerCase('ru') === trimmed.toLocaleLowerCase('ru'),
      ) ?? trimmed;
    onAdd(name);
    choose(name);
  }

  return (
    <div className="staff-field news-category-field" data-wide="true">
      <label htmlFor={id}>Рубрика</label>
      <div className="news-category-row">
        <select
          id={id}
          value={selected}
          required
          disabled={draft !== undefined}
          aria-describedby={id + '-help'}
          onChange={(event) => choose(event.target.value)}
        >
          <option value="" disabled>
            Выберите рубрику
          </option>
          {known.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        {draft === undefined && (
          <button
            className="news-secondary-action"
            type="button"
            onClick={() => {
              setDraft('');
              onChange('');
            }}
          >
            <Plus size={16} /> Новая рубрика
          </button>
        )}
      </div>
      {draft !== undefined && (
        <div className="news-category-create">
          <label htmlFor={id + '-new'}>Название новой рубрики</label>
          <div className="news-category-row">
            <input
              id={id + '-new'}
              autoFocus
              maxLength={100}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === 'Enter' || event.key === 'Escape') {
                  event.preventDefault();
                  if (event.key === 'Enter') add();
                  else choose(selected);
                }
              }}
            />
            <button
              type="button"
              className="news-secondary-action"
              disabled={!trimmed}
              onClick={add}
            >
              Добавить
            </button>
            <button
              type="button"
              className="news-preview-toggle"
              onClick={() => choose(selected)}
            >
              Отмена
            </button>
          </div>
        </div>
      )}
      <small className="staff-hint" id={id + '-help'}>
        После публикации запись появится в разделе «Новости». Рубрика помогает
        читателям найти её в общей ленте.
      </small>
    </div>
  );
}
