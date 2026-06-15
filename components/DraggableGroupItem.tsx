import { Menu, MoreHorizontal } from 'lucide-react';
import { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';

interface DraggableGroupItemProps {
  group: { id: string; name: string; hasMenu: boolean };
  index: number;
  isFirst: boolean;
  onMove: (fromIndex: number, toIndex: number) => void;
}

const ItemType = 'GROUP_ITEM';

export function DraggableGroupItem({ group, index, isFirst, onMove }: DraggableGroupItemProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: ItemType,
    item: { index },
    canDrag: !isFirst,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: ItemType,
    canDrop: (item: { index: number }) => {
      // 不允许拖放到第一位（置顶位置）
      if (isFirst && item.index !== 0) {
        return false;
      }
      return true;
    },
    hover: (item: { index: number }) => {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      // 如果拖放到自己，不做任何事
      if (dragIndex === hoverIndex) {
        return;
      }

      // 不允许拖到第一位
      if (hoverIndex === 0 && dragIndex !== 0) {
        return;
      }

      onMove(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
    collect: (monitor) => ({
      isOver: monitor.isOver() && monitor.canDrop(),
    }),
  });

  // 组合drag和drop
  if (!isFirst) {
    drag(drop(ref));
  } else {
    drop(ref);
  }

  return (
    <div
      ref={ref}
      className={`bg-gray-100 rounded-lg px-4 flex items-center justify-between group transition-all ${
        isFirst ? 'opacity-50 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
      } ${isDragging ? 'opacity-30' : ''} ${isOver && !isFirst ? 'ring-2 ring-blue-500 bg-blue-50' : ''}`}
      style={{ height: '30px' }}
    >
      <div className="flex items-center gap-3">
        <Menu className={`w-5 h-5 text-gray-400 ${isFirst ? '' : 'cursor-grab'}`} />
        <span className="text-gray-900" style={{ fontSize: '13px' }}>{group.name}</span>
      </div>
      {group.hasMenu && !isFirst && (
        <button className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal className="w-5 h-5 text-gray-400 hover:text-gray-600" />
        </button>
      )}
    </div>
  );
}
