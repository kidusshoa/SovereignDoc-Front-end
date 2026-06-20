'use client';

import { useState, useEffect, useCallback } from 'react';
import type { HealthRecord, AccessGrant } from '@/types';

interface Web5State {
  web5: any | null;
  did: string | null;
  isLoading: boolean;
  error: string | null;
}

const PROTOCOL_URI = 'https://sovereigndoc.io/protocol/medical-records';

const PROTOCOL_DEFINITION = {
  protocol: PROTOCOL_URI,
  published: true,
  types: {
    healthRecord: {
      schema: 'https://sovereigndoc.io/schemas/healthRecord',
      dataFormats: ['application/json'],
    },
    accessGrant: {
      schema: 'https://sovereigndoc.io/schemas/accessGrant',
      dataFormats: ['application/json'],
    },
  },
  structure: {
    healthRecord: {
      $actions: [
        { who: 'author', can: ['read', 'write'] },
        { who: 'recipient', can: ['read'] },
      ],
    },
    accessGrant: {
      $actions: [
        { who: 'author', can: ['read', 'write'] },
        { who: 'anyone', can: ['write'] },
      ],
    },
  },
};

export function useWeb5() {
  const [state, setState] = useState<Web5State>({
    web5: null,
    did: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const { Web5 } = await import('@web5/api');
        const { web5, did } = await Web5.connect({
          didCreateOptions: { dhtOptions: { publishKey: true } },
          sync: '5s',
        });

        await web5.dwn.protocols.configure({ message: { definition: PROTOCOL_DEFINITION } });

        if (mounted) setState({ web5, did, isLoading: false, error: null });
      } catch (err: any) {
        if (mounted)
          setState({ web5: null, did: null, isLoading: false, error: err.message });
      }
    }
    init();
    return () => { mounted = false; };
  }, []);

  const writeHealthRecord = useCallback(
    async (record: Omit<HealthRecord, 'recordId'>) => {
      if (!state.web5) throw new Error('Web5 not initialized');
      const { record: created } = await state.web5.dwn.records.create({
        data: record,
        message: {
          protocol: PROTOCOL_URI,
          protocolPath: 'healthRecord',
          schema: 'https://sovereigndoc.io/schemas/healthRecord',
          dataFormat: 'application/json',
        },
      });
      await created.send(state.did!);
      return created.id as string;
    },
    [state.web5, state.did]
  );

  const readHealthRecords = useCallback(async (): Promise<HealthRecord[]> => {
    if (!state.web5) throw new Error('Web5 not initialized');
    const { records } = await state.web5.dwn.records.query({
      message: {
        filter: {
          protocol: PROTOCOL_URI,
          protocolPath: 'healthRecord',
        },
      },
    });
    return Promise.all(records.map((r: any) => r.data.json()));
  }, [state.web5]);

  const grantAccess = useCallback(
    async (grant: Omit<AccessGrant, 'grantId'>) => {
      if (!state.web5) throw new Error('Web5 not initialized');
      const { record } = await state.web5.dwn.records.create({
        data: grant,
        message: {
          protocol: PROTOCOL_URI,
          protocolPath: 'accessGrant',
          schema: 'https://sovereigndoc.io/schemas/accessGrant',
          dataFormat: 'application/json',
          recipient: grant.clinicDid,
        },
      });
      await record.send(grant.clinicDid);
      return record.id as string;
    },
    [state.web5]
  );

  return {
    ...state,
    writeHealthRecord,
    readHealthRecords,
    grantAccess,
  };
}
