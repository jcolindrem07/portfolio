/**
 * Triggers a file download (using fetch->blob when allowed so cross-origin
 * Supabase Storage URLs download cleanly with filename) and reports status via
 * toast callbacks. Falls back to opening in a new tab if CORS blocks fetch.
 */
export async function downloadWithToast({
	url,
	filename,
	toast,
	labels = {},
}) {
	if (!url) return;
	const title = labels.downloadingTitle || 'Download';
	toast?.info(labels.downloadingResume || 'Downloading file...', title);

	try {
		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`HTTP ${res.status}`);
		}
		const blob = await res.blob();
		const blobUrl = URL.createObjectURL(blob);
		const anchor = document.createElement('a');
		anchor.href = blobUrl;
		anchor.download = filename || 'download';
		document.body.appendChild(anchor);
		anchor.click();
		anchor.remove();
		setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
		toast?.success(
			labels.downloadComplete || 'Download started successfully.',
			title,
		);
	} catch (err) {
		// If it's a 404 or network failure on a same-origin file, surface error;
		// if CORS blocked a cross-origin URL, open it in a new tab as fallback.
		const isHttpError =
			err instanceof Error && err.message.startsWith('HTTP ');
		if (isHttpError) {
			toast?.error(
				`${labels.downloadFailed || 'Could not download file.'} (${err.message})`,
				title,
			);
			return;
		}
		window.open(url, '_blank', 'noopener,noreferrer');
		toast?.success(
			labels.downloadComplete || 'Download started successfully.',
			title,
		);
	}
}
