import { useState, useRef, useEffect } from 'react'

export default function EditableField({
  value,
  onSave,
  isAdmin = false,
  multiline = false,
  placeholder = 'Click to edit...',
  className = '',
  inputClassName = '',
  rows = 3,
  as: Tag = 'span',
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(value ?? '')
  const inputRef = useRef(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      if (typeof inputRef.current.select === 'function' && !multiline) {
        inputRef.current.select()
      }
    }
  }, [isEditing, multiline])

  if (!isAdmin) {
    return <Tag className={className}>{value || placeholder}</Tag>
  }

  const commit = () => {
    setIsEditing(false)
    if (draft !== value) {
      onSave(draft)
    }
  }

  const cancel = () => {
    setDraft(value ?? '')
    setIsEditing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      cancel()
    } else if (!multiline && e.key === 'Enter') {
      e.preventDefault()
      e.stopPropagation()
      commit()
    } else if (multiline && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      e.stopPropagation()
      commit()
    }
  }

  if (isEditing) {
    if (multiline) {
      return (
        <textarea
          ref={inputRef}
          rows={rows}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          onClick={(e) => e.stopPropagation()}
          placeholder={placeholder}
          className={`w-full bg-[var(--bg-elevated)] border border-[var(--accent)] rounded-lg px-2.5 py-1.5 text-[var(--text-primary)] outline-none shadow-inner font-inherit resize-y select-text ${inputClassName}`}
        />
      )
    }

    return (
      <input
        ref={inputRef}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
        placeholder={placeholder}
        className={`w-full bg-[var(--bg-elevated)] border border-[var(--accent)] rounded-md px-2 py-0.5 text-[var(--text-primary)] outline-none shadow-inner font-inherit select-text ${inputClassName}`}
      />
    )
  }

  return (
    <Tag
      onClick={(e) => {
        e.stopPropagation()
        setDraft(value ?? '')
        setIsEditing(true)
      }}
      title="Click to edit"
      className={`admin-editable ${!value ? 'italic text-[var(--text-muted)]' : ''} ${className}`}
    >
      {value || placeholder}
    </Tag>
  )
}
