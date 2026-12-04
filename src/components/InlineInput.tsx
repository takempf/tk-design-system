import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '../utils';

export interface InlineInputProps {
  readonly value: string;
  readonly onCommit: (value: string) => void;
  readonly 'aria-label': string;
  readonly placeholder?: string;
  readonly className?: string;
}

/** Text that can be edited in place, with the surrounding typography. */
export function InlineInput({
  value,
  onCommit,
  'aria-label': label,
  placeholder,
  className,
}: InlineInputProps) {
  const [edit, setEdit] = useState<{ initialValue: string; text: string } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const exitKey = useRef<'Enter' | 'Escape' | null>(null);
  const editing = edit !== null;
  const text = (edit?.text ?? value) || placeholder;

  useLayoutEffect(() => {
    if (editing && editor.current) {
      const input = editor.current;
      input.focus({ preventScroll: true });
      input.setSelectionRange(input.value.length, input.value.length);
    } else if (exitKey.current) {
      exitKey.current = null;
      trigger.current?.focus({ preventScroll: true });
    }
  }, [editing]);

  const begin = () => setEdit({ initialValue: value, text: value });

  return (
    <span className={cx('tk-inline-input', className)} data-editing={editing || undefined}>
      <button
        ref={trigger}
        type="button"
        className="tk-inline-input-value"
        title="Double-click to edit"
        aria-label={text ? undefined : label}
        aria-description="Press Enter to edit"
        onDoubleClick={begin}
        onClick={(event) => {
          if (event.detail === 0) begin();
        }}
      >
        {text?.endsWith('\n') ? `${text}\u200b` : text}
      </button>
      {edit && (
        <textarea
          ref={editor}
          className="tk-inline-input-editor"
          aria-label={label}
          placeholder={placeholder}
          value={edit.text}
          onChange={(event) => setEdit({ ...edit, text: event.target.value })}
          onBlur={() => {
            setEdit(null);
            if (
              exitKey.current !== 'Escape' &&
              edit.text !== edit.initialValue &&
              edit.text !== value
            ) {
              onCommit(edit.text);
            }
          }}
          onKeyDown={(event) => {
            // Safari may mark the key that ends composition with code 229.
            if (event.nativeEvent.isComposing || event.keyCode === 229) return;
            if (event.key !== 'Enter' && event.key !== 'Escape') return;
            event.preventDefault();
            exitKey.current = event.key;
            event.currentTarget.blur();
          }}
        />
      )}
    </span>
  );
}
