// VIEWMODEL for New Work Order (R1).
import { useState } from 'react';

import { useActingTech } from '@/context/ActingTechContext';
import { createWorkOrder } from '@/db/database';
import { WorkOrderInput } from '@/models/types';
import { EMPTY_INPUT, FormErrors, validateWorkOrder } from '@/utils/validation';

export function useNewOrderViewModel() {
  const { techName } = useActingTech();
  const [input, setInput] = useState<WorkOrderInput>(EMPTY_INPUT);
  const [errors, setErrors] = useState<FormErrors>({});

  const setField = <K extends keyof WorkOrderInput>(key: K, v: WorkOrderInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: v }));

  /** Returns the new id, or null if validation failed. */
  const save = (): number | null => {
    const e = validateWorkOrder(input);
    setErrors(e);
    if (Object.keys(e).length > 0) return null;
    return createWorkOrder(input, techName);
  };

  return { input, errors, setField, save };
}
