import { useState } from 'react';
import { X } from 'lucide-react';
import { CertificateCard } from './CertificateCard';
import { HorizontalCarousel } from './HorizontalCarousel';

export function CertificatesGrid({
	certificates,
	labels,
	previousLabel,
	nextLabel,
}) {
	const [preview, setPreview] = useState(null);
	const visibleCertificates = certificates || [];

	return (
		<>
			<HorizontalCarousel
				title={labels.title}
				label={labels.title}
				itemCount={visibleCertificates.length}
				previousLabel={previousLabel}
				nextLabel={nextLabel}
			>
				{visibleCertificates.map((cert) => (
					<div
						key={cert.id}
						className='w-[min(100%,24rem)] shrink-0 snap-start'
					>
						<CertificateCard
							{...cert}
							labels={labels}
							onPreviewImage={setPreview}
						/>
					</div>
				))}
			</HorizontalCarousel>
			{visibleCertificates.length === 0 && (
				<div className='rounded-2xl border border-border bg-surface p-8 text-center text-sm text-text-muted'>
					{labels.empty}
				</div>
			)}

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
						className='relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xl'
					>
						<div className='mb-3 flex items-center justify-between gap-4'>
							<h4 className='truncate text-base font-bold'>
								{preview.title}
							</h4>
							<button
								type='button'
								onClick={() => setPreview(null)}
								aria-label={labels.closePreview}
								className='rounded-full bg-bg p-2 text-text transition hover:opacity-75'
							>
								<X size={18} />
							</button>
						</div>
						<img
							src={preview.src}
							alt={preview.alt}
							className='max-h-[76vh] w-full rounded-xl bg-bg object-contain'
						/>
					</div>
				</div>
			)}
		</>
	);
}
