import { useState } from 'react';
import { EducationCard } from './EducationCard';

export function EducationList({ items = [], emptyLabel = 'No education entries added yet.' }) {
	const [expandedId, setExpandedId] = useState(null);

	if (items.length === 0) {
		return (
			<div className='rounded-2xl border border-border bg-surface p-8 text-center text-sm text-text-muted'>
				{emptyLabel}
			</div>
		);
	}

	const toggleExpand = (id) => {
		setExpandedId((current) => (current === id ? null : id));
	};

	return (
		<div className='flex flex-col gap-6'>
			{items.map((item) => {
				const isExpanded = expandedId === item.id;
				const isHidden = expandedId !== null && !isExpanded;

				return (
					<div
						key={item.id}
						aria-hidden={isHidden}
						className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
							isHidden
								? 'pointer-events-none grid-rows-[0fr] opacity-0'
								: 'grid-rows-[1fr] opacity-100'
						}`}
					>
						<div className='overflow-hidden'>
							<EducationCard
								{...item}
								isExpanded={isExpanded}
								onToggleExpand={() => toggleExpand(item.id)}
							/>
						</div>
					</div>
				);
			})}
		</div>
	);
}
