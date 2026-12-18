import { Link } from 'react-router-dom';
import {
	ArrowRight,
	ExternalLink,
	Code2,
	Images,
	Video,
	FileText,
} from 'lucide-react';
import { resolveAssetUrl } from '../lib/supabase';
import { Monogram } from './Monogram';

// Falls back to a plain placeholder block when a project has no
// screenshot yet, instead of rendering a broken <img>.
export function ProjectCard({
	id,
	title,
	description,
	tags = [],
	image,
	imageAlt,
	logo,
	logoAlt,
	organization,
	live_url,
	repo_url,
	galleryCount = 0,
	hasVideo = false,
	hasDocument = false,
	viewDetailsLabel = 'View project',
	liveDemoLabel = 'Live Demo',
	sourceCodeLabel = 'Source Code',
}) {
	const resolvedImage = resolveAssetUrl(image);
	const resolvedLogo = resolveAssetUrl(logo);
	const detailHref = `/projects/${id}`;

	return (
		<div className='flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-6'>
			<Link
				to={detailHref}
				className='group block overflow-hidden rounded-lg'
			>
				{resolvedImage ? (
					<img
						src={resolvedImage}
						alt={imageAlt}
						className='mb-2 aspect-video w-full rounded-lg object-cover transition duration-300 group-hover:scale-[1.02]'
						loading='lazy'
					/>
				) : (
					<div className='mb-2 flex aspect-video w-full items-center justify-center rounded-lg bg-bg text-text-muted/65'>
						<Monogram className='h-20 w-20' />
					</div>
				)}
			</Link>

			{resolvedLogo && (
				<div className='flex items-center gap-2'>
					<img
						src={resolvedLogo}
						alt={logoAlt}
						className='h-5 w-auto object-contain'
					/>
					<span className='text-xs text-text-muted'>{logoAlt}</span>
				</div>
			)}

			{organization && (
				<p className='text-xs font-medium text-text-muted'>
					{organization}
				</p>
			)}

			<Link to={detailHref} className='hover:opacity-80'>
				<h3 className='text-lg font-bold'>{title}</h3>
			</Link>

			<p className='text-sm leading-relaxed text-text-muted'>
				{description}
			</p>

			{(galleryCount > 0 || hasVideo || hasDocument) && (
				<div className='flex flex-wrap gap-2 text-xs text-text-muted'>
					{galleryCount > 0 && (
						<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2.5 py-1'>
							<Images size={12} /> {galleryCount}
						</span>
					)}
					{hasVideo && (
						<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2.5 py-1'>
							<Video size={12} /> Video
						</span>
					)}
					{hasDocument && (
						<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2.5 py-1'>
							<FileText size={12} /> Docs
						</span>
					)}
				</div>
			)}

			<div className='mt-auto flex flex-wrap gap-2 pt-2'>
				{tags.map((tag) => (
					<span
						key={tag}
						className='rounded-full bg-bg px-3 py-1 text-xs font-medium text-text-muted'
					>
						{tag}
					</span>
				))}
			</div>

			<div className='flex flex-wrap items-center justify-between gap-2 pt-2'>
				<div className='flex flex-wrap gap-2'>
					{live_url && (
						<a
							href={live_url}
							target='_blank'
							rel='noreferrer'
							className='inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3 py-2 text-xs font-semibold text-text transition hover:opacity-80'
						>
							<ExternalLink size={13} />
							{liveDemoLabel}
						</a>
					)}
					{repo_url && (
						<a
							href={repo_url}
							target='_blank'
							rel='noreferrer'
							className='inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3 py-2 text-xs font-semibold text-text transition hover:opacity-80'
						>
							<Code2 size={13} />
							{sourceCodeLabel}
						</a>
					)}
				</div>

				<Link
					to={detailHref}
					className='ml-auto inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-xs font-semibold text-bg transition hover:bg-accent-hover'
				>
					{viewDetailsLabel}
					<ArrowRight size={14} />
				</Link>
			</div>
		</div>
	);
}
