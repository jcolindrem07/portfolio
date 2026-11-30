import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SkillCard } from './SkillCard';

const MAX_ROWS = 4;

function getColumnsForViewport() {
	if (typeof window === 'undefined') return 6;
	if (window.matchMedia('(min-width: 768px)').matches) return 6;
	if (window.matchMedia('(min-width: 640px)').matches) return 4;
	return 3;
}

function useGridColumns() {
	const [cols, setCols] = useState(getColumnsForViewport);

	useEffect(() => {
		const mdQuery = window.matchMedia('(min-width: 768px)');
		const smQuery = window.matchMedia('(min-width: 640px)');

		const update = () => setCols(getColumnsForViewport());
		mdQuery.addEventListener('change', update);
		smQuery.addEventListener('change', update);
		return () => {
			mdQuery.removeEventListener('change', update);
			smQuery.removeEventListener('change', update);
		};
	}, []);

	return cols;
}

export function SkillsGrid({
	skills = [],
	previousLabel = 'Previous',
	nextLabel = 'Next',
}) {
	const cols = useGridColumns();
	const pageSize = cols * MAX_ROWS;
	const [page, setPage] = useState(0);

	const totalPages = Math.max(1, Math.ceil(skills.length / pageSize));
	const currentPage = Math.min(page, totalPages - 1);
	const start = currentPage * pageSize;
	const visibleSkills = skills.slice(start, start + pageSize);
	const hasPagination = totalPages > 1;

	return (
		<div className='flex flex-col gap-4'>
			<div className='flex items-center gap-2 sm:gap-4'>
				{hasPagination && (
					<button
						type='button'
						onClick={() =>
							setPage((prev) =>
								Math.max(0, Math.min(prev, totalPages - 1) - 1),
							)
						}
						disabled={currentPage === 0}
						aria-label={previousLabel}
						className='shrink-0 rounded-full border border-border bg-surface p-2 text-text transition hover:bg-accent hover:text-bg disabled:pointer-events-none disabled:opacity-35 sm:p-2.5'
					>
						<ChevronLeft size={20} />
					</button>
				)}

				<div className='grid flex-1 grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6'>
					{visibleSkills.map((skill) => (
						<SkillCard
							key={skill.id}
							title={skill.title}
							icon={skill.icon}
						/>
					))}
				</div>

				{hasPagination && (
					<button
						type='button'
						onClick={() =>
							setPage((prev) =>
								Math.min(
									totalPages - 1,
									Math.min(prev, totalPages - 1) + 1,
								),
							)
						}
						disabled={currentPage >= totalPages - 1}
						aria-label={nextLabel}
						className='shrink-0 rounded-full border border-border bg-surface p-2 text-text transition hover:bg-accent hover:text-bg disabled:pointer-events-none disabled:opacity-35 sm:p-2.5'
					>
						<ChevronRight size={20} />
					</button>
				)}
			</div>

			{hasPagination && (
				<div className='flex items-center justify-center gap-2'>
					{Array.from({ length: totalPages }).map((_, idx) => (
						<button
							key={idx}
							type='button'
							onClick={() => setPage(idx)}
							aria-label={`Page ${idx + 1}`}
							aria-current={
								idx === currentPage ? 'page' : undefined
							}
							className={`h-2 rounded-full transition-all ${
								idx === currentPage
									? 'w-6 bg-accent'
									: 'w-2 bg-border hover:bg-text-muted'
							}`}
						/>
					))}
				</div>
			)}
		</div>
	);
}
