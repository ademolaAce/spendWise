
// import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
// import {
//   ActivityIndicator,
//   Alert,
//   FlatList,
//   Pressable,
//   RefreshControl,
//   Text,
//   TextInput,
//   useColorScheme,
//   View,
// } from 'react-native';
// import { router } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';

// import SafeAreaView from '@/components/SafeAreaView';
// import { getallReport } from '@/service/report';

// // --------------------------------------------------
// // Types
// // --------------------------------------------------

// type ReportParameter = {
//   id: number;
//   parameterId: number;
//   parameterName: string;
// };

// type Report = {
//   id: string | number;
//   reportName: string;
//   reportType: string;
//   reportCategory: string;
//   description?: string;
//   coreReport?: boolean;
//   useReport?: boolean;
//   reportParameters?: ReportParameter[];
// };

// type FilterType = 'all' | 'available' | 'unavailable';

// // --------------------------------------------------
// // Theme
// // --------------------------------------------------

// const COLORS = {
//   light: {
//     primary: '#6366F1',
//     muted: '#888888',
//     success: '#16A34A',
//     danger: '#DC2626',
//     background: '#F8FAFC',
//     card: '#FFFFFF',
//     border: '#E2E8F0',
//   },
//   dark: {
//     primary: '#818CF8',
//     muted: '#A3A3A3',
//     success: '#4ADE80',
//     danger: '#F87171',
//     background: '#0F172A',
//     card: '#1E293B',
//     border: '#334155',
//   },
// } as const;

// type Palette = (typeof COLORS)[keyof typeof COLORS];

// // --------------------------------------------------
// // Helpers
// // --------------------------------------------------

// const getErrorMessage = (error: unknown) =>
//   error instanceof Error
//     ? error.message
//     : 'Unable to load reports. Please try again.';

// function isRecord(value: unknown): value is Record<string, any> {
//   return typeof value === 'object' && value !== null && !Array.isArray(value);
// }

// function extractReports(response: unknown): Report[] {
//   const root = isRecord(response) ? response : {};

//   const candidates = [
//     root.data,
//     isRecord(root.data) ? root.data.data : undefined,
//     isRecord(root.data) ? root.data.pageItems : undefined,
//     isRecord(root.data) ? root.data.reports : undefined,
//     root.pageItems,
//     root.reports,
//   ];

//   const reports = candidates.find(Array.isArray);

//   if (!reports) {
//     throw new Error('Unexpected reports response format.');
//   }

//   return reports.filter(
//     (item): item is Report =>
//       isRecord(item) &&
//       (typeof item.id === 'string' || typeof item.id === 'number')
//   ).map((item) => ({
//     ...item,
//     reportName: item.reportName || 'Unnamed Report',
//     reportType: item.reportType || 'General Report',
//     reportCategory: item.reportCategory || 'General',
//     description: item.description || '',
//     reportParameters: Array.isArray(item.reportParameters)
//       ? item.reportParameters
//       : [],
//     useReport: item.useReport === true,
//     coreReport: item.coreReport === true,
//   }));
// }

// // --------------------------------------------------
// // Filter Button
// // --------------------------------------------------

// const FilterButton = ({
//   label,
//   count,
//   active,
//   onPress,
// }: {
//   label: string;
//   count: number;
//   active: boolean;
//   onPress: () => void;
// }) => (
//   <Pressable
//     onPress={onPress}
//     accessibilityRole="button"
//     accessibilityState={{ selected: active }}
//     className={`mr-2 flex-row items-center rounded-full border px-4 py-2.5 ${
//       active
//         ? 'border-primary bg-primary'
//         : 'border-border bg-card'
//     }`}
//   >
//     <Text
//       className={`text-sm font-semibold ${
//         active ? 'text-white' : 'text-muted-foreground'
//       }`}
//     >
//       {label}
//     </Text>

//     <View
//       className={`ml-2 min-w-5 items-center rounded-full px-1.5 py-0.5 ${
//         active ? 'bg-white/20' : 'bg-muted'
//       }`}
//     >
//       <Text
//         className={`text-xs font-bold ${
//           active ? 'text-white' : 'text-foreground'
//         }`}
//       >
//         {count}
//       </Text>
//     </View>
//   </Pressable>
// );

// // --------------------------------------------------
// // Report Card
// // --------------------------------------------------

// const ReportCard = memo(
//   ({
//     item,
//     colors,
//     onPress,
//   }: {
//     item: Report;
//     colors: Palette;
//     onPress: (report: Report) => void;
//   }) => {
//     const available = item.useReport === true;
//     const parameterCount = item.reportParameters?.length ?? 0;

//     return (
//       // <Pressable
//       //   onPress={() => onPress(item)}
//       //   disabled={!available}
//       //   accessibilityRole="button"
//       //   accessibilityLabel={`Open ${item.reportName}`}
//       //   accessibilityState={{ disabled: !available }}
//       //   className={`mb-3 rounded-2xl border border-border bg-card p-4 ${
//       //     !available ? 'opacity-60' : 'active:opacity-70'
//       //   }`}
//       // >
//       //   {/* Card Header */}
//       //   <View className="flex-row items-start">
//       //     <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
//       //       <Ionicons
//       //         name={
//       //           item.coreReport
//       //             ? 'shield-checkmark-outline'
//       //             : 'document-text-outline'
//       //         }
//       //         size={24}
//       //         color={colors.primary}
//       //       />
//       //     </View>

//       //     <View className="ml-3 flex-1">
//       //       <Text
//       //         className="text-base font-bold leading-5 text-foreground"
//       //         numberOfLines={2}
//       //       >
//       //         {item.reportName}
//       //       </Text>

//       //       <Text className="mt-1 text-sm text-muted-foreground">
//       //         {item.reportType}
//       //       </Text>
//       //     </View>

//       //     <Ionicons
//       //       name="chevron-forward"
//       //       size={21}
//       //       color={colors.muted}
//       //     />
//       //   </View>

//       //   {/* Description */}
//       //   {!!item.description && (
//       //     <Text
//       //       className="mt-3 text-sm leading-5 text-muted-foreground"
//       //       numberOfLines={2}
//       //     >
//       //       {item.description}
//       //     </Text>
//       //   )}

//       //   {/* Category */}
//       //   <View className="mt-3 flex-row items-center">
//       //     <View className="rounded-md bg-primary/10 px-2.5 py-1">
//       //       <Text className="text-xs font-semibold text-primary">
//       //         {item.reportCategory}
//       //       </Text>
//       //     </View>

//       //     {item.coreReport && (
//       //       <View className="ml-2 flex-row items-center rounded-md bg-amber-500/10 px-2.5 py-1">
//       //         <Ionicons
//       //           name="shield-checkmark"
//       //           size={12}
//       //           color="#D97706"
//       //         />
//       //         <Text className="ml-1 text-xs font-semibold text-amber-600">
//       //           Core Report
//       //         </Text>
//       //       </View>
//       //     )}
//       //   </View>

//       //   <View className="my-4 h-px bg-border" />

//       //   {/* Card Footer */}
//       //   <View className="flex-row items-center justify-between">
//       //     <View className="flex-row items-center">
//       //       <Ionicons
//       //         name="options-outline"
//       //         size={16}
//       //         color={colors.muted}
//       //       />

//       //       <Text className="ml-2 text-xs text-muted-foreground">
//       //         {parameterCount}{' '}
//       //         {parameterCount === 1 ? 'parameter' : 'parameters'}
//       //       </Text>
//       //     </View>

//       //     <View className="flex-row items-center">
//       //       <View
//       //         className={`mr-2 h-2 w-2 rounded-full ${
//       //           available ? 'bg-green-500' : 'bg-red-500'
//       //         }`}
//       //       />

//       //       <Text
//       //         className={`text-xs font-semibold ${
//       //           available
//       //             ? 'text-green-600 dark:text-green-400'
//       //             : 'text-red-500 dark:text-red-400'
//       //         }`}
//       //       >
//       //         {available ? 'Available' : 'Unavailable'}
//       //       </Text>
//       //     </View>
//       //   </View>
//       // </Pressable>
//       <Pressable
//   onPress={() => {
//     if (!available) {
//       Alert.alert(
//         'Report Unavailable',
//         'This report is currently unavailable. Please contact your administrator.'
//       );
//       return;
//     }

//     onPress(item);
//   }}
//   accessibilityRole="button"
//   accessibilityLabel={`Open ${item.reportName}`}
//   className="mb-3 rounded-2xl border border-border bg-card p-4 active:opacity-70"
// ></Pressable>
//     );
//   }
// );

// // --------------------------------------------------
// // Main Screen
// // --------------------------------------------------

// const ReportPage = () => {
//   const scheme = useColorScheme();
//   const colors = COLORS[scheme === 'dark' ? 'dark' : 'light'];

//   const [reports, setReports] = useState<Report[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   const [search, setSearch] = useState('');
//   const [activeFilter, setActiveFilter] = useState<FilterType>('all');

//   // --------------------------------------------------
//   // Fetch Reports
//   // --------------------------------------------------

//   const fetchReports = useCallback(async (isRefresh = false) => {
//     if (isRefresh) {
//       setRefreshing(true);
//     } else {
//       setLoading(true);
//     }

//     setError(null);

//     try {
//       const response = await getallReport();
//       const result = extractReports(response);

//       setReports(result);
//     } catch (err) {
//       console.error('Failed to fetch reports:', err);
//       setError(getErrorMessage(err));
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     void fetchReports();

//   }, [fetchReports]);

//   // --------------------------------------------------
//   // Statistics
//   // --------------------------------------------------

//   const availableCount = useMemo(
//     () => reports.filter((report) => report.useReport).length,
//     [reports]
//   );

//   const unavailableCount = reports.length - availableCount;

//   // --------------------------------------------------
//   // Search and Filter
//   // --------------------------------------------------

//   const filteredReports = useMemo(() => {
//     const query = search.trim().toLowerCase();

//     return reports.filter((report) => {
//       const matchesSearch =
//         !query ||
//         [
//           report.reportName,
//           report.reportType,
//           report.reportCategory,
//           report.description,
//         ]
//           .filter(Boolean)
//           .some((value) => value!.toLowerCase().includes(query));

//       const matchesFilter =
//         activeFilter === 'all' ||
//         (activeFilter === 'available' && report.useReport) ||
//         (activeFilter === 'unavailable' && !report.useReport);

//       return matchesSearch && matchesFilter;
//     });
//   }, [reports, search, activeFilter]);

//   // --------------------------------------------------
//   // Navigation
//   // --------------------------------------------------

//   const openReport = useCallback((report: Report) => {
//     // if (!report.useReport) {
//     //   return;
//     // }

//     router.push({
//       pathname: '/report/[id]',
//       params: {
//         id: String(report.id),
//       },
//     });
//   }, []);

//   // --------------------------------------------------
//   // Render
//   // --------------------------------------------------

//   const renderItem = useCallback(
//     ({ item }: { item: Report }) => (
//       <ReportCard
//         item={item}
//         colors={colors}
//         onPress={openReport}
//       />
//     ),
//     [colors, openReport]
//   );

//   // --------------------------------------------------
//   // Loading Screen
//   // --------------------------------------------------

//   if (loading) {
//     return (
//       <SafeAreaView className="flex-1 items-center justify-center bg-background">
//         <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
//           <ActivityIndicator size="large" color={colors.primary} />
//         </View>

//         <Text className="mt-4 text-base font-bold text-foreground">
//           Loading reports
//         </Text>

//         <Text className="mt-1 text-sm text-muted-foreground">
//           Getting your reports ready...
//         </Text>
//       </SafeAreaView>
//     );
//   }

//   // --------------------------------------------------
//   // Screen UI
//   // --------------------------------------------------

//   return (
//     <SafeAreaView className="flex-1 bg-background">
//       <FlatList
//         data={filteredReports}
//         keyExtractor={(item) => String(item.id)}
//         renderItem={renderItem}
//         showsVerticalScrollIndicator={false}
//         keyboardShouldPersistTaps="handled"
//         contentContainerStyle={{
//           paddingHorizontal: 20,
//           paddingTop: 20,
//           paddingBottom: 36,
//           flexGrow: 1,
//         }}
//         refreshControl={
//           <RefreshControl
//             refreshing={refreshing}
//             onRefresh={() => void fetchReports(true)}
//             tintColor={colors.primary}
//           />
//         }
//         ListHeaderComponent={
//           <View>
//             {/* Header */}
//             <View>
//               <Text className="text-sm font-bold uppercase tracking-widest text-primary">
//                 WORKSPACE
//               </Text>

//               <Text className="mt-2 text-3xl font-bold text-foreground">
//                 Reports
//               </Text>

//               <Text className="mt-2 text-sm leading-5 text-muted-foreground">
//                 Access your reports, explore available reports and
//                 generate the information you need.
//               </Text>
//             </View>

//             {/* Statistics */}
//             <View className="mt-6 flex-row gap-3">
//               <View className="flex-1 rounded-2xl border border-border bg-card p-4">
//                 <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
//                   <Ionicons
//                     name="documents-outline"
//                     size={21}
//                     color={colors.primary}
//                   />
//                 </View>

//                 <Text className="mt-4 text-2xl font-bold text-foreground">
//                   {reports.length}
//                 </Text>

//                 <Text className="mt-1 text-xs text-muted-foreground">
//                   Total Reports
//                 </Text>
//               </View>

//               <View className="flex-1 rounded-2xl border border-border bg-card p-4">
//                 <View className="h-9 w-9 items-center justify-center rounded-xl bg-green-100 dark:bg-green-950">
//                   <Ionicons
//                     name="checkmark-circle-outline"
//                     size={21}
//                     color={colors.success}
//                   />
//                 </View>

//                 <Text className="mt-4 text-2xl font-bold text-foreground">
//                   {availableCount}
//                 </Text>

//                 <Text className="mt-1 text-xs text-muted-foreground">
//                   Available
//                 </Text>
//               </View>
//             </View>

//             {/* Error Banner */}
//             {!!error && reports.length > 0 && (
//               <View className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
//                 <View className="flex-row items-center">
//                   <Ionicons
//                     name="alert-circle-outline"
//                     size={20}
//                     color={colors.danger}
//                   />

//                   <Text className="ml-2 flex-1 text-sm font-semibold text-red-600 dark:text-red-400">
//                     Unable to refresh reports
//                   </Text>

//                   <Pressable
//                     onPress={() => void fetchReports()}
//                     accessibilityRole="button"
//                   >
//                     <Text className="font-bold text-red-600 dark:text-red-400">
//                       Retry
//                     </Text>
//                   </Pressable>
//                 </View>

//                 <Text className="mt-2 text-xs text-red-600 dark:text-red-400">
//                   {error}
//                 </Text>
//               </View>
//             )}

//             {/* Search */}
//             <View className="mt-7">
//               <View className="flex-row items-center rounded-xl border border-border bg-card px-4">
//                 <Ionicons
//                   name="search-outline"
//                   size={21}
//                   color={colors.muted}
//                 />

//                 <TextInput
//                   value={search}
//                   onChangeText={setSearch}
//                   placeholder="Search reports..."
//                   placeholderTextColor={colors.muted}
//                   autoCapitalize="none"
//                   returnKeyType="search"
//                   className="ml-3 h-12 flex-1 text-sm text-foreground"
//                 />

//                 {search.length > 0 && (
//                   <Pressable
//                     onPress={() => setSearch('')}
//                     accessibilityRole="button"
//                     accessibilityLabel="Clear search"
//                   >
//                     <Ionicons
//                       name="close-circle"
//                       size={20}
//                       color={colors.muted}
//                     />
//                   </Pressable>
//                 )}
//               </View>
//             </View>

//             {/* Report Filters */}
//             <View className="mt-5">
//               <FlatList
//                 horizontal
//                 data={[
//                   {
//                     id: 'all',
//                     label: 'All',
//                     count: reports.length,
//                   },
//                   {
//                     id: 'available',
//                     label: 'Available',
//                     count: availableCount,
//                   },
//                   {
//                     id: 'unavailable',
//                     label: 'Unavailable',
//                     count: unavailableCount,
//                   },
//                 ]}
//                 keyExtractor={(item) => item.id}
//                 showsHorizontalScrollIndicator={false}
//                 renderItem={({ item }) => (
//                   <FilterButton
//                     label={item.label}
//                     count={item.count}
//                     active={activeFilter === item.id}
//                     onPress={() =>
//                       setActiveFilter(item.id as FilterType)
//                     }
//                   />
//                 )}
//               />
//             </View>

//             {/* List Heading */}
//             <View className="mb-4 mt-7 flex-row items-center justify-between">
//               <View className="flex-1">
//                 <Text className="text-xl font-bold text-foreground">
//                   All Reports
//                 </Text>

//                 <Text className="mt-1 text-sm text-muted-foreground">
//                   Select a report to view its details.
//                 </Text>
//               </View>

//               <View className="rounded-full bg-primary/10 px-3 py-2">
//                 <Text className="text-xs font-bold text-primary">
//                   {filteredReports.length} found
//                 </Text>
//               </View>
//             </View>
//           </View>
//         }
//         ListEmptyComponent={
//           <View className="flex-1 items-center justify-center rounded-2xl border border-dashed border-border px-6 py-12">
//             <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
//               <Ionicons
//                 name={
//                   error
//                     ? 'alert-circle-outline'
//                     : search || activeFilter !== 'all'
//                       ? 'search-outline'
//                       : 'document-text-outline'
//                 }
//                 size={32}
//                 color={error ? colors.danger : colors.primary}
//               />
//             </View>

//             <Text className="mt-4 text-lg font-bold text-foreground">
//               {error
//                 ? 'Unable to load reports'
//                 : search || activeFilter !== 'all'
//                   ? 'No matching reports'
//                   : 'No reports found'}
//             </Text>

//             <Text className="mt-2 text-center text-sm leading-5 text-muted-foreground">
//               {error
//                 ? error
//                 : search || activeFilter !== 'all'
//                   ? 'Try changing your search or selecting another filter.'
//                   : 'There are currently no reports available.'}
//             </Text>

//             {error ? (
//               <Pressable
//                 onPress={() => void fetchReports()}
//                 className="mt-5 rounded-xl bg-primary px-5 py-3"
//               >
//                 <Text className="font-semibold text-white">
//                   Try Again
//                 </Text>
//               </Pressable>
//             ) : (
//               (search || activeFilter !== 'all') && (
//                 <Pressable
//                   onPress={() => {
//                     setSearch('');
//                     setActiveFilter('all');
//                   }}
//                   className="mt-5 rounded-xl bg-primary px-5 py-3"
//                 >
//                   <Text className="font-semibold text-white">
//                     Clear Filters
//                   </Text>
//                 </Pressable>
//               )
//             )}
//           </View>
//         }
//       />
//     </SafeAreaView>
//   );
// };

// export default ReportPage;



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

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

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

type Palette = {
  primary: string;
  muted: string;
  success: string;
  danger: string;
};

// -----------------------------------------------------------------------------
// Theme colors
// -----------------------------------------------------------------------------

const COLORS = {
  light: {
    primary: '#6366F1',
    muted: '#888888',
    success: '#16A34A',
    danger: '#DC2626',
  },
  dark: {
    primary: '#818CF8',
    muted: '#A3A3A3',
    success: '#4ADE80',
    danger: '#F87171',
  },
} as const;

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const isRecord = (value: unknown): value is Record<string, any> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toBoolean = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;

  if (typeof value === 'string') {
    return ['true', '1', 'yes'].includes(value.trim().toLowerCase());
  }

  return false;
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Unable to load reports. Please try again.';
};

const normalizeParameters = (value: unknown): ReportParameter[] => {
  if (!Array.isArray(value)) return [];

  return value
    .filter(isRecord)
    .map((parameter) => ({
      id: Number(parameter.id ?? 0),
      parameterId: Number(parameter.parameterId ?? 0),
      parameterName: String(
        parameter.parameterName ?? parameter.name ?? 'Unnamed parameter',
      ),
    }));
};

/**
 * Extracts reports from common API response structures.
 *
 * This function does not remove unavailable reports.
 * Every valid report returned by the API is retained.
 */
function extractReports(response: unknown): Report[] {
  const root = isRecord(response) ? response : {};
  const data = root.data;

  console.log('datd', data)

  const candidates: unknown[] = [
    Array.isArray(response) ? response : undefined,
    data,
    isRecord(data) ? data.data : undefined,
    isRecord(data) ? data.pageItems : undefined,
    isRecord(data) ? data.reports : undefined,
    root.pageItems,
    root.reports,
  ];

  const reportList = candidates.find(Array.isArray);

  if (!reportList) {
    throw new Error('Unexpected reports response format.');
  }

  return reportList
    .filter(
      (item: unknown) =>
        isRecord(item) &&
        item.id !== undefined &&
        item.id !== null,
    )
    .map((item: Record<string, any>): Report => ({
      id: item.id,
      reportName: String(
        item.reportName ?? item.name ?? 'Unnamed Report',
      ),
      reportType: String(
        item.reportType ?? item.type ?? 'General report',
      ),
      reportCategory: String(
        item.reportCategory ?? item.category ?? 'General',
      ),
      description: String(item.description ?? ''),
      coreReport: toBoolean(item.coreReport),
      useReport: toBoolean(item.useReport),
      reportParameters: normalizeParameters(item.reportParameters),
    }));
}

// -----------------------------------------------------------------------------
// Report Card
// -----------------------------------------------------------------------------

const ReportCard = memo(function ReportCard({
  item,
  colors,
  onPress,
}: {
  item: Report;
  colors: Palette;
  onPress: (report: Report) => void;
}) {
  const available = item.useReport;
  const parameterCount = item.reportParameters.length;

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.reportName}`}
      className="mb-4 rounded-2xl border border-border bg-card p-4 active:opacity-70"
    >
      {/* Report heading */}
      <View className="flex-row items-start gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <Ionicons
            name={
              item.coreReport
                ? 'shield-checkmark-outline'
                : 'document-text-outline'
            }
            size={24}
            color={colors.primary}
          />
        </View>

        <View className="flex-1">
          <Text className="text-base font-bold leading-5 text-foreground">
            {item.reportName}
          </Text>

          <Text className="mt-1 text-sm text-muted-foreground">
            {item.reportType}
          </Text>

          {!!item.reportCategory && (
            <Text className="mt-1 text-xs text-muted-foreground">
              {item.reportCategory}
            </Text>
          )}
        </View>

        <Ionicons
          name="chevron-forward-outline"
          size={22}
          color={colors.muted}
        />
      </View>

      {/* Description */}
      {!!item.description && (
        <Text
          className="mt-3 text-sm leading-5 text-muted-foreground"
          numberOfLines={2}
        >
          {item.description}
        </Text>
      )}

      {/* Core report label */}
      {item.coreReport && (
        <View className="mt-3 self-start rounded-full bg-primary/10 px-3 py-1">
          <Text className="text-xs font-semibold text-primary">
            Core Report
          </Text>
        </View>
      )}

      <View className="my-4 h-px bg-border" />

      {/* Report information */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Ionicons
            name="options-outline"
            size={16}
            color={colors.muted}
          />

          <Text className="ml-2 text-xs text-muted-foreground">
            {parameterCount}{' '}
            {parameterCount === 1 ? 'parameter' : 'parameters'}
          </Text>
        </View>

        <View className="flex-row items-center">
          <View
            className={`mr-2 h-2 w-2 rounded-full ${
              available ? 'bg-green-500' : 'bg-red-500'
            }`}
          />

          <Text
            className={`text-xs font-medium ${
              available
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-500 dark:text-red-400'
            }`}
          >
            {available ? 'Available' : 'Unavailable'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});

// -----------------------------------------------------------------------------
// Filter Button
// -----------------------------------------------------------------------------

const FilterButton = ({
  label,
  value,
  activeFilter,
  onPress,
}: {
  label: string;
  value: FilterType;
  activeFilter: FilterType;
  onPress: (value: FilterType) => void;
}) => {
  const active = activeFilter === value;

  return (
    <Pressable
      onPress={() => onPress(value)}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className={`mr-2 rounded-full border px-4 py-2 ${
        active
          ? 'border-primary bg-primary'
          : 'border-border bg-card'
      }`}
    >
      <Text
        className={`text-xs font-semibold ${
          active ? 'text-white' : 'text-muted-foreground'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
};

// -----------------------------------------------------------------------------
// Main Reports Page
// -----------------------------------------------------------------------------

const ReportPage = () => {
  const scheme = useColorScheme();
  const colors = COLORS[scheme === 'dark' ? 'dark' : 'light'];

  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  // ---------------------------------------------------------------------------
  // Fetch reports
  // ---------------------------------------------------------------------------

  const fetchReports = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const response = await getallReport();
      console.log('ressss', response)

      // Keep all valid reports, whether available or unavailable.
      const allReports = extractReports(response);

      setReports(allReports);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  // ---------------------------------------------------------------------------
  // Report counts
  // ---------------------------------------------------------------------------

  const availableCount = useMemo(
    () => reports.filter((report) => report.useReport).length,
    [reports],
  );

  const unavailableCount = useMemo(
    () => reports.filter((report) => !report.useReport).length,
    [reports],
  );

  // ---------------------------------------------------------------------------
  // Search and filtering
  // ---------------------------------------------------------------------------

  const filteredReports = useMemo(() => {
    let result = reports;

    if (activeFilter === 'available') {
      result = result.filter((report) => report.useReport);
    } else if (activeFilter === 'unavailable') {
      result = result.filter((report) => !report.useReport);
    }

    const query = searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter((report) => {
        const searchableText = [
          report.reportName,
          report.reportType,
          report.reportCategory,
          report.description,
        ]
          .join(' ')
          .toLowerCase();

        return searchableText.includes(query);
      });
    }

    return result;
  }, [reports, activeFilter, searchQuery]);

  // ---------------------------------------------------------------------------
  // Open report
  // ---------------------------------------------------------------------------

  const openReport = useCallback((report: Report) => {
    if (!report.useReport) {
      Alert.alert("Report not available")
    }

    router.push({
      pathname: '/report/[id]',
      params: {
        id: String(report.id),
      },
    });
  }, []);

  // ---------------------------------------------------------------------------
  // Render report card
  // ---------------------------------------------------------------------------

  const renderItem = useCallback(
    ({ item }: { item: Report }) => (
      <ReportCard
        item={item}
        colors={colors}
        onPress={openReport}
      />
    ),
    [colors, openReport],
  );

  // ---------------------------------------------------------------------------
  // Loading screen
  // ---------------------------------------------------------------------------

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>

        <Text className="mt-4 text-base font-semibold text-foreground">
          Loading reports
        </Text>

        <Text className="mt-1 text-sm text-muted-foreground">
          Getting your reports ready...
        </Text>
      </SafeAreaView>
    );
  }

  // ---------------------------------------------------------------------------
  // Main screen
  // ---------------------------------------------------------------------------

  return (
    <SafeAreaView className="flex-1 bg-background">
      <FlatList
        data={filteredReports}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 36,
          flexGrow: 1,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchReports(true)}
            tintColor={colors.primary}
          />
        }

        // ---------------------------------------------------------------------
        // Header
        // ---------------------------------------------------------------------

        ListHeaderComponent={
          <View>
            {/* Page title */}
            <View>
              <Text className="text-sm font-semibold uppercase tracking-widest text-primary">
                WORKSPACE
              </Text>

              <Text className="mt-2 text-3xl font-bold text-foreground">
                Reports
              </Text>

              <Text className="mt-2 text-sm leading-5 text-muted-foreground">
                Access your reports, configure parameters and view report
                results.
              </Text>
            </View>

            {/* Statistics */}
            <View className="mt-5 flex-row gap-3">
              <View className="flex-1 rounded-2xl border border-border bg-card p-4">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  <Ionicons
                    name="documents-outline"
                    size={21}
                    color={colors.primary}
                  />
                </View>

                <Text className="mt-3 text-2xl font-bold text-foreground">
                  {reports.length}
                </Text>

                <Text className="mt-1 text-xs text-muted-foreground">
                  Total reports
                </Text>
              </View>

              <View className="flex-1 rounded-2xl border border-border bg-card p-4">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-green-100 dark:bg-green-950">
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={21}
                    color={colors.success}
                  />
                </View>

                <Text className="mt-3 text-2xl font-bold text-foreground">
                  {availableCount}
                </Text>

                <Text className="mt-1 text-xs text-muted-foreground">
                  Available
                </Text>
              </View>

              <View className="flex-1 rounded-2xl border border-border bg-card p-4">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-red-100 dark:bg-red-950">
                  <Ionicons
                    name="alert-circle-outline"
                    size={21}
                    color={colors.danger}
                  />
                </View>

                <Text className="mt-3 text-2xl font-bold text-foreground">
                  {unavailableCount}
                </Text>

                <Text className="mt-1 text-xs text-muted-foreground">
                  Unavailable
                </Text>
              </View>
            </View>

            {/* Search */}
            <View className="mt-7 flex-row items-center rounded-xl border border-border bg-card px-4">
              <Ionicons
                name="search-outline"
                size={20}
                color={colors.muted}
              />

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
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={colors.muted}
                  />
                </Pressable>
              )}
            </View>

            {/* Filters */}
            <View className="mt-5">
              <Text className="mb-3 text-sm font-semibold text-foreground">
                Filter reports
              </Text>

              <View className="flex-row">
                <FilterButton
                  label={`All (${reports.length})`}
                  value="all"
                  activeFilter={activeFilter}
                  onPress={setActiveFilter}
                />

                <FilterButton
                  label={`Available (${availableCount})`}
                  value="available"
                  activeFilter={activeFilter}
                  onPress={setActiveFilter}
                />

                <FilterButton
                  label={`Unavailable (${unavailableCount})`}
                  value="unavailable"
                  activeFilter={activeFilter}
                  onPress={setActiveFilter}
                />
              </View>
            </View>

            {/* Report list heading */}
            <View className="mb-4 mt-8 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-xl font-bold text-foreground">
                  {activeFilter === 'all'
                    ? 'All Reports'
                    : activeFilter === 'available'
                      ? 'Available Reports'
                      : 'Unavailable Reports'}
                </Text>

                <Text className="mt-1 text-sm text-muted-foreground">
                  {filteredReports.length} matching{' '}
                  {filteredReports.length === 1 ? 'report' : 'reports'}
                </Text>
              </View>

              <View className="rounded-full bg-primary/10 px-3 py-2">
                <Text className="text-xs font-semibold text-primary">
                  {filteredReports.length}
                </Text>
              </View>
            </View>

            {/* Refresh error */}
            {error && reports.length > 0 && (
              <View className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
                <View className="flex-row items-center">
                  <Ionicons
                    name="alert-circle-outline"
                    size={22}
                    color={colors.danger}
                  />

                  <Text className="ml-2 flex-1 font-semibold text-red-600 dark:text-red-400">
                    Unable to refresh reports
                  </Text>
                </View>

                <Text className="mt-2 text-sm text-red-600 dark:text-red-400">
                  {error}
                </Text>
              </View>
            )}
          </View>
        }

        // ---------------------------------------------------------------------
        // Empty state
        // ---------------------------------------------------------------------

        ListEmptyComponent={
          <View className="flex-1 items-center justify-center rounded-2xl border border-dashed border-border px-6 py-12">
            <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <Ionicons
                name={
                  error
                    ? 'alert-circle-outline'
                    : searchQuery || activeFilter !== 'all'
                      ? 'search-outline'
                      : 'document-text-outline'
                }
                size={32}
                color={error ? colors.danger : colors.primary}
              />
            </View>

            <Text className="mt-4 text-lg font-bold text-foreground">
              {error
                ? 'Unable to load reports'
                : reports.length === 0
                  ? 'No reports found'
                  : 'No matching reports'}
            </Text>

            <Text className="mt-2 text-center text-sm leading-5 text-muted-foreground">
              {error ??
                (reports.length === 0
                  ? 'There are currently no reports available from the server.'
                  : 'Try changing your search or selecting another filter.')}
            </Text>

            {error && reports.length === 0 && (
              <Pressable
                onPress={() => void fetchReports()}
                className="mt-4 rounded-xl bg-primary px-5 py-3"
              >
                <Text className="font-semibold text-primary-foreground">
                  Try again
                </Text>
              </Pressable>
            )}

            {!error && reports.length > 0 && (
              <Pressable
                onPress={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="mt-4 rounded-xl bg-primary px-5 py-3"
              >
                <Text className="font-semibold text-primary-foreground">
                  Clear filters
                </Text>
              </Pressable>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default ReportPage;
