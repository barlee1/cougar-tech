// Global "Acting as" technician (decision E12). Every log entry uses this name.
import { createContext, ReactNode, useContext, useState } from 'react';

import { TECHS } from '@/models/types';

interface ActingTechValue {
  techName: string;
  setTechName: (name: string) => void;
}

const ActingTechContext = createContext<ActingTechValue>({
  techName: TECHS[0].name,
  setTechName: () => {},
});

export function ActingTechProvider({ children }: { children: ReactNode }) {
  const [techName, setTechName] = useState(TECHS[0].name);
  return (
    <ActingTechContext.Provider value={{ techName, setTechName }}>
      {children}
    </ActingTechContext.Provider>
  );
}

export const useActingTech = () => useContext(ActingTechContext);
