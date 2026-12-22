import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import SafeAreaView from '@/components/SafeAreaView';
import { getallReport } from '@/service/report';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type ReportParameter = {
  id: number;
  parameterId: number;
  parameterName: string;
};

type Report = {
  id: string | number;
  reportName: string;
  reportType: string;
  reportCategory: string;
  description: string;
  coreReport: boolean;
  useReport: boolean;
  reportParameters: ReportParameter[];
};

type FilterType = 'all' | 'available' | 'unavailable';

const COLORS = {
  light: { primary: '#6366F1', muted: '#888888', success: '#16A34A', danger: '#DC2626' },
  dark: { primary: '#818CF8', muted: '#A3A3A3', success: '#4ADE80', danger: '#F87171' },
} as const;

type Palette = (typeof COLORS)[keyof typeof COLORS];

const HEADINGS: Record<FilterType, string> = {
  all: 'All Reports',
  available: 'Available Reports',
  unavailable: 'Unavailable Reports',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const isRecord = (value: unknown): value is Record<string, any> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toBoolean = (value: unknown) =>
  ['true', '1', 'yes'].includes(String(value).trim().toLowerCase());

const normalizeParameters = (value: unknown): ReportParameter[] =>
  Array.isArray(value)
    ? value.filter(isRecord).map((p) => ({
        id: Number(p.id ?? 0),
        parameterId: Number(p.parameterId ?? 0),
        parameterName: String(p.parameterName ?? p.name ?? 'Unnamed parameter'),
      }))
    : [];

function extractReports(response: unknown): Report[] {
  const root = isRecord(response) ? response : {};
  const data = root.data;
  const nested = isRecord(data) && isRecord(data.data) ? data.data : undefined;

  const list = [
    response,
    data,
    data?.data,
    data?.pageItems,
    data?.reports,
    nested?.pageItems,
    nested?.reports,
    root.pageItems,
    root.reports,
  ].find(Array.isArray) as unknown[] | undefined;

  if (!list) {
    throw new Error('Unexpected reports response format.');
  }

  return list
    .filter(isRecord)
    .filter((item) => item.id !== undefined && item.id !== null)
    .map((item) => ({
      id: item.id,
      reportName: String(item.reportName ?? item.name ?? 'Unnamed Report'),
      reportType: String(item.reportType ?? item.type ?? 'General report'),
      reportCategory: String(item.reportCategory ?? item.category ?? 'General'),
      description: String(item.description ?? ''),
      coreReport: toBoolean(item.coreReport),
      useReport: toBoolean(item.useReport),
      reportParameters: normalizeParameters(item.reportParameters),
    }));
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

const ReportCard = memo(function ReportCard({
  item,
  colors,
  onPress,
}: {
  item: Report;
  colors: Palette;
  onPress: (report: Report) => void;
}) {
  const count = item.reportParameters.length;

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.reportName}`}
      className="mb-4 rounded-2xl border border-border bg-card p-4 active:opacity-70"
    >
      <View className="flex-row items-start gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <Ionicons
            name={item.coreReport ? 'shield-checkmark-outline' : 'document-text-outline'}
            size={24}
            color={colors.primary}
          />
        </View>

        <View className="flex-1">
          <Text className="text-base font-bold leading-5 text-foreground">{item.reportName}</Text>
          <Text className="mt-1 text-sm text-muted-foreground">{item.reportType}</Text>
          {!!item.reportCategory && (
            <Text className="mt-1 text-xs text-muted-foreground">{item.reportCategory}</Text>
          )}
        </View>

        <Ionicons name="chevron-forward-outline" size={22} color={colors.muted} />
      </View>

      {!!item.description && (
        <Text className="mt-3 text-sm leading-5 text-muted-foreground" numberOfLines={2}>
          {item.description}
        </Text>
      )}

      {item.coreReport && (
        <View className="mt-3 self-start rounded-full bg-primary/10 px-3 py-1">
          <Text className="text-xs font-semibold text-primary">Core Report</Text>
        </View>
      )}

      <View className="my-4 h-px bg-border" />

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Ionicons name="options-outline" size={16} color={colors.muted} />
          <Text className="ml-2 text-xs text-muted-foreground">
            {count} {count === 1 ? 'parameter' : 'parameters'}
          </Text>
        </View>

        <View className="flex-row items-center">
          <View
            className={`mr-2 h-2 w-2 rounded-full ${item.useReport ? 'bg-green-500' : 'bg-red-500'}`}
          />
          <Text
            className={`text-xs font-medium ${
              item.useReport
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-500 dark:text-red-400'
            }`}
          >
            {item.useReport ? 'Available' : 'Unavailable'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});

const StatCard = ({
  label,
  value,
  icon,
  color,
  iconClassName,
}: {
  label: string;
  value: number;
  icon: IconName;
  color: string;
  iconClassName: string;
}) => (
  <View className="flex-1 rounded-2xl border border-border bg-card p-4">
    <View className={`h-9 w-9 items-center justify-center rounded-xl ${iconClassName}`}>
      <Ionicons name={icon} size={21} color={color} />
    </View>
    <Text className="mt-3 text-2xl font-bold text-foreground">{value}</Text>
    <Text className="mt-1 text-xs text-muted-foreground">{label}</Text>
  </View>
);

const FilterButton = ({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityState={{ selected: active }}
    className={`rounded-full border px-4 py-2 ${
      active ? 'border-primary bg-primary' : 'border-border bg-card'
    }`}
  >
    <Text className={`text-xs font-semibold ${active ? 'text-white' : 'text-muted-foreground'}`}>
      {label}
    </Text>
  </Pressable>
);

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

const ReportPage = () => {
  const colors = COLORS[useColorScheme() === 'dark' ? 'dark' : 'light'];

  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const fetchReports = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      // Keep every report; the filter buttons control what is shown.
      setReports(extractReports(await getallReport()));
    } catch (err) {
      console.error('Failed to fetch reports:', err);
      setError(err instanceof Error ? err.message : 'Unable to load reports. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  const availableCount = useMemo(
    () => reports.filter((report) => report.useReport).length,
    [reports],
  );
  const unavailableCount = reports.length - availableCount;

  const filteredReports = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return reports.filter((report) => {
      if (activeFilter === 'available' && !report.useReport) return false;
      if (activeFilter === 'unavailable' && report.useReport) return false;

      return [
        report.id,
        report.reportName,
        report.reportType,
        report.reportCategory,
        report.description,
        ...report.reportParameters.map((p) => p.parameterName),
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [reports, activeFilter, searchQuery]);

  const openReport = useCallback((report: Report) => {
    if (!report.useReport) {
      Alert.alert(
        'Report unavailable',
        'This report is currently unavailable. Please contact your administrator.',
      );
      return;
    }

    router.push({ pathname: '/report/[id]', params: { id: String(report.id) } });
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Report }) => (
      <ReportCard item={item} colors={colors} onPress={openReport} />
    ),
    [colors, openReport],
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="mt-4 text-base font-semibold text-foreground">Loading reports</Text>
      </SafeAreaView>
    );
  }

  const header = (
    <View>
      <Text className="text-sm font-semibold uppercase tracking-widest text-primary">
        WORKSPACE
      </Text>
      <Text className="mt-2 text-3xl font-bold text-foreground">Reports</Text>
      <Text className="mt-2 text-sm leading-5 text-muted-foreground">
        Access your reports, configure parameters and view report results.
      </Text>

      <View className="mt-5 flex-row gap-3">
        <StatCard
          label="Total reports"
          value={reports.length}
          icon="documents-outline"
          color={colors.primary}
          iconClassName="bg-primary/10"
        />
        <StatCard
          label="Available"
          value={availableCount}
          icon="checkmark-circle-outline"
          color={colors.success}
          iconClassName="bg-green-100 dark:bg-green-950"
        />
        <StatCard
          label="Unavailable"
          value={unavailableCount}
          icon="alert-circle-outline"
          color={colors.danger}
          iconClassName="bg-red-100 dark:bg-red-950"
        />
      </View>

      <View className="mt-7 flex-row items-center rounded-xl border border-border bg-card px-4">
        <Ionicons name="search-outline" size={20} color={colors.muted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search reports..."
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          autoCapitalize="none"
          className="ml-3 h-12 flex-1 text-sm text-foreground"
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => setSearchQuery('')}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Ionicons name="close-circle" size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>

      <View className="mt-5 flex-row flex-wrap gap-2">
        <FilterButton
          label={`All (${reports.length})`}
          active={activeFilter === 'all'}
          onPress={() => setActiveFilter('all')}
        />
        <FilterButton
          label={`Available (${availableCount})`}
          active={activeFilter === 'available'}
          onPress={() => setActiveFilter('available')}
        />
        <FilterButton
          label={`Unavailable (${unavailableCount})`}
          active={activeFilter === 'unavailable'}
          onPress={() => setActiveFilter('unavailable')}
        />
      </View>

      <View className="mb-4 mt-8">
        <Text className="text-xl font-bold text-foreground">{HEADINGS[activeFilter]}</Text>
        <Text className="mt-1 text-sm text-muted-foreground">
          {filteredReports.length} matching {filteredReports.length === 1 ? 'report' : 'reports'}
        </Text>
      </View>

      {!!error && reports.length > 0 && (
        <View className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
          <Text className="font-semibold text-red-600 dark:text-red-400">
            Unable to refresh reports
          </Text>
          <Text className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</Text>
          <Pressable onPress={() => void fetchReports(true)} accessibilityRole="button">
            <Text className="mt-2 font-bold text-red-600 dark:text-red-400">Retry</Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  const loadFailed = !!error && reports.length === 0;

  const empty = (
    <View className="items-center rounded-2xl border border-dashed border-border px-6 py-12">
      <Ionicons
        name={loadFailed ? 'alert-circle-outline' : 'search-outline'}
        size={32}
        color={loadFailed ? colors.danger : colors.primary}
      />
      <Text className="mt-4 text-lg font-bold text-foreground">
        {loadFailed
          ? 'Unable to load reports'
          : reports.length === 0
            ? 'No reports found'
            : 'No matching reports'}
      </Text>
      <Text className="mt-2 text-center text-sm leading-5 text-muted-foreground">
        {loadFailed
          ? error
          : reports.length === 0
            ? 'Pull down to refresh.'
            : 'Try changing your search or selecting another filter.'}
      </Text>

      {(loadFailed || reports.length > 0) && (
        <Pressable
          onPress={() => {
            if (loadFailed) {
              void fetchReports();
              return;
            }
            setSearchQuery('');
            setActiveFilter('all');
          }}
          accessibilityRole="button"
          className="mt-4 rounded-xl bg-primary px-5 py-3"
        >
          <Text className="font-semibold text-primary-foreground">
            {loadFailed ? 'Try again' : 'Clear filters'}
          </Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <FlatList
        data={filteredReports}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, paddingBottom: 36, flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchReports(true)}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
      />
    </SafeAreaView>
  );
};

export default ReportPage;