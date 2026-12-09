import React from 'react';
import {SP} from './kit';
import * as A from './scenesA';
import * as B from './scenesB';
export const SC: Record<string, React.FC<SP>> = {
  A1: A.A1, A2: A.A2, A3: A.A3, A4: A.A4, A5: A.A5, B1: A.B1, B2: A.B2, C1: A.C1, C2: A.C2, C3: A.C3, C4: A.C4, C5: A.C5,
  P1: B.P1, P2: B.P2, D1: B.D1, E1: B.E1, E2: B.E2, E3: B.E3, F1: B.F1, F2: B.F2, F3: B.F3, F4: B.F4, F5: B.F5,
  G1: B.G1, G2: B.G2, G3: B.G3, G4: B.G4, H1: B.H1,
};
