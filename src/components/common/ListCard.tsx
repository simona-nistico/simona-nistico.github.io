interface Row {
  key: string
  title: React.ReactNode
  detail?: React.ReactNode
  aside?: React.ReactNode
}

/** Bordered list of rows (title, detail line, right-aligned note). */
const ListCard = ({ rows }: { rows: Row[] }) => (
  <ul className="divide-y divide-border/60 rounded-xl border border-border/60 bg-background/70 shadow-sm">
    {rows.map(r => (
      <li key={r.key} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
        <div className="min-w-0">
          <p className="font-semibold text-foreground">{r.title}</p>
          {r.detail && <p className="text-sm text-muted-foreground">{r.detail}</p>}
        </div>
        {r.aside && <div className="shrink-0 text-sm text-secondary-500">{r.aside}</div>}
      </li>
    ))}
  </ul>
)

export default ListCard
