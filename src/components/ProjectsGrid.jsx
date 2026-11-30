import { ProjectCard } from './ProjectCard';

export function ProjectsGrid({ projects }) {
	return (
		<div className='grid gap-6 md:grid-cols-2'>
			{projects.map((project) => (
				<ProjectCard key={project.id} {...project} />
			))}
		</div>
	);
}
