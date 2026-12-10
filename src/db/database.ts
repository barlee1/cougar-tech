// MODEL layer: SQLite repository. All SQL lives here; ViewModels call these functions.
import * as SQLite from 'expo-sqlite';

import {
  ArchiveReason,
  EDITABLE_FIELD_LABELS,
  Lane,
  LogEntry,
  LogKind,
  WorkOrder,
  WorkOrderInput,
  laneLabel,
} from '@/models/types';
import { HOUR } from '@/utils/followUp';

const db = SQLite.openDatabaseSync('cougartech.db');

export function initDatabase() {
  db.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS work_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerName TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      deviceMake TEXT NOT NULL,
      deviceModel TEXT NOT NULL,
      problem TEXT NOT NULL,
      warranty TEXT NOT NULL DEFAULT 'unknown',
      lane TEXT NOT NULL DEFAULT 'ready',
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      lastContactedAt INTEGER NOT NULL,
      archived INTEGER NOT NULL DEFAULT 0,
      archiveReason TEXT,
      assignedTech TEXT,
      appleEscalated INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS log_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workOrderId INTEGER NOT NULL REFERENCES work_orders(id),
      techName TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      note TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'note'
    );
  `);
  const row = db.getFirstSync<{ c: number }>('SELECT COUNT(*) AS c FROM work_orders');
  if (!row || row.c === 0) seedDemoData();
}

// ---------- Queries ----------

export function getActiveWorkOrders(): WorkOrder[] {
  return db.getAllSync<WorkOrder>(
    'SELECT * FROM work_orders WHERE archived = 0 ORDER BY lastContactedAt ASC'
  );
}

export function getWorkOrder(id: number): WorkOrder | null {
  return db.getFirstSync<WorkOrder>('SELECT * FROM work_orders WHERE id = ?', id);
}

export function getLogEntries(workOrderId: number): LogEntry[] {
  return db.getAllSync<LogEntry>(
    'SELECT * FROM log_entries WHERE workOrderId = ? ORDER BY createdAt DESC, id DESC',
    workOrderId
  );
}

// ---------- Commands ----------

function addLog(workOrderId: number, techName: string, note: string, kind: LogKind, at = Date.now()) {
  db.runSync(
    'INSERT INTO log_entries (workOrderId, techName, createdAt, note, kind) VALUES (?, ?, ?, ?, ?)',
    workOrderId,
    techName,
    at,
    note,
    kind
  );
}

const blankToNull = (s: string) => (s.trim() === '' ? null : s.trim());

export function createWorkOrder(input: WorkOrderInput, techName: string, now = Date.now()): number {
  const res = db.runSync(
    `INSERT INTO work_orders
      (customerName, phone, email, deviceMake, deviceModel, problem, warranty, lane,
       createdAt, updatedAt, lastContactedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'ready', ?, ?, ?)`,
    input.customerName.trim(),
    blankToNull(input.phone),
    blankToNull(input.email),
    input.deviceMake.trim(),
    input.deviceModel.trim(),
    input.problem.trim(),
    input.warranty,
    now,
    now,
    now // E10: timer starts at intake
  );
  const id = Number(res.lastInsertRowId);
  addLog(id, techName, 'Created work order at intake', 'edit', now);
  return id;
}

export function addNote(workOrderId: number, techName: string, note: string) {
  addLog(workOrderId, techName, note.trim(), 'note');
}

/** E6: auto-log edits, listing which fields changed. */
export function updateWorkOrderFields(id: number, input: WorkOrderInput, techName: string) {
  const current = getWorkOrder(id);
  if (!current) return;
  const changed = (Object.keys(input) as (keyof WorkOrderInput)[]).filter((k) => {
    const before = (current[k] ?? '') as string;
    const after = k === 'warranty' ? input[k] : input[k].trim();
    return before !== after;
  });
  if (changed.length === 0) return;
  db.runSync(
    `UPDATE work_orders SET customerName = ?, phone = ?, email = ?, deviceMake = ?,
       deviceModel = ?, problem = ?, warranty = ?, updatedAt = ? WHERE id = ?`,
    input.customerName.trim(),
    blankToNull(input.phone),
    blankToNull(input.email),
    input.deviceMake.trim(),
    input.deviceModel.trim(),
    input.problem.trim(),
    input.warranty,
    Date.now(),
    id
  );
  addLog(id, techName, `Edited ${changed.map((k) => EDITABLE_FIELD_LABELS[k]).join(', ')}`, 'edit');
}

/** E4 + E6: lane moves auto-log; moving INTO Contact Owner resets the timer. */
export function moveWorkOrder(id: number, lane: Lane, techName: string) {
  const current = getWorkOrder(id);
  if (!current || current.lane === lane) return;
  const now = Date.now();
  if (lane === 'contact_owner') {
    db.runSync(
      'UPDATE work_orders SET lane = ?, updatedAt = ?, lastContactedAt = ? WHERE id = ?',
      lane, now, now, id
    );
    addLog(id, techName, `Moved to ${laneLabel(lane)} and contacted customer (timer reset)`, 'move', now);
  } else {
    db.runSync('UPDATE work_orders SET lane = ?, updatedAt = ? WHERE id = ?', lane, now, id);
    addLog(id, techName, `Moved to ${laneLabel(lane)}`, 'move', now);
  }
}

/** Bonus B2: who currently owns the job (matches the label on the computer). Auto-logs. */
export function assignTech(id: number, assignee: string | null, techName: string) {
  const current = getWorkOrder(id);
  if (!current || current.assignedTech === assignee) return;
  const now = Date.now();
  db.runSync('UPDATE work_orders SET assignedTech = ?, updatedAt = ? WHERE id = ?', assignee, now, id);
  addLog(id, techName, assignee ? `Assigned to ${assignee}` : 'Unassigned', 'edit', now);
}

/** R6: record a customer contact. */
export function recordContact(id: number, techName: string) {
  const now = Date.now();
  db.runSync('UPDATE work_orders SET lastContactedAt = ?, updatedAt = ? WHERE id = ?', now, now, id);
  addLog(id, techName, 'Contacted customer (timer reset)', 'contact', now);
}

/** R4 + E3/E5/E8: soft delete or picked-up archive, logs kept. */
export function archiveWorkOrder(id: number, reason: ArchiveReason, techName: string) {
  const now = Date.now();
  db.runSync(
    'UPDATE work_orders SET archived = 1, archiveReason = ?, updatedAt = ? WHERE id = ?',
    reason, now, id
  );
  addLog(
    id,
    techName,
    reason === 'deleted' ? 'Deleted work order (archived)' : 'Customer picked up device (archived)',
    'archive',
    now
  );
}

// ---------- Seed / reset (E13) ----------

function seedDemoData() {
  const now = Date.now();

  const priya = createWorkOrder(
    {
      customerName: 'Priya Shah',
      phone: '(801) 555-0177',
      email: 'priya.shah@example.com',
      deviceMake: 'HP',
      deviceModel: 'Pavilion 15',
      problem: 'RAM upgrade to 16 GB',
      warranty: 'no',
    },
    'Alex',
    now - 32 * HOUR
  );
  db.runSync(
    "UPDATE work_orders SET lane = 'in_progress', lastContactedAt = ?, assignedTech = 'Alex' WHERE id = ?",
    now - 30 * HOUR,
    priya
  );
  addLog(priya, 'Alex', 'Moved to In Progress', 'move', now - 31 * HOUR);
  addLog(priya, 'Alex', 'Ordered 2x8GB DDR4 SODIMM, waiting on parts.', 'note', now - 30 * HOUR);

  const tom = createWorkOrder(
    {
      customerName: 'Tom Nguyen',
      phone: '(801) 555-0199',
      email: '',
      deviceMake: 'Dell',
      deviceModel: 'XPS 13',
      problem: "Windows won't boot",
      warranty: 'yes',
    },
    'Sam',
    now - 80 * HOUR
  );
  db.runSync(
    "UPDATE work_orders SET lane = 'contact_owner', lastContactedAt = ?, assignedTech = 'Sam' WHERE id = ?",
    now - 72 * HOUR,
    tom
  );
  addLog(tom, 'Sam', 'Boot loop. Ran startup repair, no luck. Drive SMART check passed.', 'note', now - 76 * HOUR);
  addLog(tom, 'Sam', 'Moved to Contact Owner and contacted customer (timer reset)', 'move', now - 72 * HOUR);
  addLog(tom, 'Alex', 'Need customer OK to reinstall Windows (data loss risk). Still waiting to reach him.', 'note', now - 70 * HOUR);
}

export function resetDemoData() {
  db.execSync('DELETE FROM log_entries; DELETE FROM work_orders;');
  seedDemoData();
}
