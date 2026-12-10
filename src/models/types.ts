// MODEL layer: plain types + constants shared by the whole app.

export type Lane = 'ready' | 'in_progress' | 'contact_owner' | 'complete';
export type Warranty = 'yes' | 'no' | 'unknown';
export type ArchiveReason = 'deleted' | 'picked_up';
export type LogKind = 'note' | 'move' | 'edit' | 'contact' | 'archive';

export const LANES: { key: Lane; label: string; short: string }[] = [
  { key: 'ready', label: 'Ready', short: 'Ready' },
  { key: 'in_progress', label: 'In Progress', short: 'In Prog' },
  { key: 'contact_owner', label: 'Contact Owner', short: 'Contact' },
  { key: 'complete', label: 'Complete', short: 'Done' },
];

export const laneLabel = (lane: Lane) => LANES.find((l) => l.key === lane)?.label ?? lane;

export const WARRANTY_OPTIONS: { key: Warranty; label: string }[] = [
  { key: 'yes', label: 'Under warranty' },
  { key: 'no', label: 'No warranty' },
  { key: 'unknown', label: 'Unknown' },
];

export const warrantyLabel = (w: Warranty) =>
  WARRANTY_OPTIONS.find((o) => o.key === w)?.label ?? w;

export interface Tech {
  name: string;
  isAppleCertified: boolean;
}

// Hard-coded technicians (decision E12)
export const TECHS: Tech[] = [
  { name: 'Alex', isAppleCertified: false },
  { name: 'Sam', isAppleCertified: false },
  { name: 'Morgan', isAppleCertified: true },
];

export interface WorkOrder {
  id: number;
  customerName: string;
  phone: string | null;
  email: string | null;
  deviceMake: string;
  deviceModel: string;
  problem: string;
  warranty: Warranty;
  lane: Lane;
  createdAt: number;
  updatedAt: number;
  lastContactedAt: number;
  archived: number; // 0 / 1
  archiveReason: ArchiveReason | null;
  assignedTech: string | null; // bonus
  appleEscalated: number; // bonus, 0 / 1
}

export interface LogEntry {
  id: number;
  workOrderId: number;
  techName: string;
  createdAt: number;
  note: string;
  kind: LogKind;
}

// Fields a tech fills in at intake / can edit later
export interface WorkOrderInput {
  customerName: string;
  phone: string;
  email: string;
  deviceMake: string;
  deviceModel: string;
  problem: string;
  warranty: Warranty;
}

export const EDITABLE_FIELD_LABELS: Record<keyof WorkOrderInput, string> = {
  customerName: 'customer name',
  phone: 'phone',
  email: 'email',
  deviceMake: 'device make',
  deviceModel: 'device model',
  problem: 'problem',
  warranty: 'warranty',
};
