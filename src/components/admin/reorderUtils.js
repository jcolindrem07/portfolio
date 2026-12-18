import { supabase } from '../../lib/supabase';

export async function persistTableOrder(tableName, orderedItems) {
	const updates = orderedItems
		.map((item, idx) => ({
			id: item.id,
			nextOrder: idx + 1,
			prevOrder: item.sort_order,
		}))
		.filter((entry) => entry.nextOrder !== entry.prevOrder);

	if (updates.length === 0) return;

	const results = await Promise.all(
		updates.map((entry) =>
			supabase
				.from(tableName)
				.update({ sort_order: entry.nextOrder })
				.eq('id', entry.id),
		),
	);

	const firstError = results.find((res) => res.error)?.error;
	if (firstError) {
		throw firstError;
	}
}
