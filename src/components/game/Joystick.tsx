import React, { useEffect, useRef } from 'react';
import nipplejs from 'nipplejs';

interface JoystickProps {
  onMove: (data: { x: number; y: number; distance: number }) => void;
  onEnd: () => void;
}

export default function Joystick({ onMove, onEnd }: JoystickProps) {
  const zoneRef = useRef<HTMLDivElement>(null);
  const onMoveRef = useRef(onMove);
  const onEndRef = useRef(onEnd);

  // Keep refs in sync with latest props
  useEffect(() => {
    onMoveRef.current = onMove;
    onEndRef.current = onEnd;
  }, [onMove, onEnd]);

  useEffect(() => {
    if (!zoneRef.current) return;

    const manager = nipplejs.create({
      zone: zoneRef.current,
      mode: 'static',
      position: { left: '80px', bottom: '80px' },
      color: 'white',
      size: 100,
    });

    // @ts-ignore
    manager.on('move', (evt: any, data: any) => {
      // data.vector.x and data.vector.y are normalized (-1 to 1)
      if (data && data.vector) {
        onMoveRef.current({
          x: data.vector.x,
          y: data.vector.y,
          distance: data.distance
        });
      }
    });

    // @ts-ignore
    manager.on('end', () => {
      onEndRef.current();
    });

    return () => {
      manager.destroy();
    };
  }, []); // Run only once on mount

  return (
    <div 
      ref={zoneRef} 
      className="fixed bottom-0 left-0 w-1/2 h-1/2 z-50 pointer-events-auto"
      id="joystick-zone"
    />
  );
}
