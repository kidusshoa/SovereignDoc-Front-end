export interface Institution {
  id: string;
  name: string;
  licenseId: string;
  adminEmail: string;
  did: string;
  isVerified: boolean;
  createdAt: string;
}

export interface HealthRecord {
  recordId: string;
  metadata: {
    issuedByDid: string;
    createdAt: string;
    type: string;
    institutionName?: string;
  };
  credentialPayload: {
    encryptedData: string;
  };
  vcJwt?: string;
}

export interface AccessGrant {
  grantId: string;
  patientDid: string;
  targetRecordId: string;
  ephemeralDecryptionKey: string;
  expiresAt: string;
  clinicDid: string;
}

export interface IssuedCredential {
  id: string;
  vcJwt: string;
  patientDid: string;
  issuerDid: string;
  credentialType: string;
  createdAt: string;
  revokedAt?: string;
}

export interface RegisterInstitutionDto {
  name: string;
  licenseId: string;
  adminEmail: string;
  password: string;
  institutionDid?: string;
}

export interface IssueCredentialDto {
  patientDid: string;
  diagnosis: string;
  medication: string;
  credentialType?: string;
}

export interface VerifyCredentialDto {
  vcJwt: string;
}
