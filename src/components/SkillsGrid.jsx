import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SectionHeading } from './SectionHeading';
import { SkillCard } from './SkillCard';

const MAX_ROWS = 3;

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
	title,
}) {
	const cols = useGridColumns();
	const pageSize = cols * MAX_ROWS;
	const [page, setPage] = useState(0);
	const [track, setTrack] = useState(null);

	const totalPages = Math.max(1, Math.ceil(skills.length / pageSize));
	const currentPage = Math.min(page, totalPages - 1);
	const hasPagination = totalPages > 1;

	useEffect(() => {
		if (!track) return;
		track.scrollTo({ left: 0 });
	}, [cols, track]);

	const goToPage = (nextPage) => {
		if (!track) return;
		const normalizedPage = (nextPage + totalPages) % totalPages;
		track.scrollTo({
			left: normalizedPage * track.clientWidth,
			behavior: 'smooth',
		});
		setPage(normalizedPage);
	};

	return (
		<div className='flex flex-col gap-4'>
			<div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
				<SectionHeading
					title={title}
					count={skills.length}
					className='mb-0 text-2xl font-bold'
				/>
				{hasPagination && (
					<div className='flex shrink-0 gap-2'>
						<button
							type='button'
							onClick={() => goToPage(currentPage - 1)}
							aria-label={previousLabel}
							className='rounded-full border border-border bg-surface p-2 text-text transition hover:bg-accent hover:text-bg'
						>
							<ChevronLeft size={20} />
						</button>
						<button
							type='button'
							onClick={() => goToPage(currentPage + 1)}
							aria-label={nextLabel}
							className='rounded-full border border-border bg-surface p-2 text-text transition hover:bg-accent hover:text-bg'
						>
							<ChevronRight size={20} />
						</button>
					</div>
				)}
			</div>

			<div>
				<div
					ref={setTrack}
					onScroll={(event) => {
						const slideWidth = event.currentTarget.clientWidth;
						if (slideWidth > 0) {
							setPage(
								Math.min(
									totalPages - 1,
									Math.round(
										event.currentTarget.scrollLeft /
											slideWidth,
									),
								),
							);
						}
					}}
					className='skills-carousel-track flex min-w-0 snap-x snap-mandatory touch-pan-x overflow-x-auto scroll-smooth'
				>
					{Array.from({ length: totalPages }, (_, pageIndex) => {
						const pageSkills = skills.slice(
							pageIndex * pageSize,
							(pageIndex + 1) * pageSize,
						);

						return (
							<div
								key={pageIndex}
								className='w-full flex-none snap-start'
							>
								<div className='grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6'>
									{pageSkills.map((skill) => (
										<SkillCard
											key={skill.id}
											title={skill.title}
											icon={skill.icon}
										/>
									))}
								</div>
							</div>
						);
					})}
				</div>

				{hasPagination && (
					<div className='mt-4 flex items-center justify-center gap-2'>
						{Array.from({ length: totalPages }).map((_, idx) => (
							<button
								key={idx}
								type='button'
								onClick={() => goToPage(idx)}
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
		</div>
	);
}
