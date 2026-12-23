import { useEffect, useId, useState } from 'react';
import { Mark, type Editor, type JSONContent } from '@tiptap/core';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Italic,
  Heading2,
  Quote,
  List,
  ListOrdered,
  Undo2,
  Redo2,
  Eye,
  Pencil,
} from 'lucide-react';
import { NewsBody } from '@/components/elements/news-body';
import {
  formattedNewsHtml,
  newsBodyEnd,
  newsBodyStart,
} from '@/utils/news-body';

const fonts = { sans: 'Шрифт сайта', serif: 'Georgia', arial: 'Arial' };
const sizes = { normal: 'Обычный', small: 'Мелкий', large: 'Крупный' };

function typographyMark(
  name: string,
  attribute: string,
  options: Record<string, string>,
) {
  return Mark.create({
    name,
    addAttributes: () => ({
      value: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute(attribute),
        renderHTML: ({ value }) =>
          Object.hasOwn(options, value) ? { [attribute]: value } : {},
      },
    }),
    parseHTML: () =>
      Object.keys(options).map((value) => ({
        tag: `span[${attribute}="${value}"]`,
      })),
    renderHTML: ({ HTMLAttributes }) => ['span', HTMLAttributes, 0],
  });
}

const extensions = [
  StarterKit.configure({
    heading: { levels: [2] },
    link: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    trailingNode: false,
  }),
  typographyMark('newsFont', 'data-news-font', fonts),
  typographyMark('newsSize', 'data-news-size', sizes),
];

function initialContent(body: string): string | JSONContent {
  const html = formattedNewsHtml(body);
  return (
    html ?? {
      type: 'doc',
      content: body.split(/\r?\n/).map((text) => ({
        type: 'paragraph',
        content: text ? [{ type: 'text', text }] : [],
      })),
    }
  );
}

function serialize(editor: Editor) {
  if (!editor.getText().trim()) return '';
  const blocks = editor.state.doc.content.content;
  if (
    blocks.every(
      (block) =>
        block.type.name === 'paragraph' &&
        block.content.content.every(
          (node) => node.isText && !node.marks.length,
        ),
    )
  ) {
    return blocks.map((block) => block.textContent).join('\n');
  }
  return newsBodyStart + editor.getHTML() + newsBodyEnd;
}

export default function NewsBodyEditor({
  value,
  disabled,
  onChange,
}: {
  value: string;
  disabled: boolean;
  onChange: (body: string) => void;
}) {
  const labelId = useId();
  const [preview, setPreview] = useState(false);
  const [initial] = useState(() => initialContent(value));
  const editor = useEditor({
    extensions,
    content: initial,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        class: 'news-prose news-writing-area',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-required': 'true',
        'aria-labelledby': labelId,
      },
    },
    onUpdate: ({ editor }) => onChange(serialize(editor)),
  });
  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);
  if (!editor) return <p role="status">Загрузка редактора…</p>;

  const tools = [
    {
      label: 'Полужирный',
      icon: Bold,
      mark: 'bold',
      action: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: 'Курсив',
      icon: Italic,
      mark: 'italic',
      action: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: 'Подзаголовок',
      icon: Heading2,
      mark: 'heading',
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      label: 'Цитата',
      icon: Quote,
      mark: 'blockquote',
      action: () => editor.chain().focus().toggleBlockquote().run(),
    },
    {
      label: 'Маркированный список',
      icon: List,
      mark: 'bulletList',
      action: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      label: 'Нумерованный список',
      icon: ListOrdered,
      mark: 'orderedList',
      action: () => editor.chain().focus().toggleOrderedList().run(),
    },
  ];
  return (
    <div className="staff-field news-editor" data-wide="true">
      <div className="news-editor-heading">
        <span id={labelId}>Текст новости</span>
        <button
          type="button"
          className="news-preview-toggle"
          aria-pressed={preview}
          onClick={() => setPreview(!preview)}
        >
          {preview ? <Pencil size={16} /> : <Eye size={16} />}
          {preview ? 'Вернуться к тексту' : 'Предпросмотр'}
        </button>
      </div>
      <div className="news-editor-frame">
        <div hidden={preview}>
          <div
            className="news-editor-tools"
            role="group"
            aria-label="Форматирование текста"
          >
            {(
              [
                ['newsFont', 'Шрифт', fonts, 'sans'],
                ['newsSize', 'Размер текста', sizes, 'normal'],
              ] as const
            ).map(([mark, label, options, fallback]) => (
              <label key={mark}>
                <span>{label}</span>
                <select
                  aria-label={label}
                  value={editor.getAttributes(mark).value ?? fallback}
                  onChange={(event) => {
                    const selected = event.target.value;
                    const chain = editor.chain().focus();
                    if (selected === fallback) chain.unsetMark(mark).run();
                    else chain.setMark(mark, { value: selected }).run();
                  }}
                >
                  {Object.entries(options).map(([key, text]) => (
                    <option value={key} key={key}>
                      {text}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <div className="news-tool-buttons">
              {tools.map(({ label, icon: Icon, mark, action }) => (
                <button
                  type="button"
                  key={mark}
                  title={label}
                  aria-label={label}
                  aria-pressed={editor.isActive(mark)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={action}
                >
                  <Icon size={18} />
                </button>
              ))}
              {(['undo', 'redo'] as const).map((action) => {
                const label =
                  action === 'undo' ? 'Отменить правку' : 'Повторить правку';
                const Icon = action === 'undo' ? Undo2 : Redo2;
                return (
                  <button
                    type="button"
                    key={action}
                    title={label}
                    aria-label={label}
                    disabled={!editor.can()[action]()}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => editor.chain().focus()[action]().run()}
                  >
                    <Icon size={18} />
                  </button>
                );
              })}
            </div>
          </div>
          <EditorContent editor={editor} />
        </div>
        {preview && (
          <div
            className="news-editor-preview"
            role="region"
            aria-label="Предпросмотр текста"
          >
            {editor.getText().trim() ? (
              <NewsBody body={serialize(editor)} />
            ) : (
              'Введите текст новости, чтобы увидеть его здесь.'
            )}
          </div>
        )}
      </div>
    </div>
  );
}
