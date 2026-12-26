import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGripVertical } from "@fortawesome/free-solid-svg-icons";

import { endDrag, startDrag } from "../../features/sessions/dragDrop";
import "./DragHandle.css";

// Drags the closest `[data-drag-preview]` element onto the calendar
export default function DragHandle({ type, id, onDropped }) {
  const handleDragStart = (e) => {
    const preview = e.currentTarget.closest("[data-drag-preview]");
    if (preview) e.dataTransfer.setDragImage(preview, 16, 16);
    startDrag(e, { type, id });
  };

  const handleDragEnd = (e) => {
    endDrag();
    if (e.dataTransfer.dropEffect !== "none") onDropped();
  };

  return (
    <span
      className="drag-handle"
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      title="Drag onto the calendar"
      aria-hidden="true"
    >
      <FontAwesomeIcon icon={faGripVertical} />
    </span>
  );
}
