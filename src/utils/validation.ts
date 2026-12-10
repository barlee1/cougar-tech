// E2: block save unless name/device/problem present and at least one valid contact method.
import { WorkOrderInput } from '@/models/types';

export type FormErrors = Partial<Record<keyof WorkOrderInput | 'contact', string>>;

export function validateWorkOrder(input: WorkOrderInput): FormErrors {
  const e: FormErrors = {};
  if (!input.customerName.trim()) e.customerName = 'Customer name is required';
  if (!input.deviceMake.trim()) e.deviceMake = 'Device make is required';
  if (!input.deviceModel.trim()) e.deviceModel = 'Device model is required';
  if (!input.problem.trim()) e.problem = 'Problem description is required';

  const phone = input.phone.trim();
  const email = input.email.trim();
  if (!phone && !email) {
    e.contact = 'Enter a phone number or an email (at least one)';
  }
  if (phone && phone.replace(/\D/g, '').length < 10) {
    e.phone = 'Phone needs at least 10 digits';
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    e.email = 'Email looks invalid (needs @ and .)';
  }
  return e;
}

export const EMPTY_INPUT: WorkOrderInput = {
  customerName: '',
  phone: '',
  email: '',
  deviceMake: '',
  deviceModel: '',
  problem: '',
  warranty: 'unknown',
};
