import { useState } from 'react';
import {
	Plus,
	Pencil,
	Trash2,
	Eye,
	EyeOff,
	Loader2,
	X,
	Images,
	Video,
	FileText,
} from 'lucide-react';
import { resolveAssetUrl, supabase } from '../../lib/supabase';
import {
	BilingualPair,
	BulletListEditor,
	Field,
	FileUploadField,
	GalleryUploadField,
	TextInput,
} from './AdminFormControls';
import { formatTags, parseTags } from './tagUtils';

const EMPTY_PROJECT = {
	title_en: '',
	title_es: '',
	organization_en: '',
	organization_es: '',
	description_en: '',
	description_es: '',
	detailed_description_en: '',
	detailed_description_es: '',
	bullets_en: [],
	bullets_es: [],
	image_url: '',
	image_alt_en: '',
	image_alt_es: '',
	logo_url: '',
	logo_alt_en: '',
	logo_alt_es: '',
	live_url: '',
	repo_url: '',
	gallery_images: [],
	video_url: '',
	document_url: '',
	document_name: '',
	tagsText: '',
	sort_order: 1,
	is_visible: true,
};

export function ProjectsTab({ projects, lang, labels, onSaved, onStatus }) {
	const [form, setForm] = useState(null);
	const [saving, setSaving] = useState(false);

	const openNew = () => {
		const nextOrder =
			projects.reduce(
				(max, item) => Math.max(max, item.sort_order || 0),
				0,
			) + 1;
		setForm({ ...EMPTY_PROJECT, sort_order: nextOrder });
	};

	const openEdit = (item) => {
		setForm({
			...item,
			bullets_en: item.bullets_en || [],
			bullets_es: item.bullets_es || [],
			gallery_images: item.gallery_images || [],
			tagsText: formatTags(item.tags),
		});
	};

	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		try {
			const cleanGallery = (form.gallery_images || [])
				.map((u) => u.trim())
				.filter(Boolean)
				.slice(0, 10);

			const payload = {
				sort_order: Number(form.sort_order) || 0,
				is_visible: Boolean(form.is_visible),
				title_en: form.title_en.trim(),
				title_es: form.title_es.trim(),
				organization_en: form.organization_en?.trim() || '',
				organization_es: form.organization_es?.trim() || '',
				description_en: form.description_en.trim(),
				description_es: form.description_es.trim(),
				detailed_description_en:
					form.detailed_description_en?.trim() || '',
				detailed_description_es:
					form.detailed_description_es?.trim() || '',
				bullets_en: form.bullets_en
					.map((b) => b.trim())
					.filter(Boolean),
				bullets_es: form.bullets_es
					.map((b) => b.trim())
					.filter(Boolean),
				image_url: form.image_url?.trim() || '',
				image_alt_en: form.image_alt_en?.trim() || '',
				image_alt_es: form.image_alt_es?.trim() || '',
				logo_url: form.logo_url?.trim() || '',
				logo_alt_en: form.logo_alt_en?.trim() || '',
				logo_alt_es: form.logo_alt_es?.trim() || '',
				live_url: form.live_url?.trim() || '',
				repo_url: form.repo_url?.trim() || '',
				gallery_images: cleanGallery,
				video_url: form.video_url?.trim() || '',
				document_url: form.document_url?.trim() || '',
				document_name: form.document_name?.trim() || '',
				tags: parseTags(form.tagsText || ''),
			};

			if (form.id) {
				const { error } = await supabase
					.from('projects')
					.update(payload)
					.eq('id', form.id);
				if (error) throw error;
			} else {
				const { error } = await supabase
					.from('projects')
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
				.from('projects')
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
				.from('projects')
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
				<h2 className='text-xl font-bold'>{labels.projects.heading}</h2>
				<button
					type='button'
					onClick={openNew}
					className='inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
				>
					<Plus size={15} />
					{labels.projects.add}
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
								? labels.projects.edit
								: labels.projects.add}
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
						label={labels.projects.title}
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
						label={labels.projects.organization}
						enValue={form.organization_en}
						esValue={form.organization_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, organization_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, organization_es: v }))
						}
					/>

					<BilingualPair
						label={labels.projects.shortDesc}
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
						required
					/>

					<BilingualPair
						label={labels.projects.detailedDesc}
						enValue={form.detailed_description_en}
						esValue={form.detailed_description_es}
						onEnChange={(v) =>
							setForm((p) => ({
								...p,
								detailed_description_en: v,
							}))
						}
						onEsChange={(v) =>
							setForm((p) => ({
								...p,
								detailed_description_es: v,
							}))
						}
						multiline
						rows={3}
					/>

					<div className='grid gap-6 md:grid-cols-2'>
						<BulletListEditor
							label={labels.projects.bulletsEn}
							items={form.bullets_en}
							onChange={(list) =>
								setForm((p) => ({ ...p, bullets_en: list }))
							}
							addLabel={labels.common.addBullet}
						/>
						<BulletListEditor
							label={labels.projects.bulletsEs}
							items={form.bullets_es}
							onChange={(list) =>
								setForm((p) => ({ ...p, bullets_es: list }))
							}
							addLabel={labels.common.addBullet}
						/>
					</div>

					<FileUploadField
						label={labels.projects.screenshot}
						value={form.image_url}
						onChange={(v) =>
							setForm((p) => ({ ...p, image_url: v }))
						}
						accept='image/*'
						folder='projects'
						maxSizeMB={10}
						uploadLabel={labels.common.uploadImage}
						uploadingLabel={labels.common.uploading}
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>

					<BilingualPair
						label={labels.projects.screenshotAlt}
						enValue={form.image_alt_en}
						esValue={form.image_alt_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, image_alt_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, image_alt_es: v }))
						}
					/>

					<GalleryUploadField
						label={labels.projects.gallery}
						images={form.gallery_images || []}
						onChange={(imgs) =>
							setForm((p) => ({ ...p, gallery_images: imgs }))
						}
						folder='projects/gallery'
						maxCount={10}
						maxSizeMB={10}
						uploadLabel={labels.projects.galleryAddPhotos}
						uploadingLabel={labels.common.uploading}
						addUrlLabel={labels.projects.galleryAddUrl}
						maxReachedMessage={labels.projects.galleryMaxReached}
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>

					<FileUploadField
						label={labels.projects.video}
						value={form.video_url}
						onChange={(v) =>
							setForm((p) => ({ ...p, video_url: v }))
						}
						accept='video/*'
						folder='projects/videos'
						maxSizeMB={50}
						uploadLabel={labels.projects.uploadVideo}
						uploadingLabel={labels.common.uploading}
						previewType='link'
						placeholder='https://youtube.com/... or upload MP4/WebM'
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>

					<div className='grid gap-4 md:grid-cols-2'>
						<FileUploadField
							label={labels.projects.document}
							value={form.document_url}
							onChange={(v) =>
								setForm((p) => ({ ...p, document_url: v }))
							}
							onUploadMeta={({ fileName }) =>
								setForm((p) => ({
									...p,
									document_name: fileName || '',
								}))
							}
							accept='application/pdf,.pdf,.md,.markdown,text/markdown'
							folder='projects/documents'
							maxSizeMB={25}
							uploadLabel={labels.projects.uploadDocument}
							uploadingLabel={labels.common.uploading}
							previewType='link'
							placeholder='https://... (.pdf or .md)'
							onError={(msg) =>
								onStatus({ type: 'error', message: msg })
							}
						/>
						<Field label={labels.projects.documentName}>
							<TextInput
								value={form.document_name}
								onChange={(v) =>
									setForm((p) => ({ ...p, document_name: v }))
								}
								placeholder='architecture-notes.md'
							/>
						</Field>
					</div>

					<FileUploadField
						label={labels.projects.logo}
						value={form.logo_url}
						onChange={(v) =>
							setForm((p) => ({ ...p, logo_url: v }))
						}
						accept='image/*'
						folder='projects'
						uploadLabel={labels.common.uploadImage}
						uploadingLabel={labels.common.uploading}
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>

					<BilingualPair
						label={labels.projects.logoAlt}
						enValue={form.logo_alt_en}
						esValue={form.logo_alt_es}
						onEnChange={(v) =>
							setForm((p) => ({ ...p, logo_alt_en: v }))
						}
						onEsChange={(v) =>
							setForm((p) => ({ ...p, logo_alt_es: v }))
						}
					/>

					<div className='grid gap-4 md:grid-cols-2'>
						<Field label={labels.projects.liveUrl}>
							<TextInput
								type='url'
								value={form.live_url}
								onChange={(v) =>
									setForm((p) => ({ ...p, live_url: v }))
								}
								placeholder='https://...'
							/>
						</Field>
						<Field label={labels.projects.repoUrl}>
							<TextInput
								type='url'
								value={form.repo_url}
								onChange={(v) =>
									setForm((p) => ({ ...p, repo_url: v }))
								}
								placeholder='https://github.com/...'
							/>
						</Field>
					</div>

					<div className='grid gap-4 md:grid-cols-3'>
						<Field label={labels.common.tags}>
							<TextInput
								value={form.tagsText}
								onChange={(v) =>
									setForm((p) => ({ ...p, tagsText: v }))
								}
								placeholder='React, Python, PostgreSQL'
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

			{projects.length === 0 ? (
				<div className='rounded-2xl border border-border bg-surface p-8 text-center text-sm text-text-muted'>
					{labels.common.noItems}
				</div>
			) : (
				<div className='grid gap-4 md:grid-cols-2'>
					{projects.map((item) => {
						const img = resolveAssetUrl(item.image_url);
						return (
							<div
								key={item.id}
								className={`flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 ${
									!item.is_visible ? 'opacity-60' : ''
								}`}
							>
								<div className='flex flex-col gap-3'>
									{img && (
										<img
											src={img}
											alt={item.title_en}
											className='aspect-video w-full rounded-lg bg-bg object-cover'
										/>
									)}
									<div>
										<h3 className='font-bold'>
											{lang === 'es'
												? item.title_es
												: item.title_en}
										</h3>
										<p className='mt-1 line-clamp-2 text-sm text-text-muted'>
											{lang === 'es'
												? item.description_es
												: item.description_en}
										</p>
										<p className='mt-2 text-xs text-text-muted'>
											#{item.sort_order} ·{' '}
											{(item.tags || []).join(', ')}
										</p>
										{((item.gallery_images || []).length >
											0 ||
											item.video_url ||
											item.document_url) && (
											<div className='mt-2 flex flex-wrap gap-1.5 text-[11px] text-text-muted'>
												{(item.gallery_images || [])
													.length > 0 && (
													<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2 py-0.5'>
														<Images size={11} />{' '}
														{
															item.gallery_images
																.length
														}
													</span>
												)}
												{item.video_url && (
													<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2 py-0.5'>
														<Video size={11} />{' '}
														Video
													</span>
												)}
												{item.document_url && (
													<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2 py-0.5'>
														<FileText size={11} />{' '}
														Docs
													</span>
												)}
											</div>
										)}
									</div>
								</div>

								<div className='flex items-center justify-end gap-1 border-t border-border pt-3'>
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
