import { randomUUID } from 'node:crypto';
import type { Clock, IdGenerator } from '../domain/services';

export const uuidGenerator: IdGenerator = { next: () => randomUUID() };
export const systemClock: Clock = { now: () => new Date() };
