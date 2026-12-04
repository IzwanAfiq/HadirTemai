export function parseStaffWorkbook(data: Buffer | ArrayBuffer): Promise<{ id: string; name: string; category: string; last4: string }[]>;
