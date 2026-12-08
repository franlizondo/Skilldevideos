import React from 'react';
import {SP} from './kit';
import * as A from './scenes1';
import * as B from './scenes2';
import * as C from './scenes3';
export const SC: Record<string, React.FC<SP>> = {
  '01': A.S01, '02': A.S02, '03': A.S03, '04': A.S04, '05': A.S05, '06': A.S06, '07': A.S07, '40': A.S40,
  '10': A.S10, '11': A.S11, '12': A.S12, '13': A.S13, '14': A.S14, '15': A.S15, '16': A.S16, '17': A.S17, '18': A.S18,
  '19': B.S19, '20': B.S20, '21': B.S21, '22': B.S22, '23': B.S23, '24': B.S24, '25': B.S25, '26': B.S26, '27': B.S27, '28': B.S28,
  '29': C.S29, '30': C.S30, '31': C.S31, '32': C.S32, '33': C.S33, '34': C.S34, '35': C.S35, '36': C.S36, '37': C.S37, '38': C.S38, '39': C.S39,
};
