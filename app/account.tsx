import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { signOutUser } from '../src/lib/auth';
import { decodeTokenPayload } from '../src/lib/jwt';

export default function AccountScreen() {
  const { user, status } = useAuth();
  const [expiresInMin, setExpiresInMin] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!user) {
      setExpiresInMin(null);
      return;
    }

    user
      .getIdToken()
      .then((token) => {
        if (cancelled) return;
        const payload = decodeTokenPayload(token);
        const mins = Math.round((payload.exp * 1000 - Date.now()) / 60000);
        setExpiresInMin(mins);
      })
      .catch(() => {
        if (!cancelled) setExpiresInMin(null);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (status === 'loading') {
    return (
      <ScrollView
        contentContainerStyle={styles.container}
        contentInsetAdjustmentBehavior="automatic"
      >
        <Text style={styles.statusText}>Checking sign-in</Text>
      </ScrollView>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={styles.emailText}>Signed in as {user.email}</Text>
      {expiresInMin !== null ? (
        <Text style={styles.tokenText}>
          Token expires in {expiresInMin} min
        </Text>
      ) : null}

      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={() => signOutUser()}
      >
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
  },
  statusText: {
    fontSize: 16,
    color: '#555',
  },
  emailText: {
    fontSize: 16,
    fontWeight: '600',
  },
  tokenText: {
    fontSize: 15,
    color: '#444',
  },
  button: {
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#d32f2f',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});