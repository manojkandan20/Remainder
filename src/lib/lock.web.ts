// Browsers have no phone lock to ask for, so the web preview cannot be locked.
export const canLock = async () => false;
export const unlock = async (_message: string) => true;
export const shield = async (_on: boolean) => {};
