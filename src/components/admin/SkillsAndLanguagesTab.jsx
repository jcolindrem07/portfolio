import { useState } from 'react';
import {
	Plus,
	Pencil,
	Trash2,
	Eye,
	EyeOff,
	Loader2,
	X,
	FileText,
	ExternalLink,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { FLAG_OPTIONS, getFlagComponent } from '../../lib/flags';
import {
	BilingualPair,
	Field,
	FileUploadField,
	TextInput,
} from './AdminFormControls';

const EMPTY_SKILL = {
	title_en: '',
	title_es: '',
	icon: '',
	sort_order: 1,
	is_visible: true,
};

const EMPTY_LANGUAGE = {
	name_en: '',
	name_es: '',
	level_en: '',
	level_es: '',
	flag_code: '',
	certificate_file_url: '',
	certificate_url: '',
	sort_order: 1,
	is_visible: true,
};

export function SkillsAndLanguagesTab({
	skills,
	languages,
	lang,
	labels,
	onSaved,
	onStatus,
}) {
	const [skillForm, setSkillForm] = useState(null);
	const [langForm, setLangForm] = useState(null);
	const [flagSearch, setFlagSearch] = useState('');
	const [saving, setSaving] = useState(false);

	const openNewSkill = () => {
		const nextOrder =
			skills.reduce((max, s) => Math.max(max, s.sort_order || 0), 0) + 1;
		setSkillForm({ ...EMPTY_SKILL, sort_order: nextOrder });
	};

	const openNewLanguage = () => {
		const nextOrder =
			languages.reduce((max, l) => Math.max(max, l.sort_order || 0), 0) +
			1;
		setFlagSearch('');
		setLangForm({ ...EMPTY_LANGUAGE, sort_order: nextOrder });
	};

	const saveSkill = async (e) => {
		e.preventDefault();
		setSaving(true);
		try {
			const payload = {
				title_en: skillForm.title_en.trim(),
				title_es: skillForm.title_es.trim(),
				icon: skillForm.icon.trim(),
				sort_order: Number(skillForm.sort_order) || 0,
				is_visible: Boolean(skillForm.is_visible),
			};

			if (skillForm.id) {
				const { error } = await supabase
					.from('skills')
					.update(payload)
					.eq('id', skillForm.id);
				if (error) throw error;
			} else {
				const { error } = await supabase.from('skills').insert(payload);
				if (error) throw error;
			}

			setSkillForm(null);
			onStatus({ type: 'success', message: labels.common.savedSuccess });
			await onSaved();
		} catch (err) {
			onStatus({ type: 'error', message: err.message });
		} finally {
			setSaving(false);
		}
	};

	const toggleSkillVisibility = async (skill) => {
		try {
			const { error } = await supabase
				.from('skills')
				.update({ is_visible: !skill.is_visible })
				.eq('id', skill.id);
			if (error) throw error;
			await onSaved();
		} catch (err) {
			onStatus({ type: 'error', message: err.message });
		}
	};

	const deleteSkill = async (id) => {
		if (!window.confirm(labels.common.confirmDelete)) return;
		try {
			const { error } = await supabase
				.from('skills')
				.delete()
				.eq('id', id);
			if (error) throw error;
			onStatus({ type: 'success', message: labels.common.deletedSuccess });
			await onSaved();
		} catch (err) {
			onStatus({ type: 'error', message: err.message });
		}
	};

	const saveLanguage = async (e) => {
		e.preventDefault();
		setSaving(true);
		try {
			const payload = {
				name_en: langForm.name_en.trim(),
				name_es: langForm.name_es.trim(),
				level_en: langForm.level_en.trim(),
				level_es: langForm.level_es.trim(),
				flag_code: (langForm.flag_code || '').trim().toUpperCase(),
				certificate_file_url:
					langForm.certificate_file_url?.trim() || '',
				certificate_url: langForm.certificate_url?.trim() || '',
				sort_order: Number(langForm.sort_order) || 0,
				is_visible: Boolean(langForm.is_visible),
			};

			if (langForm.id) {
				const { error } = await supabase
					.from('languages')
					.update(payload)
					.eq('id', langForm.id);
				if (error) throw error;
			} else {
				const { error } = await supabase
					.from('languages')
					.insert(payload);
				if (error) throw error;
			}

			setLangForm(null);
			onStatus({ type: 'success', message: labels.common.savedSuccess });
			await onSaved();
		} catch (err) {
			onStatus({ type: 'error', message: err.message });
		} finally {
			setSaving(false);
		}
	};

	const deleteLanguage = async (id) => {
		if (!window.confirm(labels.common.confirmDelete)) return;
		try {
			const { error } = await supabase
				.from('languages')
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
		<div className='flex flex-col gap-10'>
			{/* Technologies */}
			<section className='flex flex-col gap-5'>
				<div className='flex flex-wrap items-center justify-between gap-3'>
					<h2 className='text-xl font-bold'>
						{labels.skills.techHeading}
					</h2>
					<button
						type='button'
						onClick={openNewSkill}
						className='inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
					>
						<Plus size={15} />
						{labels.skills.addTech}
					</button>
				</div>

				{skillForm && (
					<form
						onSubmit={saveSkill}
						className='flex flex-col gap-4 rounded-2xl border border-accent/60 bg-surface p-6'
					>
						<div className='flex items-center justify-between'>
							<h3 className='font-bold'>
								{skillForm.id
									? labels.skills.editTech
									: labels.skills.addTech}
							</h3>
							<button
								type='button'
								onClick={() => setSkillForm(null)}
								className='rounded-full p-1 hover:opacity-70'
							>
								<X size={18} />
							</button>
						</div>

						<BilingualPair
							label={labels.skills.title}
							enValue={skillForm.title_en}
							esValue={skillForm.title_es}
							onEnChange={(v) =>
								setSkillForm((p) => ({ ...p, title_en: v }))
							}
							onEsChange={(v) =>
								setSkillForm((p) => ({ ...p, title_es: v }))
							}
							required
						/>

						<div className='grid gap-4 md:grid-cols-3'>
							<Field
								label={labels.skills.iconSlug}
								hint={labels.skills.iconHint}
							>
								<div className='flex items-center gap-3'>
									<TextInput
										value={skillForm.icon}
										onChange={(v) =>
											setSkillForm((p) => ({
												...p,
												icon: v,
											}))
										}
										placeholder='react'
										required
									/>
									{skillForm.icon && (
										<img
											src={`https://thesvg.org/icons/${skillForm.icon.trim()}/default.svg`}
											alt={skillForm.icon}
											className='h-8 w-8 shrink-0'
										/>
									)}
								</div>
							</Field>
							<Field label={labels.common.sortOrder}>
								<TextInput
									type='number'
									value={skillForm.sort_order}
									onChange={(v) =>
										setSkillForm((p) => ({
											...p,
											sort_order: v,
										}))
									}
								/>
							</Field>
							<div className='flex items-center pt-5'>
								<label className='flex cursor-pointer items-center gap-2 text-sm font-medium'>
									<input
										type='checkbox'
										checked={skillForm.is_visible}
										onChange={(e) =>
											setSkillForm((p) => ({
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
								onClick={() => setSkillForm(null)}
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
									<Loader2
										size={14}
										className='animate-spin'
									/>
								)}
								{skillForm.id
									? labels.common.update
									: labels.common.create}
							</button>
						</div>
					</form>
				)}

				<div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
					{skills.map((skill) => (
						<div
							key={skill.id}
							className={`flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 ${
								!skill.is_visible ? 'opacity-60' : ''
							}`}
						>
							<div className='flex min-w-0 items-center gap-3'>
								<img
									src={`https://thesvg.org/icons/${skill.icon}/default.svg`}
									alt={skill.title_en}
									className='h-7 w-7 shrink-0'
								/>
								<div className='min-w-0'>
									<p className='truncate text-sm font-bold'>
										{lang === 'es'
											? skill.title_es
											: skill.title_en}
									</p>
									<p className='truncate text-xs text-text-muted'>
										#{skill.sort_order} · {skill.icon}
									</p>
								</div>
							</div>
							<div className='flex shrink-0 items-center gap-1'>
								<button
									type='button'
									onClick={() => toggleSkillVisibility(skill)}
									title={
										skill.is_visible
											? labels.common.visible
											: labels.common.hidden
									}
									className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
								>
									{skill.is_visible ? (
										<Eye size={15} />
									) : (
										<EyeOff size={15} />
									)}
								</button>
								<button
									type='button'
									onClick={() => setSkillForm(skill)}
									title={labels.common.edit}
									className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
								>
									<Pencil size={15} />
								</button>
								<button
									type='button'
									onClick={() => deleteSkill(skill.id)}
									title={labels.common.delete}
									className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
								>
									<Trash2 size={15} />
								</button>
							</div>
						</div>
					))}
				</div>
			</section>

			{/* Spoken Languages */}
			<section className='flex flex-col gap-5'>
				<div className='flex flex-wrap items-center justify-between gap-3'>
					<h2 className='text-xl font-bold'>
						{labels.skills.langHeading}
					</h2>
					<button
						type='button'
						onClick={openNewLanguage}
						className='inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-bg transition hover:bg-accent-hover'
					>
						<Plus size={15} />
						{labels.skills.addLang}
					</button>
				</div>

				{langForm && (
					<form
						onSubmit={saveLanguage}
						className='flex flex-col gap-4 rounded-2xl border border-accent/60 bg-surface p-6'
					>
						<div className='flex items-center justify-between'>
							<h3 className='font-bold'>
								{langForm.id
									? labels.skills.editLang
									: labels.skills.addLang}
							</h3>
							<button
								type='button'
								onClick={() => setLangForm(null)}
								className='rounded-full p-1 hover:opacity-70'
							>
								<X size={18} />
							</button>
						</div>

						<BilingualPair
							label={labels.skills.langName}
							enValue={langForm.name_en}
							esValue={langForm.name_es}
							onEnChange={(v) =>
								setLangForm((p) => ({ ...p, name_en: v }))
							}
							onEsChange={(v) =>
								setLangForm((p) => ({ ...p, name_es: v }))
							}
							required
						/>
						<BilingualPair
							label={labels.skills.langLevel}
							enValue={langForm.level_en}
							esValue={langForm.level_es}
							onEnChange={(v) =>
								setLangForm((p) => ({ ...p, level_en: v }))
							}
							onEsChange={(v) =>
								setLangForm((p) => ({ ...p, level_es: v }))
							}
							required
						/>

						{/* Flag Picker */}
						<div className='flex flex-col gap-2'>
							<div className='flex flex-wrap items-center justify-between gap-2'>
								<span className='text-xs font-semibold uppercase tracking-wider text-text-muted'>
									{labels.skills.langFlag}
								</span>
								{(() => {
									const SelectedFlag = getFlagComponent(
										langForm.flag_code,
									);
									return (
										<div className='flex items-center gap-2 text-xs text-text-muted'>
											{SelectedFlag ? (
												<>
													<SelectedFlag className='h-4 w-6 rounded-xs border border-border object-cover' />
													<span className='font-semibold text-text'>
														{langForm.flag_code}
													</span>
												</>
											) : (
												<span>
													{labels.skills.langFlagNone}
												</span>
											)}
										</div>
									);
								})()}
							</div>

							<div className='flex flex-wrap items-center gap-2'>
								<div className='min-w-[180px] flex-1'>
									<TextInput
										value={flagSearch}
										onChange={setFlagSearch}
										placeholder={
											labels.skills.langFlagSearch
										}
									/>
								</div>
								<button
									type='button'
									onClick={() =>
										setLangForm((p) => ({
											...p,
											flag_code: '',
										}))
									}
									className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
										!langForm.flag_code
											? 'border-accent bg-accent text-bg'
											: 'border-border bg-bg text-text hover:opacity-80'
									}`}
								>
									{labels.skills.langFlagNone}
								</button>
							</div>

							<div className='grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded-xl border border-border bg-bg p-2.5 sm:grid-cols-3 md:grid-cols-4'>
								{FLAG_OPTIONS.filter((opt) => {
									const q = flagSearch.trim().toLowerCase();
									if (!q) return true;
									return (
										opt.code.toLowerCase().includes(q) ||
										opt.labelEn.toLowerCase().includes(q) ||
										opt.labelEs.toLowerCase().includes(q)
									);
								}).map((opt) => {
									const FlagComp = opt.Component;
									const isSelected =
										(langForm.flag_code || '').toUpperCase() ===
										opt.code;
									return (
										<button
											key={opt.code}
											type='button'
											onClick={() =>
												setLangForm((p) => ({
													...p,
													flag_code: opt.code,
												}))
											}
											className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
												isSelected
													? 'border-accent bg-accent text-bg font-semibold'
													: 'border-border bg-surface text-text hover:opacity-85'
											}`}
										>
											<FlagComp className='h-4 w-6 shrink-0 rounded-xs object-cover' />
											<span className='truncate'>
												{lang === 'es'
													? opt.labelEs
													: opt.labelEn}
											</span>
										</button>
									);
								})}
							</div>
						</div>

						<FileUploadField
							label={labels.skills.langCertFile}
							value={langForm.certificate_file_url}
							onChange={(v) =>
								setLangForm((p) => ({
									...p,
									certificate_file_url: v,
								}))
							}
							accept='image/*,application/pdf,.pdf'
							folder='languages'
							maxSizeMB={10}
							uploadLabel={labels.skills.uploadFile}
							uploadingLabel={labels.common.uploading}
							previewType='auto'
							onError={(msg) =>
								onStatus({ type: 'error', message: msg })
							}
						/>

						<Field label={labels.skills.langCertUrl}>
							<TextInput
								type='url'
								value={langForm.certificate_url}
								onChange={(v) =>
									setLangForm((p) => ({
										...p,
										certificate_url: v,
									}))
								}
								placeholder='https://...'
							/>
						</Field>

						<div className='grid gap-4 md:grid-cols-2'>
							<Field label={labels.common.sortOrder}>
								<TextInput
									type='number'
									value={langForm.sort_order}
									onChange={(v) =>
										setLangForm((p) => ({
											...p,
											sort_order: v,
										}))
									}
								/>
							</Field>
							<div className='flex items-center pt-5'>
								<label className='flex cursor-pointer items-center gap-2 text-sm font-medium'>
									<input
										type='checkbox'
										checked={langForm.is_visible}
										onChange={(e) =>
											setLangForm((p) => ({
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
								onClick={() => setLangForm(null)}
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
									<Loader2
										size={14}
										className='animate-spin'
									/>
								)}
								{langForm.id
									? labels.common.update
									: labels.common.create}
							</button>
						</div>
					</form>
				)}

				<div className='grid gap-3 sm:grid-cols-2'>
					{languages.map((item) => {
						const FlagIcon = getFlagComponent(item.flag_code);
						return (
							<div
								key={item.id}
								className={`flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 ${
									item.is_visible === false
										? 'opacity-60'
										: ''
								}`}
							>
								<div className='flex items-center gap-3'>
									{FlagIcon && (
										<FlagIcon className='h-6 w-9 shrink-0 rounded-sm border border-border/60 object-cover' />
									)}
									<div>
										<p className='text-sm font-bold'>
											{lang === 'es'
												? item.name_es
												: item.name_en}
										</p>
										<p className='text-xs text-text-muted'>
											{lang === 'es'
												? item.level_es
												: item.level_en}
										</p>
										{(item.certificate_file_url ||
											item.certificate_url) && (
											<div className='mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-text-muted'>
												{item.certificate_file_url && (
													<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2 py-0.5'>
														<FileText size={11} />{' '}
														File
													</span>
												)}
												{item.certificate_url && (
													<span className='inline-flex items-center gap-1 rounded-full bg-bg px-2 py-0.5'>
														<ExternalLink
															size={11}
														/>{' '}
														Link
													</span>
												)}
											</div>
										)}
									</div>
								</div>
								<div className='flex items-center gap-1'>
									<button
										type='button'
										onClick={() => {
											setFlagSearch('');
											setLangForm(item);
										}}
										className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
									>
										<Pencil size={15} />
									</button>
									<button
										type='button'
										onClick={() => deleteLanguage(item.id)}
										className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
									>
										<Trash2 size={15} />
									</button>
								</div>
							</div>
						);
					})}
				</div>
			</section>
		</div>
	);
}
