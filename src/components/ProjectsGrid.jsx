import { ProjectCard } from './ProjectCard';
import { HorizontalCarousel } from './HorizontalCarousel';

export function ProjectsGrid({
	projects,
	title,
	previousLabel,
	nextLabel,
}) {
	return (
		<HorizontalCarousel
			title={title}
			label={title}
			itemCount={projects.length}
			previousLabel={previousLabel}
			nextLabel={nextLabel}
		>
			{projects.map((project) => (
				<div
					key={project.id}
					className='w-[min(100%,27rem)] shrink-0 snap-start'
				>
					<ProjectCard {...project} />
				</div>
			))}
		</HorizontalCarousel>
	);
}
