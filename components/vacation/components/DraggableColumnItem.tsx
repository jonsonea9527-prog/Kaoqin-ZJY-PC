import { useRef } from "react";
import { useDrag, useDrop } from "react-dnd";
import { GripVertical, X, Lock } from "lucide-react";

interface DraggableColumnItemProps {
  column: {
    key: string;
    label: string;
    visible: boolean;
    required?: boolean;
  };
  index: number;
  moveColumn: (dragIndex: number, hoverIndex: number) => void;
  onRemove: () => void;
}

const ItemType = "COLUMN";

export function DraggableColumnItem({
  column,
  index,
  moveColumn,
  onRemove,
}: DraggableColumnItemProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: ItemType,
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: ItemType,
    hover: (item: { index: number }) => {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      moveColumn(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  drag(drop(ref));

  return (
    <div
      ref={ref}
      className="flex items-center gap-3 rounded transition-all hover:bg-[#E7EAEF]"
      style={{ 
        height: '32px',
        padding: '0 12px',
        opacity: isDragging ? 0.5 : 1, 
        cursor: column.required ? 'not-allowed' : 'move'
      }}
    >
      {column.required ? (
        <Lock className="w-4 h-4" style={{ color: '#999999' }} />
      ) : (
        <GripVertical className="w-4 h-4" style={{ color: '#999999' }} />
      )}
      <span 
        className="flex-1" 
        style={{ 
          fontSize: '14px',
          lineHeight: '20px',
          color: '#333333'
        }}
      >
        {column.label}
      </span>
      {!column.required && (
        <button
          onClick={onRemove}
          className="hover:opacity-70 transition-opacity"
          style={{ 
            padding: '2px',
            lineHeight: 0
          }}
        >
          <X className="w-4 h-4" style={{ color: '#333333' }} />
        </button>
      )}
    </div>
  );
}