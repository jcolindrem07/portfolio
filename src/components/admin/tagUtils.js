export function parseTags(tagsString) {
	return tagsString
		.split(',')
		.map((t) => t.trim())
		.filter(Boolean);
}

export function formatTags(tagsArray) {
	return Array.isArray(tagsArray) ? tagsArray.join(', ') : '';
}
