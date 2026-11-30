export function SectionHeading({
	title,
	count,
	level = 2,
	className = 'mb-8 text-2xl font-bold',
}) {
	const Heading = level === 3 ? 'h3' : 'h2';

	return (
		<Heading className={`flex items-center gap-3 ${className}`}>
			{title}
			<span className='inline-flex min-w-7 items-center justify-center rounded-full border border-border bg-surface px-2 py-1 text-xs font-semibold text-text-muted'>
				{count}
			</span>
		</Heading>
	);
}
