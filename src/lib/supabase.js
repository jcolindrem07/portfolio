import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey =
	import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
	import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
	? createClient(supabaseUrl, supabaseKey)
	: null;

export const STORAGE_BUCKET = 'portfolio-assets';

/**
 * Resolves relative paths (e.g. "./images/...") against Vite's BASE_URL so
 * static assets in `public/` load properly from nested routes like `/admin`,
 * while leaving external/Supabase Storage URLs untouched.
 */
export function resolveAssetUrl(url) {
	if (!url) return '';
	if (
		url.startsWith('http://') ||
		url.startsWith('https://') ||
		url.startsWith('data:') ||
		url.startsWith('blob:')
	) {
		return url;
	}
	const base = import.meta.env.BASE_URL || '/';
	const normalizedBase = base.endsWith('/') ? base : `${base}/`;
	if (url.startsWith('./')) {
		return `${normalizedBase}${url.slice(2)}`;
	}
	if (url.startsWith('/')) {
		if (url.startsWith(normalizedBase)) return url;
		return `${normalizedBase}${url.slice(1)}`;
	}
	return `${normalizedBase}${url}`;
}

/**
 * Uploads a File object to the `portfolio-assets` bucket under `folder`
 * and returns its public URL. Optionally enforces `maxSizeMB`.
 */
export async function uploadPortfolioFile(
	file,
	folder = 'uploads',
	{ maxSizeMB } = {},
) {
	if (!supabase) {
		throw new Error('Supabase is not configured.');
	}

	if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
		throw new Error(
			`File "${file.name}" exceeds the ${maxSizeMB} MB size limit.`,
		);
	}

	const ext = file.name.includes('.') ? file.name.split('.').pop() : '';
	const baseName = file.name
		.replace(/\.[^/.]+$/, '')
		.toLowerCase()
		.replace(/[^a-z0-9-_]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 50);

	const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
	const fileName = `${baseName || 'file'}-${uniqueSuffix}${ext ? `.${ext}` : ''}`;
	const filePath = `${folder}/${fileName}`;

	const { error: uploadError } = await supabase.storage
		.from(STORAGE_BUCKET)
		.upload(filePath, file, {
			cacheControl: '3600',
			upsert: false,
			contentType: file.type || undefined,
		});

	if (uploadError) {
		throw uploadError;
	}

	const { data } = supabase.storage
		.from(STORAGE_BUCKET)
		.getPublicUrl(filePath);

	return {
		path: filePath,
		publicUrl: data.publicUrl,
	};
}
