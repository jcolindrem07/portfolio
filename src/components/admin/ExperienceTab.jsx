import { useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Loader2, X } from 'lucide-react';
import { resolveAssetUrl, supabase } from '../../lib/supabase';
import {
	BilingualPair,
	BulletListEditor,
	Field,
	FileUploadField,
	TextInput,
} from './AdminFormControls';
import { formatTags, parseTags } from './tagUtils';

const EMPTY_EXPERIENCE = {
	title_en: '',
	title_es: '',
	organization_en: '',
	organization_es: '',
	type_en: '',
	type_es: '',
	start_date_en: '',
	start_date_es: '',
	end_date_en: '',
	end_date_es: '',
	bullets_en: [],
	bullets_es: [],
	image_url: '',
	image_alt_en: '',
	image_alt_es: '',
	tagsText: '',
	sort_order: 1,
	is_visible: true,
};

export function ExperienceTab({
	experiences,
	lang,
	labels,
	onSaved,
	onStatus,
}) {
	const [form, setForm] = useState(null);
	const [saving, setSaving] = useState(false);

	const openNew = () => {
		const nextOrder =
			experiences.reduce(
				(max, item) => Math.max(max, item.sort_order || 0),
				0,
			) + 1;
		setForm({ ...EMPTY_EXPERIENCE, sort_order: nextOrder });
	};

	const openEdit = (item) => {
		setForm({
			...item,
			bullets_en: item.bullets_en || [],
			bullets_es: item.bullets_es || [],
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
				organization_en: form.organization_en.trim(),
				organization_es: form.organization_es.trim(),
				type_en: form.type_en.trim(),
				type_es: form.type_es.trim(),
				start_date_en: form.start_date_en.trim(),
				start_date_es: form.start_date_es.trim(),
				end_date_en: form.end_date_en.trim(),
				end_date_es: form.end_date_es.trim(),
				bullets_en: form.bullets_en
					.map((b) => b.trim())
					.filter(Boolean),
				bullets_es: form.bullets_es
					.map((b) => b.trim())
					.filter(Boolean),
				image_url: form.image_url?.trim() || '',
				image_alt_en: form.image_alt_en?.trim() || '',
				image_alt_es: form.image_alt_es?.trim() || '',
				tags: parseTags(form.tagsText || ''),
			};

			if (form.id) {
				const { error } = await supabase
					.from('experiences')
					.update(payload)
					.eq('id', form.id);
				if (error) throw error;
			} else {
				const { error } = await supabase
					.from('experiences')
					.insert(payload);
				if (error) throw error;
			}

			setForm(null);
			onStatus({ type: 'success', message: labels.common.savedSuccess });
			await onSaved();
		} catch (err) {
			onStatus({ type: 'error', message: err.message });
		} finally {
			setSaving(false);
		}
	};

	const toggleVisibility = async (item) => {
		try {
			const { error } = await supabase
				.from('experiences')
				.update({ is_visible: !item.is_visible })
				.eq('id', item.id);
			if (error) throw error;
			await onSaved();
		} catch (err) {
			onStatus({ type: 'error', message: err.message });
		}
	};

	const handleDelete = async (id) => {
		if (!window.confirm(labels.common.confirmDelete)) return;
		try {
			const { error } = await supabase
				.from('experiences')
				.delete()
				.eq('id', id);
			if (error) throw error;
			onStatus({ type: 'success', message: labels.common.deletedSuccess });
			await onSaved();
		} catch (err) {
			onStatus({ type: 'error', message: err.message });
		}
	};

	return (
		<div className='flex flex-col gap-6'>
			<div className='flex flex-wrap items-center justify-between gap-3'>
				<h2 className='text-xl font-bold'>
					{labels.experience.heading}
				</h2>
				<button
					type='button'
					onClick={openNew}
					className='inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
				>
					<Plus size={15} />
					{labels.experience.add}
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
								? labels.experience.edit
								: labels.experience.add}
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
						label={labels.experience.title}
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
						label={labels.experience.organization}
						enValue={form.organization_en}
						esValue={form.organization_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, organization_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, organization_es: v }))
						}
						required
					/>

					<BilingualPair
						label={labels.experience.type}
						enValue={form.type_en}
						esValue={form.type_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, type_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, type_es: v }))
						}
						required
					/>

					<BilingualPair
						label={labels.experience.startDate}
						enValue={form.start_date_en}
						esValue={form.start_date_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, start_date_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, start_date_es: v }))
						}
						required
					/>

					<BilingualPair
						label={labels.experience.endDate}
						enValue={form.end_date_en}
						esValue={form.end_date_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, end_date_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, end_date_es: v }))
						}
						required
					/>

					<div className='grid gap-6 md:grid-cols-2'>
						<BulletListEditor
							label={labels.experience.bulletsEn}
							items={form.bullets_en}
							onChange={(list) =>
								setForm((p) => ({ ...p, bullets_en: list }))
							}
							addLabel={labels.common.addBullet}
						/>
						<BulletListEditor
							label={labels.experience.bulletsEs}
							items={form.bullets_es}
							onChange={(list) =>
								setForm((p) => ({ ...p, bullets_es: list }))
							}
							addLabel={labels.common.addBullet}
						/>
					</div>

					<FileUploadField
						label={labels.experience.logo}
						value={form.image_url}
						onChange={(v) =>
							setForm((p) => ({ ...p, image_url: v }))
						}
						accept='image/*'
						folder='experience'
						uploadLabel={labels.common.uploadImage}
						uploadingLabel={labels.common.uploading}
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>

					<BilingualPair
						label={labels.experience.logoAlt}
						enValue={form.image_alt_en}
						esValue={form.image_alt_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, image_alt_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, image_alt_es: v }))
						}
					/>

					<div className='grid gap-4 md:grid-cols-3'>
						<Field label={labels.common.tags}>
							<TextInput
								value={form.tagsText}
								onChange={(v) =>
									setForm((p) => ({ ...p, tagsText: v }))
								}
								placeholder='React, TypeScript, Playwright'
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

			{experiences.length === 0 ? (
				<div className='rounded-2xl border border-border bg-surface p-8 text-center text-sm text-text-muted'>
					{labels.common.noItems}
				</div>
			) : (
				<div className='flex flex-col gap-4'>
					{experiences.map((item) => {
						const img = resolveAssetUrl(item.image_url);
						return (
							<div
								key={item.id}
								className={`flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center ${
									!item.is_visible ? 'opacity-60' : ''
								}`}
							>
								<div className='flex items-center gap-4'>
									{img && (
										<img
											src={img}
											alt={item.title_en}
											className='h-10 w-10 shrink-0 rounded-lg bg-bg object-contain p-1'
										/>
									)}
									<div>
										<h3 className='font-bold'>
											{lang === 'es'
												? item.title_es
												: item.title_en}
										</h3>
										<p className='text-sm text-text-muted'>
											{lang === 'es'
												? item.organization_es
												: item.organization_en}{' '}
											·{' '}
											{lang === 'es'
												? item.type_es
												: item.type_en}
										</p>
										<p className='text-xs text-text-muted'>
											#{item.sort_order} ·{' '}
											{lang === 'es'
												? item.start_date_es
												: item.start_date_en}{' '}
											–{' '}
											{lang === 'es'
												? item.end_date_es
												: item.end_date_en}
										</p>
									</div>
								</div>

								<div className='flex items-center gap-1 self-end sm:self-center'>
									<button
										type='button'
										onClick={() => toggleVisibility(item)}
										title={
											item.is_visible
												? labels.common.visible
												: labels.common.hidden
										}
										className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
									>
										{item.is_visible ? (
											<Eye size={16} />
										) : (
											<EyeOff size={16} />
										)}
									</button>
									<button
										type='button'
										onClick={() => openEdit(item)}
										title={labels.common.edit}
										className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
									>
										<Pencil size={16} />
									</button>
									<button
										type='button'
										onClick={() => handleDelete(item.id)}
										title={labels.common.delete}
										className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
									>
										<Trash2 size={16} />
									</button>
								</div>
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
