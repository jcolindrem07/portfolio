import { useState } from 'react';
import { Award, ExternalLink, FileText, X } from 'lucide-react';
import { resolveAssetUrl } from '../lib/supabase';
import { getFlagComponent } from '../lib/flags';
import { SectionHeading } from './SectionHeading';

function isImageUrl(url) {
	if (!url) return false;
	const clean = url.split('?')[0].toLowerCase();
	return /\.(png|jpe?g|webp|gif|svg|avif)$/.test(clean);
}

// Deliberately small — not a full <section>, since it's meant to sit
// inside another section (Skills, in PortfolioHome) rather than have its
// own scroll anchor and heading level.
export function LanguagesList({ title, languages, labels = {} }) {
	const [preview, setPreview] = useState(null);

	return (
		<div className='mt-10'>
			<SectionHeading
				title={title}
				count={languages.length}
				level={3}
				className='mb-4 text-sm font-semibold uppercase tracking-widest text-text-muted'
			/>
			<ul className='flex flex-wrap gap-4'>
				{languages.map((language) => {
					const resolvedFile = resolveAssetUrl(
						language.certificateFileUrl,
					);
					const fileIsImage = isImageUrl(resolvedFile);
					const FlagIcon = getFlagComponent(language.flagCode);

					return (
						<li
							key={language.index}
							className='flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-3.5 text-center text-sm'
						>
							{FlagIcon && (
								<FlagIcon
									aria-hidden='true'
									className='h-6 w-9 rounded-sm border border-border/60 object-cover shadow-xs'
								/>
							)}

							<div>
								<span className='font-semibold'>
									{language.name}:
								</span>
								<span className='text-text-muted'>
									{' '}
									{language.level}
								</span>
							</div>

							{(resolvedFile || language.certificateUrl) && (
								<div className='flex flex-wrap items-center justify-center gap-1.5 pt-0.5'>
									{resolvedFile &&
										(fileIsImage ? (
											<button
												type='button'
												onClick={() =>
													setPreview({
														src: resolvedFile,
														title: `${language.name} (${language.level})`,
													})
												}
												title={
													labels.viewCertificateFile ||
													'Certificate'
												}
												className='inline-flex items-center gap-1 rounded-full bg-bg px-2.5 py-1 text-xs font-semibold text-text transition hover:opacity-80'
											>
												<Award size={12} />
												<span>
													{labels.viewCertificateFile ||
														'Certificate'}
												</span>
											</button>
										) : (
											<a
												href={resolvedFile}
												target='_blank'
												rel='noreferrer'
												title={
													labels.viewCertificateFile ||
													'Certificate'
												}
												className='inline-flex items-center gap-1 rounded-full bg-bg px-2.5 py-1 text-xs font-semibold text-text transition hover:opacity-80'
											>
												<FileText size={12} />
												<span>
													{labels.viewCertificateFile ||
														'Certificate'}
												</span>
											</a>
										))}

									{language.certificateUrl && (
										<a
											href={language.certificateUrl}
											target='_blank'
											rel='noreferrer'
											title={
												labels.verifyLink || 'Verify'
											}
											className='inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-bg transition hover:bg-accent-hover'
										>
											<ExternalLink size={12} />
											<span>
												{labels.verifyLink || 'Verify'}
											</span>
										</a>
									)}
								</div>
							)}
						</li>
					);
				})}
			</ul>

			{preview && (
				<div
					role='dialog'
					aria-modal='true'
					aria-label={preview.title}
					onClick={() => setPreview(null)}
					className='fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs'
				>
					<div
						onClick={(e) => e.stopPropagation()}
						className='relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xl'
					>
						<div className='mb-3 flex items-center justify-between gap-4'>
							<h4 className='truncate text-base font-bold'>
								{preview.title}
							</h4>
							<button
								type='button'
								onClick={() => setPreview(null)}
								aria-label={labels.closePreview || 'Close'}
								className='rounded-full bg-bg p-2 text-text transition hover:opacity-75'
							>
								<X size={18} />
							</button>
						</div>
						<img
							src={preview.src}
							alt={preview.title}
							className='max-h-[76vh] w-full rounded-xl bg-bg object-contain'
						/>
					</div>
				</div>
			)}
		</div>
	);
}
