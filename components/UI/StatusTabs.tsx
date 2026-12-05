export type StatusTab<T extends string> = {
    key: T
    label: string
    badge: string          // tailwind classes for the count pill
}

type Props<T extends string> = {
    tabs: StatusTab<T>[]
    active: T
    counts: Record<T, number>
    onChange: (key: T) => void
}

// Generic over T so each page keeps its own union type ("pending" | "accepted" | ...)
export default function StatusTabs<T extends string>({ tabs, active, counts, onChange }: Props<T>) {
    return (
        <nav className="w-full">
            <ul className="flex border-b border-gray-300">
                {tabs.map(t => (
                    <li
                        key={t.key}
                        onClick={() => onChange(t.key)}
                        className={`flex-1 text-center font-bold cursor-pointer py-2 text-sm md:text-base ${
                            active === t.key
                                ? 'italic border-b-3 border-blue-600 text-blue-600 truncate'
                                : 'text-black'
                        }`}
                    >
                        {t.label}
                        <span className={`ml-2 py-0.5 px-2 rounded-full text-center text-sm ${t.badge}`}>
                            {counts[t.key]}
                        </span>
                    </li>
                ))}
            </ul>
        </nav>
    )
}