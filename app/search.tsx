import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { tokens } from '@/constants/tokens';
import { supabase, hasSupabaseConfig } from '@/src/supabaseClient';
import { toTitleCase } from '@/utils/text';

type DishResult = {
  id: number;
  name: string;
  hallName: string | null;
};

type UserResult = {
  userId: string;
  handle: string;
  fullName: string | null;
  school: string | null;
};

export default function SearchScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [dishes, setDishes] = useState<DishResult[]>([]);
  const [users, setUsers] = useState<UserResult[]>([]);
  const [loading, setLoading] = useState(false);

  const runSearch = useCallback(async (q: string) => {
    if (!q.trim() || !supabase || !hasSupabaseConfig) {
      setDishes([]);
      setUsers([]);
      return;
    }
    setLoading(true);
    try {
      const [dishRes, userRes] = await Promise.all([
        supabase
          .from('dishes')
          .select('id, name, halls(name)')
          .ilike('name', `%${q}%`)
          .order('name', { ascending: true })
          .limit(25),
        supabase
          .from('user_profiles')
          .select('user_id, handle, full_name, school')
          .or(`handle.ilike.%${q}%,full_name.ilike.%${q}%`)
          .limit(10),
      ]);

      setDishes(
        (dishRes.data || []).map((d: any) => ({
          id: d.id,
          name: d.name,
          hallName: (d.halls as any)?.name || null,
        }))
      );
      setUsers(
        (userRes.data || []).map((u: any) => ({
          userId: u.user_id,
          handle: u.handle,
          fullName: u.full_name,
          school: u.school,
        }))
      );
    } catch (e) {
      console.error('Search error', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => runSearch(query), 300);
    return () => clearTimeout(t);
  }, [query, runSearch]);

  const hasResults = dishes.length > 0 || users.length > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search bar */}
      <View style={[styles.searchBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
            ← Back
          </Text>
        </TouchableOpacity>
        <TextInput
          style={[styles.input, { color: colors.ink, backgroundColor: colors.surfaceAlt, borderColor: colors.border, fontFamily: tokens.font.body }]}
          value={query}
          onChangeText={setQuery}
          placeholder="Search dishes or users..."
          placeholderTextColor={colors.inkMuted}
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>

      {/* Body */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="small" color={colors.accent} />
        </View>
      ) : !query.trim() ? (
        <View style={styles.centered}>
          <Text style={[styles.hint, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
            TYPE TO SEARCH
          </Text>
        </View>
      ) : !hasResults ? (
        <View style={styles.centered}>
          <Text style={[styles.hint, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
            NO RESULTS
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.results}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        >
          {dishes.length > 0 && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                DISHES
              </Text>
              {dishes.map((d) => (
                <TouchableOpacity
                  key={d.id}
                  onPress={() => router.push(`/dish/${d.id}`)}
                  style={[styles.result, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.resultTitle, { color: colors.ink, fontFamily: tokens.font.bodySemibold }]}>
                    {toTitleCase(d.name)}
                  </Text>
                  {d.hallName ? (
                    <Text style={[styles.resultSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                      {d.hallName}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              ))}
            </>
          )}

          {users.length > 0 && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                USERS
              </Text>
              {users.map((u) => (
                <View
                  key={u.userId}
                  style={[styles.result, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <Text style={[styles.resultTitle, { color: colors.ink, fontFamily: tokens.font.bodySemibold }]}>
                    {u.handle}
                  </Text>
                  {(u.fullName || u.school) ? (
                    <Text style={[styles.resultSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                      {[u.fullName, u.school].filter(Boolean).join(' · ')}
                    </Text>
                  ) : null}
                </View>
              ))}
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: tokens.space.md,
    paddingTop: Platform.OS === 'ios' ? 56 : tokens.space.md,
    paddingBottom: tokens.space.sm,
    gap: tokens.space.sm,
    borderBottomWidth: 1,
  },
  backBtn: { paddingVertical: 4 },
  backText: {
    fontSize: tokens.fontSize.caption,
    letterSpacing: tokens.letterSpacing.wide,
  },
  input: {
    flex: 1,
    height: 40,
    borderRadius: tokens.radius.lg,
    borderWidth: 1,
    paddingHorizontal: tokens.space.md,
    fontSize: tokens.fontSize.body,
  },

  hint: {
    fontSize: tokens.fontSize.caption,
    letterSpacing: tokens.letterSpacing.widest,
  },

  results: {
    padding: tokens.space.md,
    gap: tokens.space.xs,
    paddingBottom: 60,
  },
  sectionLabel: {
    fontSize: tokens.fontSize.tiny,
    letterSpacing: tokens.letterSpacing.widest,
    fontWeight: '600',
    marginTop: tokens.space.sm,
    marginBottom: 4,
  },
  result: {
    borderWidth: 1,
    borderRadius: tokens.radius.lg,
    paddingHorizontal: tokens.space.md,
    paddingVertical: tokens.space.sm,
    gap: 2,
  },
  resultTitle: {
    fontSize: tokens.fontSize.body,
    fontWeight: '600',
  },
  resultSub: {
    fontSize: tokens.fontSize.caption,
  },
});
