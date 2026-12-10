// VIEWMODEL for Work Order Detail: edit & move (R3), delete (R4), log (R5), follow-up (R6).
import { useCallback, useEffect, useState } from 'react';

import { useActingTech } from '@/context/ActingTechContext';
import {
  addNote,
  archiveWorkOrder,
  assignTech,
  getLogEntries,
  getWorkOrder,
  moveWorkOrder,
  recordContact,
  updateWorkOrderFields,
} from '@/db/database';
import { Lane, LogEntry, WorkOrder, WorkOrderInput } from '@/models/types';
import { followUpStatus, formatAgo } from '@/utils/followUp';
import { FormErrors, validateWorkOrder } from '@/utils/validation';

const toInput = (o: WorkOrder): WorkOrderInput => ({
  customerName: o.customerName,
  phone: o.phone ?? '',
  email: o.email ?? '',
  deviceMake: o.deviceMake,
  deviceModel: o.deviceModel,
  problem: o.problem,
  warranty: o.warranty,
});

export function useWorkOrderDetailViewModel(id: number) {
  const { techName } = useActingTech();
  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [now, setNow] = useState(Date.now());

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<WorkOrderInput | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  const [noteText, setNoteText] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setOrder(getWorkOrder(id));
    setLog(getLogEntries(id));
    setNow(Date.now());
  }, [id]);

  useEffect(reload, [reload]);

  // ----- Edit (R3) -----
  const startEdit = () => {
    if (!order) return;
    setDraft(toInput(order));
    setErrors({});
    setEditing(true);
  };
  const cancelEdit = () => {
    setEditing(false);
    setDraft(null);
    setErrors({});
  };
  const setDraftField = <K extends keyof WorkOrderInput>(key: K, v: WorkOrderInput[K]) =>
    setDraft((prev) => (prev ? { ...prev, [key]: v } : prev));
  const saveEdit = () => {
    if (!draft) return;
    const e = validateWorkOrder(draft);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    updateWorkOrderFields(id, draft, techName);
    cancelEdit();
    reload();
  };

  // ----- Move (R3) -----
  const moveTo = (lane: Lane) => {
    moveWorkOrder(id, lane, techName);
    reload();
  };

  // ----- Assigned tech (Bonus B2) -----
  const assignTo = (key: string) => {
    assignTech(id, key === 'none' ? null : key, techName);
    reload();
  };

  // ----- Log (R5, E7: no empty notes) -----
  const submitNote = () => {
    if (!noteText.trim()) {
      setNoteError('Note cannot be empty');
      return;
    }
    addNote(id, techName, noteText);
    setNoteText('');
    setNoteError(null);
    reload();
  };

  // ----- Follow-up (R6) -----
  const contactCustomer = () => {
    recordContact(id, techName);
    reload();
  };

  // ----- Delete / pickup (R4, E3, E5, E8) -----
  const deleteOrder = () => archiveWorkOrder(id, 'deleted', techName);
  const markPickedUp = () => archiveWorkOrder(id, 'picked_up', techName);

  // ----- Shift handoff (Bonus B1): latest human-written note = where the last tech left off -----
  const lastNote = log.find((e) => e.kind === 'note') ?? null;

  const status = order ?followUpStatus(order.lastContactedAt, now) : 'green';
  const lastContactLabel = order ? formatAgo(order.lastContactedAt, now) : '';

  return {
    techName,
    order,
    log,
    lastNote,
    now,
    status,
    lastContactLabel,
    editing,
    draft,
    errors,
    startEdit,
    cancelEdit,
    setDraftField,
    saveEdit,
    moveTo,
    assignTo,
    noteText,
    setNoteText,
    noteError,
    submitNote,
    contactCustomer,
    deleteOrder,
    markPickedUp,
  };
}
