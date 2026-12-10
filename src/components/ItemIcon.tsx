import { useMemo } from 'react';
import { getEquipmentIconUrl } from '../engine/equipmentTextures.ts';
import { getItemInfo } from '../shared/types.ts';

interface ItemIconProps {
  itemId: number;
  sizeClass?: string;
}

export function ItemIcon({ itemId, sizeClass = 'h-6 w-6' }: ItemIconProps) {
  const info = getItemInfo(itemId);
  const src = useMemo(() => (itemId ? getEquipmentIconUrl(itemId) : ''), [itemId]);

  if (!info || !src) return null;

  return (
    <img
      src={src}
      alt={info.name}
      draggable={false}
      style={{ imageRendering: 'pixelated' }}
      className={`${sizeClass} select-none object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]`}
    />
  );
}
