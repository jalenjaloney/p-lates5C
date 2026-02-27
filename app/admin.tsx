import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { tokens } from '@/constants/tokens';
import { supabase, hasSupabaseConfig } from '@/src/supabaseClient';

// Set EXPO_PUBLIC_ADMIN_PASSWORD in .env.local to override the default.
const ADMIN_PASSWORD = process.env.EXPO_PUBLIC_ADMIN_PASSWORD || 'plates-admin';

type Tab = 'overview' | 'dishes' | 'reviews' | 'halls';

interface HallStat {
  id: number;
  name: string;
  campus: string | null;
  dishCount: number;
  ratingCount: number;
  avgRating: number | null;
}

interface DishStat {
  id: number;
  name: string;
  hallName: string;
  avgRating: number | null;
  ratingCount: number;
}

interface ReviewRow {
  id: number;
  rating: number;
  comment: string | null;
  dishName: string | null;
  hallName: string | null;
  raterHandle: string | null;
  createdAt: string;
}

export default function AdminPage() {
  const { colors } = useTheme();
  const router = useRouter();

  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const [stats, setStats] = useState({ halls: 0, dishes: 0, ratings: 0, users: 0, menuItems: 0 });
  const [halls, setHalls] = useState<HallStat[]>([]);
  const [dishes, setDishes] = useState<DishStat[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);

  const handleUnlock = () => {
    if (password === ADMIN_PASSWORD) {
      setUnlocked(true);
      setAuthError('');
    } else {
      setAuthError('Incorrect password.');
    }
  };

  const fetchAll = useCallback(async () => {
    if (!supabase || !hasSupabaseConfig) {
      setFetchError('Supabase not configured.');
      return;
    }
    setLoading(true);
    setFetchError('');
    try {
      const [hallsRes, dishesRes, ratingsRes, usersRes, menuRes] = await Promise.all([
        supabase.from('halls').select('id, name, campus'),
        supabase.from('dishes').select('id, name, hall_id, halls(name)'),
        supabase
          .from('dish_ratings')
          .select('id, dish_id, rating, comment, rater_handle, created_at, dishes(name, halls(name))')
          .order('created_at', { ascending: false }),
        supabase.from('user_profiles').select('user_id, handle, school, created_at'),
        supabase.from('menu_items').select('id', { count: 'exact', head: true }),
      ]);

      setStats({
        halls: hallsRes.data?.length || 0,
        dishes: dishesRes.data?.length || 0,
        ratings: ratingsRes.data?.length || 0,
        users: usersRes.data?.length || 0,
        menuItems: menuRes.count || 0,
      });

      // Build per-dish rating totals
      const ratingsByDish = new Map<number, { sum: number; count: number }>();
      (ratingsRes.data || []).forEach((r: any) => {
        const e = ratingsByDish.get(r.dish_id) || { sum: 0, count: 0 };
        e.sum += r.rating;
        e.count++;
        ratingsByDish.set(r.dish_id, e);
      });

      // Roll up to hall level
      const dishHallMap = new Map<number, number>();
      (dishesRes.data || []).forEach((d: any) => dishHallMap.set(d.id, d.hall_id));
      const ratingsByHall = new Map<number, { sum: number; count: number }>();
      ratingsByDish.forEach(({ sum, count }, dishId) => {
        const hallId = dishHallMap.get(dishId);
        if (hallId == null) return;
        const e = ratingsByHall.get(hallId) || { sum: 0, count: 0 };
        e.sum += sum;
        e.count += count;
        ratingsByHall.set(hallId, e);
      });

      // Dish counts per hall
      const dishCountByHall = new Map<number, number>();
      (dishesRes.data || []).forEach((d: any) =>
        dishCountByHall.set(d.hall_id, (dishCountByHall.get(d.hall_id) || 0) + 1)
      );

      setHalls(
        (hallsRes.data || [])
          .map((h: any) => {
            const r = ratingsByHall.get(h.id);
            return {
              id: h.id,
              name: h.name,
              campus: h.campus,
              dishCount: dishCountByHall.get(h.id) || 0,
              ratingCount: r?.count || 0,
              avgRating: r ? Math.round((r.sum / r.count) * 10) / 10 : null,
            };
          })
          .sort((a: HallStat, b: HallStat) => a.name.localeCompare(b.name))
      );

      setDishes(
        (dishesRes.data || [])
          .map((d: any) => {
            const r = ratingsByDish.get(d.id);
            return {
              id: d.id,
              name: d.name,
              hallName: (d.halls as any)?.name || 'Unknown',
              avgRating: r ? Math.round((r.sum / r.count) * 10) / 10 : null,
              ratingCount: r?.count || 0,
            };
          })
          .sort(
            (a: DishStat, b: DishStat) =>
              b.ratingCount - a.ratingCount || (b.avgRating || 0) - (a.avgRating || 0)
          )
      );

      setReviews(
        (ratingsRes.data || []).slice(0, 100).map((r: any) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          dishName: (r.dishes as any)?.name || null,
          hallName: (r.dishes as any)?.halls?.name || null,
          raterHandle: r.rater_handle,
          createdAt: r.created_at,
        }))
      );
    } catch (e: any) {
      setFetchError(e?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (unlocked) fetchAll();
  }, [unlocked, fetchAll]);

  // ─── Lock screen ───────────────────────────────────────────────────────────
  if (!unlocked) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.flex, { backgroundColor: colors.background }]}
      >
        <View style={styles.lockWrap}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={[styles.backText, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
              ← Back
            </Text>
          </TouchableOpacity>
          <Text style={[styles.lockTitle, { color: colors.ink, fontFamily: tokens.font.display }]}>
            Admin
          </Text>
          <Text style={[styles.lockSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
            RESTRICTED ACCESS
          </Text>
          <TextInput
            style={[
              styles.lockInput,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink, fontFamily: tokens.font.body },
            ]}
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.inkMuted}
            secureTextEntry
            onSubmitEditing={handleUnlock}
            autoCapitalize="none"
          />
          {authError ? (
            <Text style={[styles.errorText, { fontFamily: tokens.font.body }]}>{authError}</Text>
          ) : null}
          <TouchableOpacity
            style={[styles.lockBtn, { backgroundColor: colors.ink }]}
            onPress={handleUnlock}
          >
            <Text style={[styles.lockBtnText, { color: '#fff', fontFamily: tokens.font.bodySemibold }]}>
              Unlock
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // ─── Dashboard ─────────────────────────────────────────────────────────────
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
            ← Back
          </Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.ink, fontFamily: tokens.font.display }]}>
          Admin Dashboard
        </Text>
        <TouchableOpacity onPress={() => { setUnlocked(false); setPassword(''); }}>
          <Text style={[styles.backText, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
            Lock
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={[styles.tabBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {(['overview', 'dishes', 'reviews', 'halls'] as Tab[]).map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTab(t)}
            style={[styles.tabItem, tab === t && { borderBottomColor: colors.accent, borderBottomWidth: 2 }]}
          >
            <Text
              style={[
                styles.tabText,
                { color: tab === t ? colors.accent : colors.inkMuted, fontFamily: tokens.font.mono },
              ]}
            >
              {t.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={[styles.flex, styles.centered]}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : fetchError ? (
        <View style={[styles.flex, styles.centered, { padding: 24 }]}>
          <Text style={[styles.errorText, { fontFamily: tokens.font.body }]}>{fetchError}</Text>
          <TouchableOpacity onPress={fetchAll} style={{ marginTop: 16 }}>
            <Text style={{ color: colors.accent, fontFamily: tokens.font.mono }}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>

          {/* ── OVERVIEW ─────────────────────────────────────────────────── */}
          {tab === 'overview' && (
            <>
              <View style={styles.statGrid}>
                {[
                  { label: 'Dining Halls', value: stats.halls },
                  { label: 'Dishes', value: stats.dishes },
                  { label: 'Ratings', value: stats.ratings },
                  { label: 'User Profiles', value: stats.users },
                  { label: 'Menu Items', value: stats.menuItems },
                ].map(({ label, value }) => (
                  <View key={label} style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.statValue, { color: colors.ink, fontFamily: tokens.font.display }]}>
                      {value}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                      {label.toUpperCase()}
                    </Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.sectionTitle, { color: colors.ink, fontFamily: tokens.font.display }]}>
                Top Reviewed Dishes
              </Text>
              {dishes.filter((d) => d.ratingCount > 0).slice(0, 8).map((d) => (
                <View key={d.id} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.rowLeft}>
                    <Text style={[styles.rowTitle, { color: colors.ink, fontFamily: tokens.font.bodySemibold }]}>
                      {d.name}
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                      {d.hallName}
                    </Text>
                  </View>
                  <View style={styles.rowRight}>
                    <Text style={[styles.rowStat, { color: colors.accent, fontFamily: tokens.font.display }]}>
                      {d.avgRating?.toFixed(1) ?? '—'}
                    </Text>
                    <Text style={[styles.rowStatSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                      {d.ratingCount} reviews
                    </Text>
                  </View>
                </View>
              ))}
            </>
          )}

          {/* ── DISHES ───────────────────────────────────────────────────── */}
          {tab === 'dishes' && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.ink, fontFamily: tokens.font.display }]}>
                All Dishes ({dishes.length})
              </Text>
              {dishes.map((d) => (
                <View key={d.id} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.rowLeft}>
                    <Text style={[styles.rowTitle, { color: colors.ink, fontFamily: tokens.font.bodySemibold }]}>
                      {d.name}
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                      {d.hallName}
                    </Text>
                  </View>
                  <View style={styles.rowRight}>
                    <Text
                      style={[
                        styles.rowStat,
                        { color: d.ratingCount > 0 ? colors.accent : colors.inkMuted, fontFamily: tokens.font.display },
                      ]}
                    >
                      {d.avgRating?.toFixed(1) ?? '—'}
                    </Text>
                    <Text style={[styles.rowStatSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                      {d.ratingCount} ratings
                    </Text>
                  </View>
                </View>
              ))}
            </>
          )}

          {/* ── REVIEWS ──────────────────────────────────────────────────── */}
          {tab === 'reviews' && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.ink, fontFamily: tokens.font.display }]}>
                Recent Reviews ({reviews.length})
              </Text>
              {reviews.map((r) => (
                <View key={r.id} style={[styles.reviewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.rowLeft}>
                      <Text style={[styles.rowTitle, { color: colors.ink, fontFamily: tokens.font.bodySemibold }]}>
                        {r.dishName || 'Unknown dish'}
                      </Text>
                      <Text style={[styles.rowSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                        {r.hallName || '—'} · {r.raterHandle || 'anonymous'}
                      </Text>
                    </View>
                    <Text style={[styles.rowStat, { color: colors.accent, fontFamily: tokens.font.display }]}>
                      {r.rating}/5
                    </Text>
                  </View>
                  {r.comment ? (
                    <Text
                      style={[styles.reviewComment, { color: colors.inkSoft, fontFamily: tokens.font.body }]}
                      numberOfLines={3}
                    >
                      {r.comment}
                    </Text>
                  ) : null}
                  <Text style={[styles.reviewDate, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                    {new Date(r.createdAt).toLocaleString()}
                  </Text>
                </View>
              ))}
            </>
          )}

          {/* ── HALLS ────────────────────────────────────────────────────── */}
          {tab === 'halls' && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.ink, fontFamily: tokens.font.display }]}>
                Dining Halls ({halls.length})
              </Text>
              {halls.map((h) => (
                <View key={h.id} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.rowLeft}>
                    <Text style={[styles.rowTitle, { color: colors.ink, fontFamily: tokens.font.bodySemibold }]}>
                      {h.name}
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                      {h.campus || '—'} · {h.dishCount} dishes
                    </Text>
                  </View>
                  <View style={styles.rowRight}>
                    <Text
                      style={[
                        styles.rowStat,
                        { color: h.ratingCount > 0 ? colors.accent : colors.inkMuted, fontFamily: tokens.font.display },
                      ]}
                    >
                      {h.avgRating?.toFixed(1) ?? '—'}
                    </Text>
                    <Text style={[styles.rowStatSub, { color: colors.inkMuted, fontFamily: tokens.font.mono }]}>
                      {h.ratingCount} ratings
                    </Text>
                  </View>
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
  flex: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center' },

  // Lock screen
  lockWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  lockTitle: {
    fontSize: tokens.fontSize.display,
    fontWeight: '800',
    letterSpacing: tokens.letterSpacing.tight,
  },
  lockSub: {
    fontSize: tokens.fontSize.caption,
    letterSpacing: tokens.letterSpacing.widest,
    marginBottom: 8,
  },
  lockInput: {
    width: '100%',
    maxWidth: 320,
    borderWidth: 1,
    borderRadius: tokens.radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: tokens.fontSize.body,
  },
  lockBtn: {
    width: '100%',
    maxWidth: 320,
    paddingVertical: 14,
    borderRadius: tokens.radius.lg,
    alignItems: 'center',
  },
  lockBtnText: {
    fontSize: tokens.fontSize.body,
    fontWeight: '700',
  },
  errorText: {
    color: '#ef4444',
    fontSize: tokens.fontSize.caption,
    textAlign: 'center',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.space.lg,
    paddingTop: Platform.OS === 'ios' ? 56 : tokens.space.lg,
    paddingBottom: tokens.space.sm,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: tokens.fontSize.h2,
    fontWeight: '700',
  },
  backBtn: {
    paddingVertical: 4,
  },
  backText: {
    fontSize: tokens.fontSize.caption,
    letterSpacing: tokens.letterSpacing.wide,
  },

  // Tabs
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 10,
    letterSpacing: tokens.letterSpacing.widest,
    fontWeight: '600',
  },

  // Content
  content: {
    padding: tokens.space.md,
    gap: tokens.space.sm,
    paddingBottom: 80,
  },
  sectionTitle: {
    fontSize: tokens.fontSize.h3,
    fontWeight: '700',
    marginTop: tokens.space.sm,
    marginBottom: 4,
  },

  // Stat grid
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.space.sm,
    marginBottom: tokens.space.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '28%',
    borderWidth: 1,
    borderRadius: tokens.radius.lg,
    padding: tokens.space.md,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: tokens.fontSize.h1,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 9,
    letterSpacing: tokens.letterSpacing.widest,
    textAlign: 'center',
  },

  // Rows
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: tokens.radius.lg,
    padding: tokens.space.md,
  },
  rowLeft: { flex: 1, gap: 2 },
  rowRight: { alignItems: 'flex-end', gap: 2 },
  rowTitle: { fontSize: tokens.fontSize.body, fontWeight: '600' },
  rowSub: { fontSize: tokens.fontSize.caption },
  rowStat: { fontSize: tokens.fontSize.h3, fontWeight: '700' },
  rowStatSub: { fontSize: tokens.fontSize.tiny },

  // Review cards
  reviewCard: {
    borderWidth: 1,
    borderRadius: tokens.radius.lg,
    padding: tokens.space.md,
    gap: tokens.space.xs,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  reviewComment: {
    fontSize: tokens.fontSize.body,
    lineHeight: 20,
  },
  reviewDate: {
    fontSize: tokens.fontSize.tiny,
    marginTop: 2,
  },
});
