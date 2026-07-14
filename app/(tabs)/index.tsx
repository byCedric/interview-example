import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

type Channel = 'production' | 'preview';
type BuildStatus = 'running' | 'failed' | 'finished';

type Build = {
  id: string;
  app: string;
  platform: 'ios' | 'android';
  status: BuildStatus;
  branch: string;
  author: string;
  duration: string;
};

const BUILDS: Record<Channel, Build[]> = {
  production: [
    { id: 'p-1042', app: 'Orbit', platform: 'ios', status: 'running', branch: 'main', author: 'Maya', duration: '4m 12s' },
    { id: 'p-1041', app: 'Orbit', platform: 'android', status: 'failed', branch: 'main', author: 'Maya', duration: '8m 03s' },
    { id: 'p-1040', app: 'Atlas', platform: 'ios', status: 'finished', branch: 'release/3.8', author: 'Noah', duration: '6m 44s' },
    { id: 'p-1039', app: 'Atlas', platform: 'android', status: 'finished', branch: 'release/3.8', author: 'Noah', duration: '5m 51s' },
  ],
  preview: [
    { id: 'v-882', app: 'Orbit', platform: 'android', status: 'running', branch: 'feat/maps', author: 'Iris', duration: '1m 26s' },
    { id: 'v-881', app: 'Atlas', platform: 'ios', status: 'failed', branch: 'fix/auth', author: 'Sam', duration: '3m 18s' },
    { id: 'v-880', app: 'Orbit', platform: 'ios', status: 'finished', branch: 'feat/maps', author: 'Iris', duration: '7m 02s' },
  ],
};

function fetchBuilds(channel: Channel): Promise<Build[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(BUILDS[channel].map((build) => ({ ...build }))), 500);
  });
}

const statusColor: Record<BuildStatus, string> = {
  running: '#F5A623',
  failed: '#F04452',
  finished: '#32C48D',
};

export default function BuildDashboard() {
  const [channel, setChannel] = useState<Channel>('production');
  const [builds, setBuilds] = useState<Build[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchBuilds('production').then((nextBuilds) => {
      setBuilds(nextBuilds);
      setLoading(false);
    });
  }, [channel]);

  const summary = useMemo(() => {
    return {
      running: builds.filter((build) => build.status === 'running').length,
      failed: builds.filter((build) => build.status === 'failed').length,
      successRate: Math.round(
        (builds.filter((build) => build.status === 'finished').length / builds.length) * 100,
      ),
    };
  }, [builds]);

  async function refresh() {
    setRefreshing(true);
    const latest = await fetchBuilds(channel);
    setBuilds([...builds, ...latest]);
    setRefreshing(false);
  }

  function retry(buildId: string) {
    setBuilds(
      builds.map((build) =>
        build.id !== buildId
          ? { ...build, status: 'running', duration: 'Just now' }
          : build,
      ),
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={builds}
        keyExtractor={(_, index) => String(index)}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#725BFF" />}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View>
                <Text style={styles.eyebrow}>EAS OPERATIONS</Text>
                <Text style={styles.title}>Build pulse</Text>
              </View>
              <View style={styles.livePill}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>Live</Text>
              </View>
            </View>

            <View style={styles.channels}>
              {(['production', 'preview'] as const).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setChannel(item)}
                  style={[styles.channel, channel === item && styles.channelActive]}>
                  <Text style={[styles.channelText, channel === item && styles.channelTextActive]}>
                    {item[0].toUpperCase() + item.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.summaryCard}>
              <Metric label="Running" value={String(summary.running)} color="#F5A623" />
              <View style={styles.divider} />
              <Metric label="Failed" value={String(summary.failed)} color="#F04452" />
              <View style={styles.divider} />
              <Metric label="Success" value={`${summary.successRate}%`} color="#32C48D" />
            </View>

            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Recent builds</Text>
              <Text style={styles.sectionMeta}>{builds.length} builds</Text>
            </View>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.loading}>
              <ActivityIndicator color="#725BFF" />
              <Text style={styles.loadingText}>Loading builds…</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => <BuildRow build={item} onRetry={() => retry(item.id)} />}
        ItemSeparatorComponent={() => <View style={styles.rowGap} />}
      />
    </SafeAreaView>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.metric}>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function BuildRow({ build, onRetry }: { build: Build; onRetry: () => void }) {
  return (
    <View style={styles.buildRow}>
      <View style={[styles.platformIcon, build.platform === 'ios' ? styles.iosIcon : styles.androidIcon]}>
        <Ionicons name={build.platform === 'ios' ? 'logo-apple' : 'logo-android'} size={20} color="#FFFFFF" />
      </View>
      <View style={styles.buildDetails}>
        <View style={styles.buildTitleLine}>
          <Text style={styles.appName}>{build.app}</Text>
          <Text style={styles.buildId}>#{build.id.split('-')[1]}</Text>
        </View>
        <Text style={styles.branch} numberOfLines={1}>{build.branch} · {build.author}</Text>
        <View style={styles.statusLine}>
          <View style={[styles.statusDot, { backgroundColor: statusColor[build.status] }]} />
          <Text style={styles.statusText}>{build.status}</Text>
          <Text style={styles.duration}>· {build.duration}</Text>
        </View>
      </View>
      {build.status === 'failed' ? (
        <Pressable onPress={onRetry} style={styles.retryButton}>
          <Ionicons name="refresh" size={16} color="#725BFF" />
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      ) : (
        <Ionicons name="chevron-forward" size={18} color="#9B9AA8" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F4F8' },
  content: { padding: 20, paddingBottom: 44 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 22 },
  eyebrow: { color: '#725BFF', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 5 },
  title: { color: '#181720', fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#E3F8EF', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#20B979' },
  liveText: { color: '#177B55', fontSize: 12, fontWeight: '700' },
  channels: { flexDirection: 'row', backgroundColor: '#E9E7EE', padding: 4, borderRadius: 13, marginBottom: 16 },
  channel: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 10 },
  channelActive: { backgroundColor: '#FFFFFF', shadowColor: '#211C3D', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  channelText: { color: '#777582', fontWeight: '700', fontSize: 13 },
  channelTextActive: { color: '#26232F' },
  summaryCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#201D2C', borderRadius: 18, paddingVertical: 20, marginBottom: 28 },
  metric: { flex: 1, alignItems: 'center' },
  metricValue: { fontSize: 23, fontWeight: '800', marginBottom: 4 },
  metricLabel: { color: '#A9A5B8', fontSize: 11, fontWeight: '600' },
  divider: { width: StyleSheet.hairlineWidth, height: 34, backgroundColor: '#4C4858' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 13 },
  sectionTitle: { color: '#26232F', fontSize: 18, fontWeight: '800' },
  sectionMeta: { color: '#84818D', fontSize: 12, fontWeight: '600' },
  loading: { alignItems: 'center', paddingVertical: 52, gap: 12 },
  loadingText: { color: '#777582', fontSize: 13 },
  buildRow: { minHeight: 91, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 15, borderRadius: 16 },
  platformIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  iosIcon: { backgroundColor: '#292733' },
  androidIcon: { backgroundColor: '#43B77A' },
  buildDetails: { flex: 1, minWidth: 0 },
  buildTitleLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  appName: { color: '#26232F', fontSize: 15, fontWeight: '800' },
  buildId: { color: '#9895A0', fontSize: 11, fontWeight: '600' },
  branch: { color: '#777582', fontSize: 12, marginTop: 3, marginBottom: 7 },
  statusLine: { flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  statusText: { color: '#4F4C58', fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  duration: { color: '#9895A0', fontSize: 11, marginLeft: 3 },
  retryButton: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F0EDFF', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10 },
  retryText: { color: '#725BFF', fontSize: 11, fontWeight: '800' },
  rowGap: { height: 10 },
});
