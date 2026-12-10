
// A grey pulsing block shown while data loads, so the layout does not jump when it arrives
export default function Skeleton({ className = '' }: { className?: string }) {
    return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-gray-200 ${className}`} />
}