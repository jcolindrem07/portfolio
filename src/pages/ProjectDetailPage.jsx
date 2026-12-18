import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import {
	ArrowLeft,
	ChevronLeft,
	ChevronRight,
	Code2,
	ExternalLink,
	FileDown,
	FileText,
	Loader2,
	Video,
	X,
} from 'lucide-react';
import { useLanguage } from '../lang/LanguageContext';
import { usePortfolio } from '../context/portfolioStore';
import { useToast } from '../context/toastStore';
import { resolveAssetUrl } from '../lib/supabase';
import { downloadWithToast } from '../lib/downloadFile';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

function parseEmbedVideo(rawUrl) {
	if (!rawUrl) return null;
	try {
		const url = new URL(rawUrl);
		const host = url.hostname.toLowerCase();

		// YouTube
		if (host.includes('youtube.com') || host.includes('youtu.be')) {
			let videoId = '';
			if (host.includes('youtu.be')) {
				videoId = url.pathname.slice(1).split('/')[0];
			} else if (url.pathname.startsWith('/embed/')) {
				videoId = url.pathname.split('/')[2];
			} else if (url.pathname.startsWith('/shorts/')) {
				videoId = url.pathname.split('/')[2];
			} else {
				videoId = url.searchParams.get('v') || '';
			}
			if (videoId) {
				return {
					type: 'iframe',
					src: `https://www.youtube.com/embed/${videoId}`,
				};
			}
		}

		// Vimeo
		if (host.includes('vimeo.com')) {
			const segments = url.pathname.split('/').filter(Boolean);
			const videoId = segments[segments.length - 1];
			if (videoId && /^\d+$/.test(videoId)) {
				return {
					type: 'iframe',
					src: `https://player.vimeo.com/video/${videoId}`,
				};
			}
		}
	} catch {
		// Fall through to native video check
	}

	const clean = rawUrl.split('?')[0].toLowerCase();
	if (/\.(mp4|webm|ogg|mov|m4v)$/.test(clean)) {
		return { type: 'video', src: resolveAssetUrl(rawUrl) };
	}

	return { type: 'link', src: rawUrl };
}

function getDocumentKind(url, name) {
	const target = `${name || ''} ${url || ''}`.split('?')[0].toLowerCase();
	if (/\.(md|markdown)(\s|$)/.test(target) || target.endsWith('.md') || target.endsWith('.markdown')) {
		return 'markdown';
	}
	if (target.includes('.pdf')) {
		return 'pdf';
	}
	return 'other';
}

export default function ProjectDetailPage() {
	const { id } = useParams();
	const { lang, t } = useLanguage();
	const { projects, profile, loading } = usePortfolio();
	const toast = useToast();
	const isEs = lang === 'es';

	const project = projects.find((p) => String(p.id) === String(id));

	const [lightboxIndex, setLightboxIndex] = useState(null);
	const [loadedMarkdown, setLoadedMarkdown] = useState({
		url: '',
		text: '',
	});

	const gallery = (project?.gallery_images || [])
		.map(resolveAssetUrl)
		.filter(Boolean);
	const resolvedDocUrl = resolveAssetUrl(project?.document_url);
	const docKind = getDocumentKind(resolvedDocUrl, project?.document_name);
	const markdownLoading =
		Boolean(resolvedDocUrl) &&
		docKind === 'markdown' &&
		loadedMarkdown.url !== resolvedDocUrl;
	const markdownContent =
		loadedMarkdown.url === resolvedDocUrl ? loadedMarkdown.text : '';

	const title = project
		? isEs
			? project.title_es
			: project.title_en
		: '';

	useEffect(() => {
		window.scrollTo({ top: 0, behavior: 'instant' });
	}, [id]);

	useEffect(() => {
		if (title) {
			document.title = `${title} | ${profile?.simple_name || 'Portfolio'}`;
		}
	}, [title, profile?.simple_name]);

	useEffect(() => {
		if (!resolvedDocUrl || docKind !== 'markdown') return;
		let cancelled = false;
		fetch(resolvedDocUrl)
			.then((res) =>
				res.ok
					? res.text()
					: Promise.reject(new Error('Failed to load markdown')),
			)
			.then((text) => {
				if (!cancelled) {
					setLoadedMarkdown({ url: resolvedDocUrl, text });
				}
			})
			.catch(() => {
				if (!cancelled) {
					setLoadedMarkdown({ url: resolvedDocUrl, text: '' });
				}
			});
		return () => {
			cancelled = true;
		};
	}, [resolvedDocUrl, docKind]);

	useEffect(() => {
		if (lightboxIndex === null || gallery.length === 0) return;
		const handleKey = (e) => {
			if (e.key === 'Escape') setLightboxIndex(null);
			if (e.key === 'ArrowRight') {
				setLightboxIndex((prev) => (prev + 1) % gallery.length);
			}
			if (e.key === 'ArrowLeft') {
				setLightboxIndex(
					(prev) => (prev - 1 + gallery.length) % gallery.length,
				);
			}
		};
		window.addEventListener('keydown', handleKey);
		return () => window.removeEventListener('keydown', handleKey);
	}, [lightboxIndex, gallery.length]);

	const navbarActions = (
		<Link
			to='/#projects'
			className='inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3.5 py-1.5 text-xs font-semibold text-text transition hover:opacity-80'
		>
			<ArrowLeft size={14} />
			<span>{t.projects.backToProjects}</span>
		</Link>
	);

	if (loading && !project) {
		return (
			<div className='min-h-screen bg-bg font-sans text-text'>
				<Navbar showNavLinks={false} extraActions={navbarActions} />
				<div className='flex min-h-[70vh] items-center justify-center'>
					<Loader2 size={28} className='animate-spin text-accent' />
				</div>
				<Footer />
			</div>
		);
	}

	if (!project) {
		return (
			<div className='min-h-screen bg-bg font-sans text-text'>
				<Navbar showNavLinks={false} extraActions={navbarActions} />
				<main className='mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center gap-4 px-6 text-center'>
					<p className='text-lg font-semibold text-text-muted'>
						{t.projects.notFound}
					</p>
					<Link
						to='/#projects'
						className='inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition hover:bg-accent-hover'
					>
						<ArrowLeft size={16} />
						{t.projects.backToProjects}
					</Link>
				</main>
				<Footer />
			</div>
		);
	}

	const description = isEs ? project.description_es : project.description_en;
	const detailedDescription = isEs
		? project.detailed_description_es
		: project.detailed_description_en;
	const bullets = (isEs ? project.bullets_es : project.bullets_en) || [];
	const organization = isEs
		? project.organization_es
		: project.organization_en;
	const coverImage = resolveAssetUrl(project.image_url);
	const coverAlt = isEs ? project.image_alt_es : project.image_alt_en;
	const logoImage = resolveAssetUrl(project.logo_url);
	const logoAlt = isEs ? project.logo_alt_es : project.logo_alt_en;
	const videoInfo = parseEmbedVideo(project.video_url);

	return (
		<div className='min-h-screen bg-bg font-sans text-text transition-colors duration-300 dark:bg-bg dark:text-text'>
			<Navbar showNavLinks={false} extraActions={navbarActions} />

			<main className='mx-auto flex max-w-5xl flex-col gap-10 px-6 py-10 md:px-12 md:py-14'>
				{/* Header */}
				<div className='flex flex-col gap-4'>
					<Link
						to='/#projects'
						className='inline-flex w-fit items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-muted transition hover:text-text'
					>
						<ArrowLeft size={14} />
						{t.projects.backToProjects}
					</Link>

					{logoImage && (
						<div className='flex items-center gap-2'>
							<img
								src={logoImage}
								alt={logoAlt}
								className='h-6 w-auto object-contain'
							/>
							{logoAlt && (
								<span className='text-xs text-text-muted'>
									{logoAlt}
								</span>
							)}
						</div>
					)}

					{organization && (
						<p className='text-sm font-semibold uppercase tracking-wider text-text-muted'>
							{organization}
						</p>
					)}

					<h1 className='text-3xl font-extrabold leading-tight md:text-5xl'>
						{title}
					</h1>

					<p className='text-base leading-relaxed text-text-muted md:text-lg'>
						{description}
					</p>

					{project.tags && project.tags.length > 0 && (
						<div className='flex flex-wrap gap-2 pt-1'>
							{project.tags.map((tag) => (
								<span
									key={tag}
									className='rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-muted'
								>
									{tag}
								</span>
							))}
						</div>
					)}

					{(project.live_url || project.repo_url) && (
						<div className='flex flex-wrap gap-3 pt-2'>
							{project.live_url && (
								<a
									href={project.live_url}
									target='_blank'
									rel='noreferrer'
									className='inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition hover:bg-accent-hover'
								>
									<ExternalLink size={16} />
									{t.projects.liveDemo}
								</a>
							)}
							{project.repo_url && (
								<a
									href={project.repo_url}
									target='_blank'
									rel='noreferrer'
									className='inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text transition hover:opacity-85'
								>
									<Code2 size={16} />
									{t.projects.sourceCode}
								</a>
							)}
						</div>
					)}
				</div>

				{/* Cover Image */}
				{coverImage && (
					<div className='overflow-hidden rounded-2xl border border-border bg-surface p-2'>
						<img
							src={coverImage}
							alt={coverAlt || title}
							className='aspect-video w-full rounded-xl object-cover'
						/>
					</div>
				)}

				{/* Overview & Highlights */}
				{(detailedDescription || bullets.length > 0) && (
					<section className='flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 md:p-8'>
						{detailedDescription && (
							<div>
								<h2 className='mb-3 text-xl font-bold'>
									{t.projects.detailsTitle}
								</h2>
								<p className='leading-relaxed text-text-muted'>
									{detailedDescription}
								</p>
							</div>
						)}

						{bullets.length > 0 && (
							<div
								className={
									detailedDescription
										? 'border-t border-border pt-5'
										: ''
								}
							>
								<h3 className='mb-3 text-lg font-bold'>
									{t.projects.highlightsTitle}
								</h3>
								<ul className='list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-text-muted md:text-base'>
									{bullets.map((item, idx) => (
										<li key={idx}>{item}</li>
									))}
								</ul>
							</div>
						)}
					</section>
				)}

				{/* Photo Gallery */}
				{gallery.length > 0 && (
					<section className='flex flex-col gap-4'>
						<h2 className='text-xl font-bold'>
							{t.projects.galleryTitle}
						</h2>
						<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3'>
							{gallery.map((imgUrl, idx) => (
								<button
									key={`${imgUrl}-${idx}`}
									type='button'
									onClick={() => setLightboxIndex(idx)}
									className='group overflow-hidden rounded-2xl border border-border bg-surface p-1.5 text-left'
								>
									<img
										src={imgUrl}
										alt={`${title} — ${idx + 1}`}
										loading='lazy'
										className='aspect-video w-full rounded-xl object-cover transition duration-300 group-hover:scale-[1.02]'
									/>
								</button>
							))}
						</div>
					</section>
				)}

				{/* Video */}
				{videoInfo && (
					<section className='flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6'>
						<div className='flex flex-wrap items-center justify-between gap-3'>
							<h2 className='flex items-center gap-2 text-xl font-bold'>
								<Video size={20} className='text-accent' />
								{t.projects.videoTitle}
							</h2>
							<a
								href={resolveAssetUrl(project.video_url)}
								target='_blank'
								rel='noreferrer'
								className='inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3.5 py-1.5 text-xs font-semibold text-text transition hover:opacity-80'
							>
								<ExternalLink size={13} />
								{t.projects.openVideo}
							</a>
						</div>

						{videoInfo.type === 'iframe' && (
							<div className='aspect-video w-full overflow-hidden rounded-xl border border-border bg-black'>
								<iframe
									src={videoInfo.src}
									title={title}
									allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
									allowFullScreen
									className='h-full w-full'
								/>
							</div>
						)}

						{videoInfo.type === 'video' && (
							<video
								controls
								playsInline
								src={videoInfo.src}
								className='max-h-[70vh] w-full rounded-xl border border-border bg-black'
							/>
						)}
					</section>
				)}

				{/* Document (PDF or Markdown) */}
				{resolvedDocUrl && (
					<section className='flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6'>
						<div className='flex flex-wrap items-center justify-between gap-3'>
							<div className='flex items-center gap-2'>
								<FileText size={20} className='text-accent' />
								<div>
									<h2 className='text-xl font-bold'>
										{t.projects.documentTitle}
									</h2>
									{project.document_name && (
										<p className='text-xs text-text-muted'>
											{project.document_name}
										</p>
									)}
								</div>
							</div>
							<button
								type='button'
								onClick={() =>
									downloadWithToast({
										url: resolvedDocUrl,
										filename:
											project.document_name || 'document',
										toast,
										labels: t.toast,
									})
								}
								className='inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
							>
								<FileDown size={14} />
								{t.projects.downloadDocument}
							</button>
						</div>

						{docKind === 'pdf' && (
							<iframe
								src={resolvedDocUrl}
								title={project.document_name || title}
								className='h-[70vh] w-full rounded-xl border border-border bg-bg'
							/>
						)}

						{docKind === 'markdown' && (
							<div className='rounded-xl border border-border bg-bg p-6 text-sm leading-relaxed text-text'>
								{markdownLoading ? (
									<div className='flex items-center justify-center py-8'>
										<Loader2
											size={20}
											className='animate-spin text-accent'
										/>
									</div>
								) : markdownContent ? (
									<div className='space-y-3 [&_a]:text-accent [&_a]:underline [&_code]:rounded [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:pt-2 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:pt-1 [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:text-text-muted [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-surface [&_pre]:p-4 [&_ul]:list-disc [&_ul]:pl-5'>
										<Markdown>{markdownContent}</Markdown>
									</div>
								) : null}
							</div>
						)}
					</section>
				)}
			</main>

			{lightboxIndex !== null && gallery[lightboxIndex] && (
				<div
					role='dialog'
					aria-modal='true'
					onClick={() => setLightboxIndex(null)}
					className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs'
				>
					<div
						onClick={(e) => e.stopPropagation()}
						className='relative flex max-h-[92vh] w-full max-w-5xl flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-2xl'
					>
						<div className='flex items-center justify-between'>
							<span className='text-sm font-semibold text-text-muted'>
								{lightboxIndex + 1} / {gallery.length}
							</span>
							<button
								type='button'
								onClick={() => setLightboxIndex(null)}
								className='rounded-full bg-bg p-2 text-text transition hover:opacity-75'
							>
								<X size={18} />
							</button>
						</div>

						<div className='relative flex items-center justify-center'>
							{gallery.length > 1 && (
								<button
									type='button'
									onClick={() =>
										setLightboxIndex(
											(lightboxIndex -
												1 +
												gallery.length) %
												gallery.length,
										)
									}
									className='absolute left-2 rounded-full bg-surface/90 p-2 text-text shadow transition hover:bg-accent hover:text-bg'
								>
									<ChevronLeft size={20} />
								</button>
							)}

							<img
								src={gallery[lightboxIndex]}
								alt={`${title} — ${lightboxIndex + 1}`}
								className='max-h-[76vh] w-full rounded-xl bg-bg object-contain'
							/>

							{gallery.length > 1 && (
								<button
									type='button'
									onClick={() =>
										setLightboxIndex(
											(lightboxIndex + 1) %
												gallery.length,
										)
									}
									className='absolute right-2 rounded-full bg-surface/90 p-2 text-text shadow transition hover:bg-accent hover:text-bg'
								>
									<ChevronRight size={20} />
								</button>
							)}
						</div>
					</div>
				</div>
			)}

			<Footer />
		</div>
	);
}
