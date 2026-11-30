import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SectionHeading } from './SectionHeading';

export function HorizontalCarousel({
	children,
	title,
	label,
	previousLabel,
	nextLabel,
	itemCount,
}) {
	const trackRef = useRef(null);
	const [canScrollPrevious, setCanScrollPrevious] = useState(false);
	const [canScrollNext, setCanScrollNext] = useState(false);

	useEffect(() => {
		const track = trackRef.current;
		if (!track) return undefined;

		const updateControls = () => {
			setCanScrollPrevious(track.scrollLeft > 0);
			setCanScrollNext(
				track.scrollLeft + track.clientWidth < track.scrollWidth - 1,
			);
		};

		updateControls();
		track.addEventListener('scroll', updateControls, { passive: true });
		window.addEventListener('resize', updateControls);

		return () => {
			track.removeEventListener('scroll', updateControls);
			window.removeEventListener('resize', updateControls);
		};
	}, [itemCount]);

	const scroll = (direction) => {
		trackRef.current?.scrollBy({
			left: direction * trackRef.current.clientWidth * 0.85,
			behavior: 'smooth',
		});
	};

	return (
		<div>
			<div className='mb-8 flex flex-wrap items-center justify-between gap-3'>
				<SectionHeading
					title={title}
					count={itemCount}
					className='mb-0 text-2xl font-bold'
				/>
				{itemCount > 1 && (
					<div className='flex shrink-0 gap-2'>
						<button
							type='button'
							onClick={() => scroll(-1)}
							disabled={!canScrollPrevious}
							aria-label={previousLabel}
							className='rounded-full border border-border bg-surface p-2 text-text transition hover:bg-accent hover:text-bg disabled:pointer-events-none disabled:opacity-35'
						>
							<ChevronLeft size={20} />
						</button>
						<button
							type='button'
							onClick={() => scroll(1)}
							disabled={!canScrollNext}
							aria-label={nextLabel}
							className='rounded-full border border-border bg-surface p-2 text-text transition hover:bg-accent hover:text-bg disabled:pointer-events-none disabled:opacity-35'
						>
							<ChevronRight size={20} />
						</button>
					</div>
				)}
			</div>
			{itemCount > 0 && (
				<div
					ref={trackRef}
					role='region'
					aria-label={label}
					className='flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-3'
				>
					{children}
				</div>
			)}
		</div>
	);
}
