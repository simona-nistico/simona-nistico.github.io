export type Field = { name: string, label: string, help?: string, required?: boolean } & (
  | { kind: 'text' | 'textarea' | 'date' | 'number' | 'checkbox' | 'url' | 'lines' | 'years' }
  | { kind: 'select', options: { value: string, label: string }[] | 'topics' }
)
type Obj = Record<string, unknown>
/** What is in the form: text for every field, true or false for the checkboxes. */
export type Draft = Record<string, string | boolean>

/** Names may point inside a group, like "links.email". */
function read(value: object, name: string): unknown {
  return name.split('.').reduce<unknown>((v, key) => (v as Obj | undefined)?.[key], value)
}

function write(value: Obj, name: string, v: unknown): Obj {
  const [key, ...rest] = name.split('.')
  return { ...value, [key]: rest.length ? write((value[key] ?? {}) as Obj, rest.join('.'), v) : v }
}

export function toDraft(fields: Field[], value: object): Draft {
  return Object.fromEntries(fields.map((f) => {
    const v = read(value, f.name)
    if (f.kind === 'checkbox') { return [f.name, v === true] }
    if (Array.isArray(v)) { return [f.name, v.join(f.kind === 'lines' ? '\n' : ', ')] }
    return [f.name, v === null || v === undefined ? '' : String(v)]
  }))
}

const isYear = (s: string): boolean => /^(?:19|20)\d{2}$/.test(s)

function parse(field: Field, input: string | boolean): { value: unknown, error?: string } {
  if (typeof input === 'boolean') { return { value: input } }
  const text = input.trim()
  if (field.required && !text) { return { value: null, error: 'Fill in this field.' } }
  switch (field.kind) {
    case 'lines': return { value: text.split('\n').map(l => l.trim()).filter(Boolean) }
    case 'years': {
      const years = text.split(/[\s,;]+/).filter(Boolean)
      return years.every(isYear)
        ? { value: years.map(Number) }
        : { value: null, error: 'Write the years separated by commas, for example 2024, 2025.' }
    }
    case 'number':
      if (!text) { return { value: null } }
      return /^\d{1,9}$/.test(text) ? { value: Number(text) } : { value: null, error: 'Write a whole number.' }
    case 'url':
      return !text || /^https?:\/\/\S+$/i.test(text) || /^\/(?!\/)\S*$/.test(text)
        ? { value: text }
        : { value: null, error: 'Write a full address starting with https://, or a path of this site starting with /.' }
    default: return { value: text }
  }
}

/** The value to save, on top of `base` so nothing the form does not show gets lost; or the errors by field. */
export function fromDraft(fields: Field[], draft: Draft, base: object): { value: Obj, errors: Record<string, string> } {
  let value = { ...base } as Obj
  const errors: Record<string, string> = {}
  for (const f of fields) {
    const result = parse(f, draft[f.name])
    if (result.error) { errors[f.name] = result.error }
    else { value = write(value, f.name, result.value) }
  }
  return { value, errors }
}
