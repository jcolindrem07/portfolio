import { useState } from 'react';
import { Upload, X, Plus, Trash2, ExternalLink, Loader2 } from 'lucide-react';
import { resolveAssetUrl, uploadPortfolioFile } from '../../lib/supabase';
import { useToast } from '../../context/toastStore';

const INPUT_CLASS =
	'w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none transition';

export function Field({ label, hint, children }) {
	return (
		<label className='flex flex-col gap-1.5'>
			<span className='text-xs font-semibold uppercase tracking-wider text-text-muted'>
				{label}
			</span>
			{children}
			{hint && (
				<span className='text-xs text-text-muted/80'>{hint}</span>
			)}
		</label>
	);
}

export function TextInput({ value, onChange, ...props }) {
	return (
		<input
			value={value ?? ''}
			onChange={(e) => onChange(e.target.value)}
			className={INPUT_CLASS}
			{...props}
		/>
	);
}

export function TextArea({ value, onChange, rows = 3, ...props }) {
	return (
		<textarea
			rows={rows}
			value={value ?? ''}
			onChange={(e) => onChange(e.target.value)}
			className={INPUT_CLASS}
			{...props}
		/>
	);
}

export function BilingualPair({
	label,
	enValue,
	esValue,
	onEnChange,
	onEsChange,
	multiline = false,
	rows = 3,
	required = false,
}) {
	const Control = multiline ? TextArea : TextInput;
	return (
		<div className='grid gap-4 md:grid-cols-2'>
			<Field label={`${label} (EN)`}>
				<Control
					value={enValue}
					onChange={onEnChange}
					rows={multiline ? rows : undefined}
					required={required}
				/>
			</Field>
			<Field label={`${label} (ES)`}>
				<Control
					value={esValue}
					onChange={onEsChange}
					rows={multiline ? rows : undefined}
					required={required}
				/>
			</Field>
		</div>
	);
}

export function BulletListEditor({ label, items = [], onChange, addLabel }) {
	const handleItemChange = (idx, nextVal) => {
		const updated = items.map((item, i) => (i === idx ? nextVal : item));
		onChange(updated);
	};

	const handleRemove = (idx) => {
		onChange(items.filter((_, i) => i !== idx));
	};

	const handleAdd = () => {
		onChange([...items, '']);
	};

	return (
		<div className='flex flex-col gap-2'>
			<div className='flex items-center justify-between'>
				<span className='text-xs font-semibold uppercase tracking-wider text-text-muted'>
					{label}
				</span>
				<button
					type='button'
					onClick={handleAdd}
					className='inline-flex items-center gap-1 rounded-full border border-border bg-bg px-3 py-1 text-xs font-semibold text-text transition hover:opacity-80'
				>
					<Plus size={13} />
					{addLabel}
				</button>
			</div>
			{items.length === 0 ? (
				<p className='rounded-xl border border-dashed border-border px-3 py-2 text-xs text-text-muted'>
					—
				</p>
			) : (
				<div className='flex flex-col gap-2'>
					{items.map((item, idx) => (
						<div key={idx} className='flex items-start gap-2'>
							<TextArea
								rows={2}
								value={item}
								onChange={(val) => handleItemChange(idx, val)}
							/>
							<button
								type='button'
								onClick={() => handleRemove(idx)}
								aria-label='Remove item'
								className='mt-1.5 shrink-0 rounded-full border border-border bg-bg p-2 text-text-muted transition hover:text-text'
							>
								<Trash2 size={14} />
							</button>
						</div>
					))}
				</div>
			)}
		</div>
	);
}

export function FileUploadField({
	label,
	value,
	onChange,
	accept,
	folder,
	maxSizeMB,
	uploadLabel = 'Upload file',
	uploadingLabel = 'Uploading...',
	previewType = 'image',
	hint,
	placeholder = 'https://... or ./images/...',
	onUploadMeta,
	onError,
}) {
	const [uploading, setUploading] = useState(false);
	const toast = useToast();

	const handleFileChange = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setUploading(true);
		try {
			const { publicUrl } = await uploadPortfolioFile(file, folder, {
				maxSizeMB,
			});
			onChange(publicUrl);
			onUploadMeta?.({ publicUrl, fileName: file.name });
			toast.success(file.name);
		} catch (err) {
			onError?.(err.message || 'Upload failed');
		} finally {
			setUploading(false);
			e.target.value = '';
		}
	};

	const resolved = resolveAssetUrl(value);
	const isImagePreview =
		previewType === 'image' ||
		(previewType === 'auto' &&
			/\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i.test(resolved));

	return (
		<div className='flex flex-col gap-2'>
			<span className='text-xs font-semibold uppercase tracking-wider text-text-muted'>
				{label}
			</span>
			<div className='flex flex-wrap items-center gap-2'>
				<div className='min-w-[200px] flex-1'>
					<TextInput
						value={value}
						onChange={onChange}
						placeholder={placeholder}
					/>
				</div>
				<label className='inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-xs font-semibold text-bg transition hover:bg-accent-hover'>
					{uploading ? (
						<Loader2 size={14} className='animate-spin' />
					) : (
						<Upload size={14} />
					)}
					<span>{uploading ? uploadingLabel : uploadLabel}</span>
					<input
						type='file'
						accept={accept}
						onChange={handleFileChange}
						disabled={uploading}
						className='hidden'
					/>
				</label>
				{value && (
					<button
						type='button'
						onClick={() => {
							onChange('');
							onUploadMeta?.({ publicUrl: '', fileName: '' });
						}}
						aria-label='Clear file'
						className='rounded-full border border-border bg-bg p-2.5 text-text-muted transition hover:text-text'
					>
						<X size={14} />
					</button>
				)}
			</div>
			{hint && (
				<span className='text-xs text-text-muted/80'>{hint}</span>
			)}
			{resolved && isImagePreview && (
				<img
					src={resolved}
					alt={label}
					className='mt-1 h-24 w-auto max-w-xs rounded-lg border border-border bg-bg object-contain p-1'
				/>
			)}
			{resolved && !isImagePreview && (
				<a
					href={resolved}
					target='_blank'
					rel='noreferrer'
					className='inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-accent underline underline-offset-4 hover:opacity-80'
				>
					<ExternalLink size={13} />
					<span className='max-w-md truncate'>{resolved}</span>
				</a>
			)}
		</div>
	);
}

export function GalleryUploadField({
	label,
	images = [],
	onChange,
	folder = 'projects/gallery',
	maxCount = 10,
	maxSizeMB = 10,
	uploadLabel = 'Upload Photos',
	uploadingLabel = 'Uploading...',
	addUrlLabel = 'Add URL',
	maxReachedMessage = 'Maximum photos reached.',
	onError,
}) {
	const [uploading, setUploading] = useState(false);
	const [urlDraft, setUrlDraft] = useState('');
	const toast = useToast();

	const remaining = Math.max(0, maxCount - images.length);

	const handleFilesChange = async (e) => {
		const files = Array.from(e.target.files || []);
		e.target.value = '';
		if (files.length === 0) return;

		if (remaining === 0) {
			onError?.(maxReachedMessage);
			return;
		}

		const slice = files.slice(0, remaining);
		if (files.length > remaining) {
			onError?.(maxReachedMessage);
		}

		setUploading(true);
		const uploadedUrls = [];
		try {
			for (const file of slice) {
				const { publicUrl } = await uploadPortfolioFile(file, folder, {
					maxSizeMB,
				});
				uploadedUrls.push(publicUrl);
			}
			if (uploadedUrls.length > 0) {
				toast.success(`${uploadedUrls.length} photo(s) uploaded.`);
			}
		} catch (err) {
			onError?.(err.message || 'Upload failed');
		} finally {
			if (uploadedUrls.length > 0) {
				onChange([...images, ...uploadedUrls].slice(0, maxCount));
			}
			setUploading(false);
		}
	};

	const handleAddUrl = () => {
		const trimmed = urlDraft.trim();
		if (!trimmed) return;
		if (images.length >= maxCount) {
			onError?.(maxReachedMessage);
			return;
		}
		onChange([...images, trimmed]);
		setUrlDraft('');
	};

	const handleRemove = (idx) => {
		onChange(images.filter((_, i) => i !== idx));
	};

	return (
		<div className='flex flex-col gap-3'>
			<div className='flex flex-wrap items-center justify-between gap-2'>
				<span className='text-xs font-semibold uppercase tracking-wider text-text-muted'>
					{label} ({images.length}/{maxCount})
				</span>
				<label
					className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
						remaining === 0 || uploading
							? 'cursor-not-allowed border border-border bg-bg text-text-muted opacity-60'
							: 'cursor-pointer bg-accent text-bg hover:bg-accent-hover'
					}`}
				>
					{uploading ? (
						<Loader2 size={14} className='animate-spin' />
					) : (
						<Upload size={14} />
					)}
					<span>{uploading ? uploadingLabel : uploadLabel}</span>
					<input
						type='file'
						accept='image/*'
						multiple
						onChange={handleFilesChange}
						disabled={uploading || remaining === 0}
						className='hidden'
					/>
				</label>
			</div>

			<div className='flex flex-wrap items-center gap-2'>
				<div className='min-w-[200px] flex-1'>
					<TextInput
						value={urlDraft}
						onChange={setUrlDraft}
						placeholder='https://...'
					/>
				</div>
				<button
					type='button'
					onClick={handleAddUrl}
					disabled={!urlDraft.trim() || remaining === 0}
					className='inline-flex items-center gap-1 rounded-full border border-border bg-bg px-4 py-2.5 text-xs font-semibold text-text transition hover:opacity-80 disabled:opacity-50'
				>
					<Plus size={14} />
					{addUrlLabel}
				</button>
			</div>

			{images.length > 0 && (
				<div className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5'>
					{images.map((url, idx) => (
						<div
							key={`${url}-${idx}`}
							className='group relative overflow-hidden rounded-xl border border-border bg-bg p-1'
						>
							<img
								src={resolveAssetUrl(url)}
								alt={`Gallery ${idx + 1}`}
								className='aspect-video w-full rounded-lg object-cover'
							/>
							<button
								type='button'
								onClick={() => handleRemove(idx)}
								aria-label='Remove gallery photo'
								className='absolute right-2 top-2 rounded-full bg-surface/90 p-1 text-text shadow transition hover:bg-accent hover:text-bg'
							>
								<X size={13} />
							</button>
						</div>
					))}
				</div>
			)}
		</div>
	);
}

export function StatusBanner({ status, onDismiss }) {
	if (!status) return null;
	const isError = status.type === 'error';
	return (
		<div
			className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-sm ${
				isError
					? 'border-red-500/40 bg-red-500/10 text-text'
					: 'border-accent/50 bg-surface text-text'
			}`}
		>
			<span>{status.message}</span>
			<button
				type='button'
				onClick={onDismiss}
				className='rounded-full p-1 hover:opacity-70'
			>
				<X size={16} />
			</button>
		</div>
	);
}
