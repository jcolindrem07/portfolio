import { useState } from 'react';
import { Plus, Loader2, X } from 'lucide-react';
import { resolveAssetUrl, supabase } from '../../lib/supabase';
import { formatSupabaseError } from '../../lib/portfolioService';
import { Monogram } from '../Monogram';
import {
	BilingualPair,
	BulletListEditor,
	Field,
	FileUploadField,
	TextInput,
} from './AdminFormControls';
import { AdminSortableList } from './AdminSortableList';
import { persistTableOrder } from './reorderUtils';

const EMPTY_EDUCATION = {
	institution_en: '',
	institution_es: '',
	degree_en: '',
	degree_es: '',
	field_of_study_en: '',
	field_of_study_es: '',
	level_en: '',
	level_es: '',
	status_en: '',
	status_es: '',
	location_en: '',
	location_es: '',
	start_date_en: '',
	start_date_es: '',
	end_date_en: '',
	end_date_es: '',
	description_en: '',
	description_es: '',
	highlights_en: [],
	highlights_es: [],
	image_url: '',
	image_alt_en: '',
	image_alt_es: '',
	sort_order: 1,
	is_visible: true,
};

export function EducationTab({ education, lang, labels, onSaved, onStatus }) {
	const [form, setForm] = useState(null);
	const [saving, setSaving] = useState(false);

	const openNew = () => {
		const nextOrder =
			education.reduce(
				(max, item) => Math.max(max, item.sort_order || 0),
				0,
			) + 1;
		setForm({ ...EMPTY_EDUCATION, sort_order: nextOrder });
	};

	const openEdit = (item) => {
		setForm({
			...item,
			highlights_en: item.highlights_en || [],
			highlights_es: item.highlights_es || [],
		});
	};

	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		try {
			const payload = {
				sort_order: Number(form.sort_order) || 0,
				is_visible: Boolean(form.is_visible),
				institution_en: form.institution_en.trim(),
				institution_es: form.institution_es.trim(),
				degree_en: form.degree_en.trim(),
				degree_es: form.degree_es.trim(),
				field_of_study_en: form.field_of_study_en?.trim() || '',
				field_of_study_es: form.field_of_study_es?.trim() || '',
				level_en: form.level_en?.trim() || '',
				level_es: form.level_es?.trim() || '',
				status_en: form.status_en?.trim() || '',
				status_es: form.status_es?.trim() || '',
				location_en: form.location_en?.trim() || '',
				location_es: form.location_es?.trim() || '',
				start_date_en: form.start_date_en?.trim() || '',
				start_date_es: form.start_date_es?.trim() || '',
				end_date_en: form.end_date_en?.trim() || '',
				end_date_es: form.end_date_es?.trim() || '',
				description_en: form.description_en?.trim() || '',
				description_es: form.description_es?.trim() || '',
				highlights_en: (form.highlights_en || [])
					.map((b) => b.trim())
					.filter(Boolean),
				highlights_es: (form.highlights_es || [])
					.map((b) => b.trim())
					.filter(Boolean),
				image_url: form.image_url?.trim() || '',
				image_alt_en: form.image_alt_en?.trim() || '',
				image_alt_es: form.image_alt_es?.trim() || '',
			};

			const isUpdate = Boolean(form.id);
			if (isUpdate) {
				const { error } = await supabase
					.from('education')
					.update(payload)
					.eq('id', form.id);
				if (error) throw error;
			} else {
				const { error } = await supabase
					.from('education')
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
				.from('education')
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
				.from('education')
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
			await persistTableOrder('education', nextItems);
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
					{labels.education.heading}
				</h2>
				<button
					type='button'
					onClick={openNew}
					className='inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
				>
					<Plus size={15} />
					{labels.education.add}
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
								? labels.education.edit
								: labels.education.add}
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
						label={labels.education.degree}
						enValue={form.degree_en}
						esValue={form.degree_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, degree_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, degree_es: v }))
						}
						required
					/>

					<BilingualPair
						label={labels.education.institution}
						enValue={form.institution_en}
						esValue={form.institution_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, institution_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, institution_es: v }))
						}
						required
					/>

					<BilingualPair
						label={labels.education.fieldOfStudy}
						enValue={form.field_of_study_en}
						esValue={form.field_of_study_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, field_of_study_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, field_of_study_es: v }))
						}
					/>

					<BilingualPair
						label={labels.education.level}
						enValue={form.level_en}
						esValue={form.level_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, level_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, level_es: v }))
						}
					/>

					<BilingualPair
						label={labels.education.status}
						enValue={form.status_en}
						esValue={form.status_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, status_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, status_es: v }))
						}
					/>

					<BilingualPair
						label={labels.education.location}
						enValue={form.location_en}
						esValue={form.location_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, location_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, location_es: v }))
						}
					/>

					<BilingualPair
						label={labels.education.startDate}
						enValue={form.start_date_en}
						esValue={form.start_date_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, start_date_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, start_date_es: v }))
						}
					/>

					<BilingualPair
						label={labels.education.endDate}
						enValue={form.end_date_en}
						esValue={form.end_date_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, end_date_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, end_date_es: v }))
						}
					/>

					<BilingualPair
						label={labels.education.description}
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

					<div className='grid gap-6 md:grid-cols-2'>
						<BulletListEditor
							label={labels.education.highlightsEn}
							items={form.highlights_en}
							onChange={(list) =>
								setForm((p) => ({ ...p, highlights_en: list }))
							}
							addLabel={labels.common.addBullet}
						/>
						<BulletListEditor
							label={labels.education.highlightsEs}
							items={form.highlights_es}
							onChange={(list) =>
								setForm((p) => ({ ...p, highlights_es: list }))
							}
							addLabel={labels.common.addBullet}
						/>
					</div>

					<FileUploadField
						label={labels.education.logo}
						value={form.image_url}
						onChange={(v) =>
							setForm((p) => ({ ...p, image_url: v }))
						}
						accept='image/*'
						folder='education'
						maxSizeMB={10}
						uploadLabel={labels.common.uploadImage}
						uploadingLabel={labels.common.uploading}
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>

					<BilingualPair
						label={labels.education.logoAlt}
						enValue={form.image_alt_en}
						esValue={form.image_alt_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, image_alt_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, image_alt_es: v }))
						}
					/>

					<div className='grid gap-4 md:grid-cols-2'>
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
				items={education}
				onReorder={handleReorder}
				onToggleVisibility={toggleVisibility}
				onEdit={openEdit}
				onDelete={handleDelete}
				labels={labels.common}
				renderRowContent={(item) => {
					const img = resolveAssetUrl(item.image_url);
					const level = lang === 'es' ? item.level_es : item.level_en;
					return (
						<div className='flex min-w-0 items-center gap-3'>
							{img ? (
								<img
									src={img}
									alt={item.institution_en}
									className='h-10 w-10 shrink-0 rounded-lg bg-bg object-contain p-1'
								/>
							) : (
								<Monogram className='h-10 w-10 shrink-0 text-text-muted/75' />
							)}
							<div className='min-w-0'>
								<h3 className='truncate text-sm font-bold'>
									{lang === 'es'
										? item.degree_es
										: item.degree_en}
								</h3>
								<p className='truncate text-xs text-text-muted'>
									{lang === 'es'
										? item.institution_es
										: item.institution_en}
									{level ? ` · ${level}` : ''}
								</p>
								{(item.start_date_en || item.end_date_en) && (
									<p className='truncate text-xs text-text-muted'>
										{lang === 'es'
											? item.start_date_es
											: item.start_date_en}{' '}
										–{' '}
										{lang === 'es'
											? item.end_date_es
											: item.end_date_en}
									</p>
								)}
							</div>
						</div>
					);
				}}
			/>
		</div>
	);
}
