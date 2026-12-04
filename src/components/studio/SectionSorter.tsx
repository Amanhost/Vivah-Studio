import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SECTION_IDS, type SectionId } from '@/types/biodata';
import { useI18n } from '@/hooks/useI18n';
import { useBiodataStore } from '@/store/useBiodataStore';

function Row({ id }: { id: SectionId }) {
  const { t } = useI18n();
  const hidden = useBiodataStore((state) => state.hiddenSections.includes(id));
  const toggleSection = useBiodataStore((state) => state.toggleSection);
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex items-center gap-2 border border-[#e5e7eb] bg-white px-2 py-2"
    >
      <button type="button" className="cursor-grab px-2 text-[#6b7280]" aria-label={t('studio.sections')} {...attributes} {...listeners}>
        ::
      </button>
      <span className="flex-1 text-sm">{t(`section.${id}`)}</span>
      <label className="flex items-center gap-1 text-xs text-[#6b7280]">
        <input type="checkbox" checked={!hidden} onChange={(event) => toggleSection(id, !event.target.checked)} />
        {t('simple.include')}
      </label>
    </li>
  );
}

export function SectionSorter() {
  const order = useBiodataStore((state) => state.sectionOrder);
  const setSectionOrder = useBiodataStore((state) => state.setSectionOrder);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const list = order.length ? order : [...SECTION_IDS];

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = list.indexOf(active.id as SectionId);
    const newIndex = list.indexOf(over.id as SectionId);
    if (oldIndex < 0 || newIndex < 0) return;
    setSectionOrder(arrayMove(list, oldIndex, newIndex));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={list} strategy={verticalListSortingStrategy}>
        <ul className="space-y-2">
          {list.map((id) => (
            <Row key={id} id={id} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
