import { useState } from 'react';
import {
	GripVertical,
	Eye,
	EyeOff,
	Pencil,
	Trash2,
	ChevronLeft,
	ChevronRight,
	Loader2,
} from 'lucide-react';

const PAGE_SIZE = 10;

export function AdminSortableList({
	items = [],
	onReorder,
	renderRowContent,
	onToggleVisibility,
	onEdit,
	onDelete,
	labels,
	pageSize = PAGE_SIZE,
}) {
	const [page, setPage] = useState(0);
	const [draggedId, setDraggedId] = useState(null);
	const [dragOverId, setDragOverId] = useState(null);
	const [dragOverPage, setDragOverPage] = useState(null);
	const [reordering, setReordering] = useState(false);

	if (items.length === 0) {
		return (
			<div className='rounded-2xl border border-border bg-surface p-8 text-center text-sm text-text-muted'>
				{labels.noItems}
			</div>
		);
	}

	const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
	const currentPage = Math.min(page, totalPages - 1);
	const startIdx = currentPage * pageSize;
	const pageItems = items.slice(startIdx, startIdx + pageSize);

	const moveItemToIndex = async (sourceId, targetIndex, targetPage = null) => {
		const fromIndex = items.findIndex((item) => item.id === sourceId);
		if (fromIndex === -1) return;

		const next = [...items];
		const [moved] = next.splice(fromIndex, 1);
		const clampedTarget = Math.max(0, Math.min(targetIndex, next.length));
		next.splice(clampedTarget, 0, moved);

		if (targetPage !== null) {
			setPage(targetPage);
		}

		setReordering(true);
		try {
			await onReorder(next);
		} finally {
			setReordering(false);
		}
	};

	const handleDropOnRow = async (e, targetId) => {
		e.preventDefault();
		const sourceId = draggedId || e.dataTransfer.getData('text/plain');
		setDraggedId(null);
		setDragOverId(null);
		setDragOverPage(null);

		if (!sourceId || sourceId === targetId) return;
		const toIndex = items.findIndex((item) => item.id === targetId);
		if (toIndex === -1) return;
		await moveItemToIndex(sourceId, toIndex);
	};

	const handleDropOnPage = async (e, targetPage) => {
		e.preventDefault();
		const sourceId = draggedId || e.dataTransfer.getData('text/plain');
		setDraggedId(null);
		setDragOverId(null);
		setDragOverPage(null);

		if (!sourceId) return;
		const targetIndex = targetPage * pageSize;
		await moveItemToIndex(sourceId, targetIndex, targetPage);
	};

	return (
		<div className='flex flex-col gap-3'>
			<div className='flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted'>
				<span>{labels.dragHint}</span>
				{reordering && (
					<span className='inline-flex items-center gap-1.5 font-semibold text-accent'>
						<Loader2 size={13} className='animate-spin' />
						{labels.savingOrder}
					</span>
				)}
			</div>

			<div className='flex flex-col gap-2.5'>
				{pageItems.map((item, localIdx) => {
					const globalIdx = startIdx + localIdx;
					const isDragged = draggedId === item.id;
					const isDragOver =
						dragOverId === item.id && draggedId !== item.id;
					const isHidden = item.is_visible === false;

					return (
						<div
							key={item.id}
							draggable={!reordering}
							onDragStart={(e) => {
								setDraggedId(item.id);
								e.dataTransfer.effectAllowed = 'move';
								e.dataTransfer.setData('text/plain', item.id);
							}}
							onDragOver={(e) => {
								e.preventDefault();
								e.dataTransfer.dropEffect = 'move';
								if (dragOverId !== item.id) {
									setDragOverId(item.id);
								}
							}}
							onDragLeave={() => {
								if (dragOverId === item.id) {
									setDragOverId(null);
								}
							}}
							onDrop={(e) => handleDropOnRow(e, item.id)}
							onDragEnd={() => {
								setDraggedId(null);
								setDragOverId(null);
								setDragOverPage(null);
							}}
							className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-surface px-4 py-3 transition sm:flex-nowrap ${
								isDragOver
									? 'border-accent ring-2 ring-accent/40'
									: 'border-border'
							} ${isDragged ? 'opacity-45' : ''} ${
								isHidden ? 'opacity-65' : ''
							}`}
						>
							<div className='flex min-w-0 flex-1 items-center gap-3'>
								<span
									title={labels.dragHint}
									className='cursor-grab text-text-muted active:cursor-grabbing'
								>
									<GripVertical size={17} />
								</span>
								<span className='inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded-full bg-bg px-2 text-xs font-semibold text-text-muted'>
									#{globalIdx + 1}
								</span>
								<div className='min-w-0 flex-1'>
									{renderRowContent(item, globalIdx)}
								</div>
							</div>

							<div className='ml-auto flex shrink-0 items-center gap-1'>
								{onToggleVisibility && (
									<button
										type='button'
										onClick={() => onToggleVisibility(item)}
										title={
											item.is_visible !== false
												? labels.visible
												: labels.hidden
										}
										className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
									>
										{item.is_visible !== false ? (
											<Eye size={16} />
										) : (
											<EyeOff size={16} />
										)}
									</button>
								)}
								<button
									type='button'
									onClick={() => onEdit(item)}
									title={labels.edit}
									className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
								>
									<Pencil size={16} />
								</button>
								<button
									type='button'
									onClick={() => onDelete(item.id)}
									title={labels.delete}
									className='rounded-full p-2 text-text-muted transition hover:bg-bg hover:text-text'
								>
									<Trash2 size={16} />
								</button>
							</div>
						</div>
					);
				})}
			</div>

			{totalPages > 1 && (
				<div className='flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-text-muted'>
					<span>
						{startIdx + 1}–{Math.min(startIdx + pageSize, items.length)}{' '}
						/ {items.length}
					</span>

					<div className='flex flex-wrap items-center gap-1.5'>
						<button
							type='button'
							onClick={() =>
								setPage((p) =>
									Math.max(0, Math.min(p, totalPages - 1) - 1),
								)
							}
							disabled={currentPage === 0}
							aria-label={labels.previous}
							className='inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1.5 font-semibold text-text transition hover:bg-accent hover:text-bg disabled:pointer-events-none disabled:opacity-40'
						>
							<ChevronLeft size={14} />
							<span>{labels.previous}</span>
						</button>

						{Array.from({ length: totalPages }).map((_, idx) => (
							<button
								key={idx}
								type='button'
								onClick={() => setPage(idx)}
								onDragOver={(e) => {
									e.preventDefault();
									if (dragOverPage !== idx) {
										setDragOverPage(idx);
									}
								}}
								onDragLeave={() => {
									if (dragOverPage === idx) {
										setDragOverPage(null);
									}
								}}
								onDrop={(e) => handleDropOnPage(e, idx)}
								className={`h-8 min-w-8 rounded-full border px-2.5 font-semibold transition ${
									dragOverPage === idx
										? 'border-accent bg-accent text-bg ring-2 ring-accent/50'
										: idx === currentPage
											? 'border-accent bg-accent text-bg'
											: 'border-border bg-surface text-text hover:opacity-80'
								}`}
							>
								{idx + 1}
							</button>
						))}

						<button
							type='button'
							onClick={() =>
								setPage((p) =>
									Math.min(
										totalPages - 1,
										Math.min(p, totalPages - 1) + 1,
									),
								)
							}
							disabled={currentPage >= totalPages - 1}
							aria-label={labels.next}
							className='inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1.5 font-semibold text-text transition hover:bg-accent hover:text-bg disabled:pointer-events-none disabled:opacity-40'
						>
							<span>{labels.next}</span>
							<ChevronRight size={14} />
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
