import { useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatSupabaseError } from '../../lib/portfolioService';
import {
	BilingualPair,
	Field,
	FileUploadField,
	TextInput,
} from './AdminFormControls';

export function ProfileAndAboutTab({ profile, labels, onSaved, onStatus }) {
	const [form, setForm] = useState(profile);
	const [saving, setSaving] = useState(false);

	const updateField = (key, value) => {
		setForm((prev) => ({ ...prev, [key]: value }));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setSaving(true);
		try {
			const payload = {
				id: 1,
				simple_name: form.simple_name || '',
				full_name: form.full_name || '',
				first_name: form.first_name || '',
				initials_sm: form.initials_sm || '',
				initials_full: form.initials_full || '',
				page_title_en: form.page_title_en || '',
				page_title_es: form.page_title_es || '',
				profile_image_url: form.profile_image_url || '',
				role_en: form.role_en || '',
				role_es: form.role_es || '',
				hero_heading_en: form.hero_heading_en || '',
				hero_heading_es: form.hero_heading_es || '',
				tagline_en: form.tagline_en || '',
				tagline_es: form.tagline_es || '',
				about_title_en: form.about_title_en || '',
				about_title_es: form.about_title_es || '',
				about_body_en: form.about_body_en || '',
				about_body_es: form.about_body_es || '',
				location_en: form.location_en || '',
				location_es: form.location_es || '',
				availability_en: form.availability_en || '',
				availability_es: form.availability_es || '',
			};

			const { error } = await supabase
				.from('site_profile')
				.upsert(payload, { onConflict: 'id' });

			if (error) throw error;
			onStatus({ type: 'success', message: labels.common.savedSuccess });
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

	return (
		<form onSubmit={handleSubmit} className='flex flex-col gap-8'>
			<section className='rounded-2xl border border-border bg-surface p-6'>
				<h2 className='mb-5 text-xl font-bold'>
					{labels.profile.personalHeading}
				</h2>
				<div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
					<Field label={labels.profile.simpleName}>
						<TextInput
							value={form.simple_name}
							onChange={(v) => updateField('simple_name', v)}
							required
						/>
					</Field>
					<Field label={labels.profile.fullName}>
						<TextInput
							value={form.full_name}
							onChange={(v) => updateField('full_name', v)}
						/>
					</Field>
					<Field label={labels.profile.firstName}>
						<TextInput
							value={form.first_name}
							onChange={(v) => updateField('first_name', v)}
						/>
					</Field>
					<Field label={labels.profile.initialsSm}>
						<TextInput
							value={form.initials_sm}
							onChange={(v) => updateField('initials_sm', v)}
						/>
					</Field>
					<Field label={labels.profile.initialsFull}>
						<TextInput
							value={form.initials_full}
							onChange={(v) => updateField('initials_full', v)}
						/>
					</Field>
				</div>

				<div className='mt-5 flex flex-col gap-4 border-t border-border pt-5'>
					<BilingualPair
						label={labels.profile.pageTitle}
						enValue={form.page_title_en}
						esValue={form.page_title_es}
						onEnChange={(v) => updateField('page_title_en', v)}
						onEsChange={(v) => updateField('page_title_es', v)}
					/>
					<FileUploadField
						label={labels.profile.profileImage}
						value={form.profile_image_url}
						onChange={(v) => updateField('profile_image_url', v)}
						accept='image/*'
						folder='profile'
						maxSizeMB={10}
						uploadLabel={labels.common.uploadImage}
						uploadingLabel={labels.common.uploading}
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>
				</div>
			</section>

			<section className='rounded-2xl border border-border bg-surface p-6'>
				<h2 className='mb-5 text-xl font-bold'>
					{labels.profile.heroHeading}
				</h2>
				<div className='flex flex-col gap-4'>
					<BilingualPair
						label={labels.profile.role}
						enValue={form.role_en}
						esValue={form.role_es}
						onEnChange={(v) => updateField('role_en', v)}
						onEsChange={(v) => updateField('role_es', v)}
						required
					/>
					<BilingualPair
						label={labels.profile.heading}
						enValue={form.hero_heading_en}
						esValue={form.hero_heading_es}
						onEnChange={(v) => updateField('hero_heading_en', v)}
						onEsChange={(v) => updateField('hero_heading_es', v)}
						required
					/>
					<BilingualPair
						label={labels.profile.tagline}
						enValue={form.tagline_en}
						esValue={form.tagline_es}
						onEnChange={(v) => updateField('tagline_en', v)}
						onEsChange={(v) => updateField('tagline_es', v)}
						multiline
						rows={2}
					/>
				</div>
			</section>

			<section className='rounded-2xl border border-border bg-surface p-6'>
				<h2 className='mb-5 text-xl font-bold'>
					{labels.profile.aboutHeading}
				</h2>
				<div className='flex flex-col gap-4'>
					<BilingualPair
						label={labels.profile.aboutTitle}
						enValue={form.about_title_en}
						esValue={form.about_title_es}
						onEnChange={(v) => updateField('about_title_en', v)}
						onEsChange={(v) => updateField('about_title_es', v)}
						required
					/>
					<BilingualPair
						label={labels.profile.aboutBody}
						enValue={form.about_body_en}
						esValue={form.about_body_es}
						onEnChange={(v) => updateField('about_body_en', v)}
						onEsChange={(v) => updateField('about_body_es', v)}
						multiline
						rows={5}
					/>
					<BilingualPair
						label={labels.profile.location}
						enValue={form.location_en}
						esValue={form.location_es}
						onEnChange={(v) => updateField('location_en', v)}
						onEsChange={(v) => updateField('location_es', v)}
					/>
					<BilingualPair
						label={labels.profile.availability}
						enValue={form.availability_en}
						esValue={form.availability_es}
						onEnChange={(v) => updateField('availability_en', v)}
						onEsChange={(v) => updateField('availability_es', v)}
					/>
				</div>
			</section>

			<div className='flex justify-end'>
				<button
					type='submit'
					disabled={saving}
					className='inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-bg transition hover:bg-accent-hover disabled:opacity-60'
				>
					{saving ? (
						<Loader2 size={16} className='animate-spin' />
					) : (
						<Save size={16} />
					)}
					{saving ? labels.common.saving : labels.common.save}
				</button>
			</div>
		</form>
	);
}
