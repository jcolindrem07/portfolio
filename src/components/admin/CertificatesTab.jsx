import { useState } from 'react';
import {
	Plus,
	Loader2,
	X,
	FileText,
	ExternalLink,
	Image as ImageIcon,
} from 'lucide-react';
import { resolveAssetUrl, supabase } from '../../lib/supabase';
import { formatSupabaseError } from '../../lib/portfolioService';
import { Monogram } from '../Monogram';
import {
	BilingualPair,
	Field,
	FileUploadField,
	TextInput,
} from './AdminFormControls';
import { AdminSortableList } from './AdminSortableList';
import { persistTableOrder } from './reorderUtils';
import { formatTags, parseTags } from './tagUtils';

const EMPTY_CERTIFICATE = {
	title_en: '',
	title_es: '',
	issuer_en: '',
	issuer_es: '',
	issue_date_en: '',
	issue_date_es: '',
	expiry_date_en: '',
	expiry_date_es: '',
	credential_id: '',
	description_en: '',
	description_es: '',
	image_url: '',
	image_alt_en: '',
	image_alt_es: '',
	pdf_url: '',
	credential_url: '',
	tagsText: '',
	sort_order: 1,
	is_visible: true,
};

export function CertificatesTab({
	certificates,
	lang,
	labels,
	onSaved,
	onStatus,
}) {
	const [form, setForm] = useState(null);
	const [saving, setSaving] = useState(false);

	const openNew = () => {
		const nextOrder =
			certificates.reduce(
				(max, item) => Math.max(max, item.sort_order || 0),
				0,
			) + 1;
		setForm({ ...EMPTY_CERTIFICATE, sort_order: nextOrder });
	};

	const openEdit = (item) => {
		setForm({
			...item,
			tagsText: formatTags(item.tags),
		});
	};

	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		try {
			const payload = {
				sort_order: Number(form.sort_order) || 0,
				is_visible: Boolean(form.is_visible),
				title_en: form.title_en.trim(),
				title_es: form.title_es.trim(),
				issuer_en: form.issuer_en.trim(),
				issuer_es: form.issuer_es.trim(),
				issue_date_en: form.issue_date_en?.trim() || '',
				issue_date_es: form.issue_date_es?.trim() || '',
				expiry_date_en: form.expiry_date_en?.trim() || '',
				expiry_date_es: form.expiry_date_es?.trim() || '',
				credential_id: form.credential_id?.trim() || '',
				description_en: form.description_en?.trim() || '',
				description_es: form.description_es?.trim() || '',
				image_url: form.image_url?.trim() || '',
				image_alt_en: form.image_alt_en?.trim() || '',
				image_alt_es: form.image_alt_es?.trim() || '',
				pdf_url: form.pdf_url?.trim() || '',
				credential_url: form.credential_url?.trim() || '',
				tags: parseTags(form.tagsText || ''),
			};

			const isUpdate = Boolean(form.id);
			if (isUpdate) {
				const { error } = await supabase
					.from('certificates')
					.update(payload)
					.eq('id', form.id);
				if (error) throw error;
			} else {
				const { error } = await supabase
					.from('certificates')
					.insert(payload);
				if (error) throw error;
			}

			setForm(null);
			onStatus({
				type: 'success',
				message: isUpdate
					? labels.common.updatedSuccess
					: labels.common.createdSuccess,
			});
			await onSaved();
		} catch (err) {
			onStatus({
				type: 'error',
				message: formatSupabaseError(err).message,
			});
		} finally {
			setSaving(false);
		}
	};

	const toggleVisibility = async (item) => {
		try {
			const { error } = await supabase
				.from('certificates')
				.update({ is_visible: !item.is_visible })
				.eq('id', item.id);
			if (error) throw error;
			onStatus({
				type: 'success',
				message: labels.common.visibilityUpdated,
			});
			await onSaved();
		} catch (err) {
			onStatus({
				type: 'error',
				message: formatSupabaseError(err).message,
			});
		}
	};

	const handleDelete = async (id) => {
		if (!window.confirm(labels.common.confirmDelete)) return;
		try {
			const { error } = await supabase
				.from('certificates')
				.delete()
				.eq('id', id);
			if (error) throw error;
			onStatus({ type: 'success', message: labels.common.deletedSuccess });
			await onSaved();
		} catch (err) {
			onStatus({
				type: 'error',
				message: formatSupabaseError(err).message,
			});
		}
	};

	const handleReorder = async (nextItems) => {
		try {
			await persistTableOrder('certificates', nextItems);
			onStatus({ type: 'success', message: labels.common.orderUpdated });
			await onSaved();
		} catch (err) {
			onStatus({
				type: 'error',
				message: formatSupabaseError(err).message,
			});
		}
	};

	return (
		<div className='flex flex-col gap-6'>
			<div className='flex flex-wrap items-center justify-between gap-3'>
				<h2 className='text-xl font-bold'>
					{labels.certificates.heading}
				</h2>
				<button
					type='button'
					onClick={openNew}
					className='inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
				>
					<Plus size={15} />
					{labels.certificates.add}
				</button>
			</div>

			{form && (
				<form
					onSubmit={handleSave}
					className='flex flex-col gap-5 rounded-2xl border border-accent/60 bg-surface p-6'
				>
					<div className='flex items-center justify-between'>
						<h3 className='text-lg font-bold'>
							{form.id
								? labels.certificates.edit
								: labels.certificates.add}
						</h3>
						<button
							type='button'
							onClick={() => setForm(null)}
							className='rounded-full p-1 hover:opacity-70'
						>
							<X size={18} />
						</button>
					</div>

					<BilingualPair
						label={labels.certificates.title}
						enValue={form.title_en}
						esValue={form.title_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, title_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, title_es: v }))
						}
						required
					/>

					<BilingualPair
						label={labels.certificates.issuer}
						enValue={form.issuer_en}
						esValue={form.issuer_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, issuer_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, issuer_es: v }))
						}
						required
					/>

					<BilingualPair
						label={labels.certificates.issueDate}
						enValue={form.issue_date_en}
						esValue={form.issue_date_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, issue_date_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, issue_date_es: v }))
						}
					/>

					<BilingualPair
						label={labels.certificates.expiryDate}
						enValue={form.expiry_date_en}
						esValue={form.expiry_date_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, expiry_date_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, expiry_date_es: v }))
						}
					/>

					<BilingualPair
						label={labels.certificates.description}
						enValue={form.description_en}
						esValue={form.description_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, description_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, description_es: v }))
						}
						multiline
						rows={2}
					/>

					<div className='grid gap-4 md:grid-cols-2'>
						<Field label={labels.certificates.credentialId}>
							<TextInput
								value={form.credential_id}
								onChange={(v) =>
									setForm((p) => ({ ...p, credential_id: v }))
								}
							/>
						</Field>
						<Field label={labels.certificates.credentialUrl}>
							<TextInput
								type='url'
								value={form.credential_url}
								onChange={(v) =>
									setForm((p) => ({
										...p,
										credential_url: v,
									}))
								}
								placeholder='https://...'
							/>
						</Field>
					</div>

					<FileUploadField
						label={labels.certificates.image}
						value={form.image_url}
						onChange={(v) =>
							setForm((p) => ({ ...p, image_url: v }))
						}
						accept='image/*'
						folder='certificates'
						uploadLabel={labels.common.uploadImage}
						uploadingLabel={labels.common.uploading}
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>

					<BilingualPair
						label={labels.certificates.imageAlt}
						enValue={form.image_alt_en}
						esValue={form.image_alt_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, image_alt_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, image_alt_es: v }))
						}
					/>

					<FileUploadField
						label={labels.certificates.pdf}
						value={form.pdf_url}
						onChange={(v) => setForm((p) => ({ ...p, pdf_url: v }))}
						accept='application/pdf,.pdf'
						folder='certificates'
						uploadLabel={labels.common.uploadPdf}
						uploadingLabel={labels.common.uploading}
						previewType='pdf'
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>

					<div className='grid gap-4 md:grid-cols-3'>
						<Field label={labels.common.tags}>
							<TextInput
								value={form.tagsText}
								onChange={(v) =>
									setForm((p) => ({ ...p, tagsText: v }))
								}
								placeholder='AWS, QA, TypeScript'
							/>
						</Field>
						<Field label={labels.common.sortOrder}>
							<TextInput
								type='number'
								value={form.sort_order}
								onChange={(v) =>
									setForm((p) => ({ ...p, sort_order: v }))
								}
							/>
						</Field>
						<div className='flex items-center pt-5'>
							<label className='flex cursor-pointer items-center gap-2 text-sm font-medium'>
								<input
									type='checkbox'
									checked={form.is_visible}
									onChange={(e) =>
										setForm((p) => ({
											...p,
											is_visible: e.target.checked,
										}))
									}
									className='h-4 w-4 accent-accent'
								/>
								{labels.common.visible}
							</label>
						</div>
					</div>

					<div className='flex justify-end gap-2 pt-2'>
						<button
							type='button'
							onClick={() => setForm(null)}
							className='rounded-full border border-border bg-bg px-4 py-2 text-xs font-semibold transition hover:opacity-80'
						>
							{labels.common.cancel}
						</button>
						<button
							type='submit'
							disabled={saving}
							className='inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
						>
							{saving && (
								<Loader2 size={14} className='animate-spin' />
							)}
							{form.id
								? labels.common.update
								: labels.common.create}
						</button>
					</div>
				</form>
			)}

			<AdminSortableList
				items={certificates}
				onReorder={handleReorder}
				onToggleVisibility={toggleVisibility}
				onEdit={openEdit}
				onDelete={handleDelete}
				labels={labels.common}
				renderRowContent={(item) => {
					const img = resolveAssetUrl(item.image_url);
					return (
						<div className='flex min-w-0 items-center gap-3'>
							{img ? (
								<img
									src={img}
									alt={item.title_en}
									className='h-12 w-16 shrink-0 rounded-lg bg-bg object-cover'
								/>
							) : (
								<div className='flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-bg text-text-muted/75'>
									<Monogram className='h-9 w-9' />
								</div>
							)}
							<div className='min-w-0'>
								<h3 className='truncate text-sm font-bold'>
									{lang === 'es'
										? item.title_es
										: item.title_en}
								</h3>
								<p className='truncate text-xs text-text-muted'>
									{lang === 'es'
										? item.issuer_es
										: item.issuer_en}
								</p>
								<div className='mt-1 flex flex-wrap gap-1.5 text-[11px] text-text-muted'>
									{item.image_url && (
										<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2 py-0.5'>
											<ImageIcon size={11} /> Image
										</span>
									)}
									{item.pdf_url && (
										<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2 py-0.5'>
											<FileText size={11} /> PDF
										</span>
									)}
									{item.credential_url && (
										<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2 py-0.5'>
											<ExternalLink size={11} /> Link
										</span>
									)}
								</div>
							</div>
						</div>
					);
				}}
			/>
		</div>
	);
}
