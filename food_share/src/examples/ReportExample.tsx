/**
 * Report Example Component
 * Shows how to use the Reports functionality
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { useReports } from '../hooks/useReports';
import { ReportType, getReportTypeOptions } from '../types/reports';

/**
 * Example 1: Report a User
 */
export const ReportUserExample: React.FC<{ userId: string }> = ({ userId }) => {
  const { reportUser, loading, error } = useReports();

  const handleReportUser = async () => {
    const report = await reportUser(
      userId,
      ReportType.HARASSMENT,
      'Inappropriate Behavior',
      'This user sent harassing messages and made inappropriate comments.',
      ['https://example.com/screenshot1.jpg'] // Optional evidence
    );

    if (report) {
      Alert.alert('Success', 'User reported successfully');
    } else {
      Alert.alert('Error', error || 'Failed to report user');
    }
  };

  return (
    <View style={styles.container}>
      <Text>Report User Example</Text>
      <Text onPress={handleReportUser}>
        {loading ? 'Reporting...' : 'Report User'}
      </Text>
    </View>
  );
};

/**
 * Example 2: Report a Donation
 */
export const ReportDonationExample: React.FC<{ donationId: string }> = ({ donationId }) => {
  const { reportDonation, loading } = useReports();

  const handleReportDonation = async () => {
    const report = await reportDonation(
      donationId,
      ReportType.FAKE_DONATION,
      'Fake Listing',
      'This donation does not exist. The food was never available.',
    );

    if (report) {
      Alert.alert('Success', 'Donation reported successfully');
    }
  };

  return (
    <View style={styles.container}>
      <Text onPress={handleReportDonation}>
        {loading ? 'Reporting...' : 'Report Donation'}
      </Text>
    </View>
  );
};

/**
 * Example 3: View My Reports
 */
export const MyReportsExample: React.FC = () => {
  const { reports, loading, getMyReports } = useReports();

  React.useEffect(() => {
    getMyReports({ page: 1, limit: 10 });
  }, []);

  if (loading) {
    return <Text>Loading reports...</Text>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>My Reports</Text>
      {reports.map(report => (
        <View key={report.id} style={styles.reportItem}>
          <Text style={styles.reportTitle}>{report.title}</Text>
          <Text style={styles.reportStatus}>Status: {report.status}</Text>
          <Text style={styles.reportType}>Type: {report.type}</Text>
          <Text style={styles.reportDate}>
            Reported: {new Date(report.createdAt).toLocaleDateString()}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
};

/**
 * Example 4: Create Report with Form
 */
export const CreateReportFormExample: React.FC<{
  targetUserId?: string;
  targetDonationId?: string;
  onSuccess?: () => void;
}> = ({ targetUserId, targetDonationId, onSuccess }) => {
  const { createReport, loading } = useReports();
  const [selectedType, setSelectedType] = useState<ReportType>(ReportType.OTHER);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const reportTypes = getReportTypeOptions();

  const handleSubmit = async () => {
    if (!title || !description) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const report = await createReport({
      reportedUserId: targetUserId,
      donationId: targetDonationId,
      type: selectedType,
      title,
      description,
    });

    if (report) {
      Alert.alert('Success', 'Report submitted successfully');
      onSuccess?.();
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Submit Report</Text>
      
      {/* Report Type Selector */}
      <View style={styles.section}>
        <Text style={styles.label}>Report Type:</Text>
        {reportTypes.map(type => (
          <Text
            key={type.value}
            style={[
              styles.typeOption,
              selectedType === type.value && styles.typeOptionSelected
            ]}
            onPress={() => setSelectedType(type.value)}
          >
            {type.label}
          </Text>
        ))}
      </View>

      {/* Title Input */}
      <View style={styles.section}>
        <Text style={styles.label}>Title:</Text>
        <Text>{title}</Text>
        {/* In real app, use TextInput */}
      </View>

      {/* Description Input */}
      <View style={styles.section}>
        <Text style={styles.label}>Description:</Text>
        <Text>{description}</Text>
        {/* In real app, use TextInput multiline */}
      </View>

      {/* Submit Button */}
      <Text
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit}
      >
        {loading ? 'Submitting...' : 'Submit Report'}
      </Text>
    </ScrollView>
  );
};

/**
 * Example 5: Using Report Types
 */
export const ReportTypesExample: React.FC = () => {
  const reportTypes = getReportTypeOptions();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Available Report Types</Text>
      {reportTypes.map(type => (
        <View key={type.value} style={styles.typeCard}>
          <Text style={styles.typeLabel}>{type.label}</Text>
          <Text style={styles.typeDescription}>{type.description}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

/**
 * Example 6: Report Stats (Admin)
 */
export const ReportStatsExample: React.FC = () => {
  const { stats, loading, getReportStats } = useReports();

  React.useEffect(() => {
    getReportStats();
  }, []);

  if (loading) {
    return <Text>Loading stats...</Text>;
  }

  if (!stats) {
    return <Text>No stats available</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Report Statistics</Text>
      <Text>Total Reports: {stats.totalReports}</Text>
      <Text>Pending: {stats.pendingReports}</Text>
      <Text>Under Review: {stats.underReviewReports}</Text>
      <Text>Resolved: {stats.resolvedReports}</Text>
      <Text>Dismissed: {stats.dismissedReports}</Text>
      <Text>Avg Resolution Time: {stats.averageResolutionTime} hours</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  reportItem: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  reportStatus: {
    fontSize: 14,
    color: '#666',
  },
  reportType: {
    fontSize: 14,
    color: '#666',
  },
  reportDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  typeOption: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 8,
  },
  typeOptionSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#E3F2FF',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    textAlign: 'center',
    color: 'white',
    fontWeight: '600',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  typeCard: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12,
  },
  typeLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  typeDescription: {
    fontSize: 14,
    color: '#666',
  },
});



