import { Award, ExternalLink, FileText, Eye } from 'lucide-react';
import { resolveAssetUrl } from '../lib/supabase';
import { Monogram } from './Monogram';

export function CertificateCard({
	title,
	issuer,
	issueDate,
	expiryDate,
	credentialId,
	description,
	image,
	imageAlt,
	pdfUrl,
	credentialUrl,
	tags = [],
	labels,
	onPreviewImage,
}) {
	const resolvedImage = resolveAssetUrl(image);
	const resolvedPdf = resolveAssetUrl(pdfUrl);

	return (
		<div className='flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-6'>
			{resolvedImage ? (
				<button
					type='button'
					onClick={() =>
						onPreviewImage?.({
							src: resolvedImage,
							alt: imageAlt || title,
							title,
						})
					}
					className='group relative mb-1 overflow-hidden rounded-lg border border-border bg-bg text-left'
				>
					<img
						src={resolvedImage}
						alt={imageAlt || title}
						className='aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.02]'
						loading='lazy'
					/>
				</button>
			) : (
				<div className='mb-1 flex aspect-video w-full items-center justify-center rounded-lg border border-border bg-bg text-text-muted/65'>
					<Monogram className='h-20 w-20' />
				</div>
			)}

			<div className='flex items-center gap-2 text-xs font-medium text-text-muted'>
				<Award size={15} className='shrink-0 text-accent' />
				<span>{issuer}</span>
			</div>

			<h3 className='text-lg font-bold'>{title}</h3>

			{(issueDate || expiryDate || credentialId) && (
				<div className='flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted'>
					{issueDate && (
						<span>
							{labels.issued}: <strong>{issueDate}</strong>
						</span>
					)}
					{expiryDate && (
						<span>
							{labels.expires}: <strong>{expiryDate}</strong>
						</span>
					)}
					{credentialId && (
						<span>
							{labels.credentialId}:{' '}
							<code className='rounded bg-bg px-1.5 py-0.5 font-mono text-[11px]'>
								{credentialId}
							</code>
						</span>
					)}
				</div>
			)}

			{description && (
				<p className='text-sm leading-relaxed text-text-muted'>
					{description}
				</p>
			)}

			{tags && tags.length > 0 && (
				<div className='flex flex-wrap gap-2 pt-1'>
					{tags.map((tag) => (
						<span
							key={tag}
							className='rounded-full bg-bg px-3 py-1 text-xs font-medium text-text-muted'
						>
							{tag}
						</span>
					))}
				</div>
			)}

			{(resolvedImage || resolvedPdf || credentialUrl) && (
				<div className='mt-auto flex flex-wrap gap-2 pt-3'>
					{resolvedImage && (
						<button
							type='button'
							onClick={() =>
								onPreviewImage?.({
									src: resolvedImage,
									alt: imageAlt || title,
									title,
								})
							}
							className='inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3.5 py-2 text-xs font-semibold text-text transition hover:opacity-80'
						>
							<Eye size={14} />
							{labels.viewImage}
						</button>
					)}
					{resolvedPdf && (
						<a
							href={resolvedPdf}
							target='_blank'
							rel='noreferrer'
							className='inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
						>
							<FileText size={14} />
							{labels.viewPdf}
						</a>
					)}
					{credentialUrl && (
						<a
							href={credentialUrl}
							target='_blank'
							rel='noreferrer'
							className='inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
						>
							<ExternalLink size={14} />
							{labels.viewCredential}
						</a>
					)}
				</div>
			)}
		</div>
	);
}
