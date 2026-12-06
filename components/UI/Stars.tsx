type Props = {
    value: number
    onChange?: (n: number) => void   // omit it for a read-only display
    size?: string                    // tailwind text size
}

// Interactive when onChange is given, display-only otherwise
export default function Stars({ value, onChange, size = 'text-3xl' }: Props) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(n => (
                <button
                    key={n}
                    type="button"
                    disabled={!onChange}
                    onClick={() => onChange?.(n)}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                    className={`${size} leading-none ${n <= value ? 'text-yellow-400' : 'text-gray-300'} ${
                        onChange ? 'hover:scale-110 transition cursor-pointer' : 'cursor-default'
                    }`}
                >
                    ★
                </button>
            ))}
        </div>
    )
}