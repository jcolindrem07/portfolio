import { ChevronDown, MapPin } from 'lucide-react';
import { resolveAssetUrl } from '../lib/supabase';
import { Monogram } from './Monogram';

export function EducationCard({
	institution,
	degree,
	fieldOfStudy,
	level,
	startDate,
	endDate,
	status,
	location,
	description,
	highlights = [],
	image,
	imageAlt,
	isExpanded,
	onToggleExpand,
}) {
	const resolvedImage = resolveAssetUrl(image);
	const hasDetails = Boolean(
		description || (highlights && highlights.length > 0),
	);

	return (
		<div className='rounded-2xl border border-border bg-surface p-6'>
			<div className='flex items-start justify-between gap-4'>
				<div className='flex items-center gap-4'>
					{resolvedImage ? (
						<img
							src={resolvedImage}
							alt={imageAlt || institution}
							className='h-10 w-auto max-w-[3rem] shrink-0 object-contain'
						/>
					) : (
						<Monogram className='h-10 w-10 shrink-0 text-text-muted/75' />
					)}
					<div>
						<h3 className='text-lg font-bold'>{degree}</h3>
						<p className='text-sm text-text-muted'>
							{institution}
							{level ? ` · ${level}` : ''}
							{status ? ` · ${status}` : ''}
						</p>
						<div className='mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted'>
							{(startDate || endDate) && (
								<span>
									{startDate}
									{startDate && endDate ? ' – ' : ''}
									{endDate}
								</span>
							)}
							{fieldOfStudy && <span>· {fieldOfStudy}</span>}
							{location && (
								<span className='inline-flex items-center gap-1'>
									<MapPin size={12} />
									{location}
								</span>
							)}
						</div>
					</div>
				</div>

				{hasDetails && (
					<button
						type='button'
						onClick={onToggleExpand}
						aria-label='Toggle details'
						aria-expanded={isExpanded}
						className='shrink-0 rounded-full bg-accent p-2 transition hover:opacity-80'
					>
						<ChevronDown
							size={20}
							className={`text-bg transition-transform ${
								isExpanded ? 'rotate-180' : ''
							}`}
						/>
					</button>
				)}
			</div>

			{isExpanded && hasDetails && (
				<div className='mt-4 border-t border-border pt-4'>
					{description && (
						<p className='mb-3 text-sm leading-relaxed text-text-muted'>
							{description}
						</p>
					)}
					{highlights.length > 0 && (
						<ul className='list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-muted'>
							{highlights.map((item, idx) => (
								<li key={idx}>{item}</li>
							))}
						</ul>
					)}
				</div>
			)}
		</div>
	);
}
