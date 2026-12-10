// VIEWMODEL for the Board screen (R2): loads active orders, groups by lane.
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { getActiveWorkOrders, resetDemoData } from '@/db/database';
import { captionControl } from '@/components/CaptionBanner';
import { LANES, Lane, WorkOrder } from '@/models/types';

export function useBoardViewModel() {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [selectedLane, setSelectedLane] = useState<Lane>('ready');
  const [now, setNow] = useState(Date.now());

  const reload = useCallback(() => {
    setOrders(getActiveWorkOrders());
    setNow(Date.now());
  }, []);

  // Reload every time the board comes back into focus (after create/edit/delete).
  useFocusEffect(reload);

  // Keep "Xh ago" labels and colors fresh while the screen is open.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const counts = useMemo(() => {
    const c: Record<Lane, number> = { ready: 0, in_progress: 0, contact_owner: 0, complete: 0 };
    orders.forEach((o) => c[o.lane]++);
    return c;
  }, [orders]);

  const laneTabs = LANES.map((l) => ({ key: l.key, label: `${l.short} ${counts[l.key]}` }));
  const laneOrders = orders.filter((o) => o.lane === selectedLane);

  const resetDemo = () => {
    resetDemoData();
    setSelectedLane('ready');
    captionControl.reset();
    reload();
  };

  return { laneTabs, laneOrders, selectedLane, setSelectedLane, now, resetDemo };
}
