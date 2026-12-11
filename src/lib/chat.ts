import {
  limitToLast,
  onValue,
  orderByChild,
  push,
  query,
  ref,
  serverTimestamp,
} from 'firebase/database';
import { auth, db } from './firebase';

export const DEVICE_ID =
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export type ChatMessage = {
  id: string;
  uid: string;
  author: string;
  text: string;
  sentAt: number;
  deviceId: string;
};

export function sendMessage(eventId: number, text: string) {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Sign in to chat');
  }
  return push(ref(db, `chats/${eventId}`), {
    uid: user.uid,
    author: user.email.split('@')[0],
    text,
    sentAt: serverTimestamp(),
    deviceId: DEVICE_ID,
  });
}

export function subscribeToChat(
  eventId: number,
  onMessages: (messages: ChatMessage[]) => void,
  onError?: (error: Error) => void
) {
  const q = query(
    ref(db, `chats/${eventId}`),
    orderByChild('sentAt'),
    limitToLast(50)
  );

  return onValue(
    q,
    (snapshot) => {
      const list: ChatMessage[] = [];
      snapshot.forEach((child) => {
        const val = child.val();
        if (!val) return;
        list.push({
          id: child.key ?? '',
          uid: typeof val.uid === 'string' ? val.uid : '',
          author: String(val.author ?? ''),
          text: String(val.text ?? ''),
          sentAt: typeof val.sentAt === 'number' ? val.sentAt : 0,
          deviceId: String(val.deviceId ?? ''),
        });
      });
      onMessages(list);
    },
    (error) => {
      onError?.(error);
    }
  );
}