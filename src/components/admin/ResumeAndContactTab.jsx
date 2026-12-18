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

export function ResumeAndContactTab({ profile, labels, onSaved, onStatus }) {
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
				resume_en_url: form.resume_en_url || '',
				resume_es_url: form.resume_es_url || '',
				contact_title_en: form.contact_title_en || '',
				contact_title_es: form.contact_title_es || '',
				contact_body_en: form.contact_body_en || '',
				contact_body_es: form.contact_body_es || '',
				email: form.email || '',
				phone: form.phone || '',
				whatsapp_link: form.whatsapp_link || '',
				linkedin_handle: form.linkedin_handle || '',
				linkedin_url: form.linkedin_url || '',
				github_handle: form.github_handle || '',
				github_url: form.github_url || '',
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
					{labels.resumeContact.resumeHeading}
				</h2>
				<div className='grid gap-6 md:grid-cols-2'>
					<FileUploadField
						label={labels.resumeContact.resumeEn}
						value={form.resume_en_url}
						onChange={(v) => updateField('resume_en_url', v)}
						accept='application/pdf,.pdf'
						folder='resumes'
						uploadLabel={labels.common.uploadPdf}
						uploadingLabel={labels.common.uploading}
						previewType='pdf'
						hint={labels.resumeContact.resumeHint}
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>
					<FileUploadField
						label={labels.resumeContact.resumeEs}
						value={form.resume_es_url}
						onChange={(v) => updateField('resume_es_url', v)}
						accept='application/pdf,.pdf'
						folder='resumes'
						uploadLabel={labels.common.uploadPdf}
						uploadingLabel={labels.common.uploading}
						previewType='pdf'
						hint={labels.resumeContact.resumeHint}
						onError={(msg) =>
							onStatus({ type: 'error', message: msg })
						}
					/>
				</div>
			</section>

			<section className='rounded-2xl border border-border bg-surface p-6'>
				<h2 className='mb-5 text-xl font-bold'>
					{labels.resumeContact.contactHeading}
				</h2>
				<div className='flex flex-col gap-4'>
					<BilingualPair
						label={labels.resumeContact.contactTitle}
						enValue={form.contact_title_en}
						esValue={form.contact_title_es}
						onEnChange={(v) => updateField('contact_title_en', v)}
						onEsChange={(v) => updateField('contact_title_es', v)}
					/>
					<BilingualPair
						label={labels.resumeContact.contactBody}
						enValue={form.contact_body_en}
						esValue={form.contact_body_es}
						onEnChange={(v) => updateField('contact_body_en', v)}
						onEsChange={(v) => updateField('contact_body_es', v)}
						multiline
						rows={2}
					/>

					<div className='grid gap-4 pt-2 md:grid-cols-2'>
						<Field label={labels.email}>
							<TextInput
								type='email'
								value={form.email}
								onChange={(v) => updateField('email', v)}
							/>
						</Field>
						<Field label={labels.resumeContact.phone}>
							<TextInput
								value={form.phone}
								onChange={(v) => updateField('phone', v)}
							/>
						</Field>
						<Field label={labels.resumeContact.whatsappLink}>
							<TextInput
								value={form.whatsapp_link}
								onChange={(v) =>
									updateField('whatsapp_link', v)
								}
							/>
						</Field>
						<Field label={labels.resumeContact.githubHandle}>
							<TextInput
								value={form.github_handle}
								onChange={(v) =>
									updateField('github_handle', v)
								}
							/>
						</Field>
						<Field label={labels.resumeContact.githubUrl}>
							<TextInput
								value={form.github_url}
								onChange={(v) => updateField('github_url', v)}
							/>
						</Field>
						<Field label={labels.resumeContact.linkedinHandle}>
							<TextInput
								value={form.linkedin_handle}
								onChange={(v) =>
									updateField('linkedin_handle', v)
								}
							/>
						</Field>
						<Field label={labels.resumeContact.linkedinUrl}>
							<TextInput
								value={form.linkedin_url}
								onChange={(v) => updateField('linkedin_url', v)}
							/>
						</Field>
					</div>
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
