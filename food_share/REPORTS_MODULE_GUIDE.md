# 📋 Reports Module Guide

Complete guide for using the Reports functionality in FoodShare React Native App.

---

## 📁 Files Created

```
food_share/src/
├── types/
│   └── reports.ts                  # TypeScript types & enums
├── services/
│   └── reportsService.ts           # API service layer
├── hooks/
│   └── useReports.ts               # React hook for reports
├── config/
│   └── endpoints.ts                # (Updated) Added REPORTS endpoints
└── examples/
    └── ReportExample.tsx           # Usage examples
```

---

## 🎯 Features Implemented

### ✅ Core Features:
- ✅ Create reports (user, donation, claim)
- ✅ View my reports
- ✅ View all reports (admin)
- ✅ Update report status (admin)
- ✅ Report statistics (admin)
- ✅ Report trends (admin)
- ✅ Filter reports by type/status
- ✅ Bulk update reports (admin)

### 📊 Report Types:
- `INAPPROPRIATE_CONTENT` - Content violating guidelines
- `FAKE_DONATION` - Fake or misleading donations
- `NO_SHOW` - User didn't show up
- `POOR_QUALITY` - Poor food quality
- `SAFETY_CONCERN` - Safety/health concerns
- `SPAM` - Spam content
- `HARASSMENT` - Abusive behavior
- `OTHER` - Other issues

### 🔄 Report Statuses:
- `PENDING` - Newly created
- `UNDER_REVIEW` - Being reviewed
- `RESOLVED` - Issue resolved
- `DISMISSED` - Report dismissed

---

## 🚀 Quick Start

### 1. Report a User

```typescript
import { useReports } from '../hooks/useReports';
import { ReportType } from '../types/reports';

const MyComponent = ({ userId }) => {
  const { reportUser, loading } = useReports();

  const handleReport = async () => {
    const report = await reportUser(
      userId,
      ReportType.HARASSMENT,
      'Inappropriate Behavior',
      'User sent harassing messages',
      ['https://example.com/evidence.jpg'] // Optional evidence
    );

    if (report) {
      Alert.alert('Success', 'User reported successfully');
    }
  };

  return (
    <TouchableOpacity onPress={handleReport} disabled={loading}>
      <Text>{loading ? 'Reporting...' : 'Report User'}</Text>
    </TouchableOpacity>
  );
};
```

### 2. Report a Donation

```typescript
const { reportDonation, loading } = useReports();

const handleReportDonation = async () => {
  const report = await reportDonation(
    donationId,
    ReportType.FAKE_DONATION,
    'Fake Listing',
    'This donation does not exist'
  );

  if (report) {
    Alert.alert('Success', 'Donation reported');
  }
};
```

### 3. View My Reports

```typescript
const { reports, loading, getMyReports } = useReports();

useEffect(() => {
  getMyReports({ page: 1, limit: 10 });
}, []);

return (
  <FlatList
    data={reports}
    renderItem={({ item }) => (
      <View>
        <Text>{item.title}</Text>
        <Text>Status: {item.status}</Text>
      </View>
    )}
  />
);
```

### 4. Create Report with Form

```typescript
const { createReport, loading } = useReports();
const [type, setType] = useState(ReportType.OTHER);
const [title, setTitle] = useState('');
const [description, setDescription] = useState('');

const handleSubmit = async () => {
  const report = await createReport({
    reportedUserId: userId, // or donationId, or claimId
    type,
    title,
    description,
  });

  if (report) {
    navigation.goBack();
  }
};
```

---

## 📖 Complete API Reference

### useReports Hook

```typescript
const {
  // State
  reports,           // Report[]
  currentReport,     // Report | null
  stats,             // ReportStats | null
  trends,            // ReportTrends | null
  loading,           // boolean
  error,             // string | null
  total,             // number
  page,              // number
  totalPages,        // number
  hasNextPage,       // boolean
  hasPrevPage,       // boolean

  // Methods
  createReport,      // (data) => Promise<Report | null>
  getMyReports,      // (filters?) => Promise<void>
  getReports,        // (filters?) => Promise<void>
  getReportById,     // (id) => Promise<Report | null>
  updateReportStatus,// (id, data) => Promise<Report | null>
  getReportStats,    // () => Promise<void>
  getReportTrends,   // (days?) => Promise<void>
  getReportsByType,  // (type, filters?) => Promise<void>
  bulkUpdateReports, // (ids, status, resolution?) => Promise<boolean>
  reportUser,        // (userId, type, title, desc, evidence?) => Promise<Report | null>
  reportDonation,    // (donationId, type, title, desc, evidence?) => Promise<Report | null>
  reportClaim,       // (claimId, type, title, desc, evidence?) => Promise<Report | null>
  clearError,        // () => void
  resetState,        // () => void
} = useReports();
```

### reportsService Methods

```typescript
import reportsService from '../services/reportsService';

// Create report
await reportsService.createReport(reportData);

// Get my reports
await reportsService.getMyReports(filters);

// Get all reports (admin)
await reportsService.getReports(filters);

// Get report by ID
await reportsService.getReportById(reportId);

// Update report status (admin)
await reportsService.updateReportStatus(reportId, { status, resolution });

// Get stats (admin)
await reportsService.getReportStats();

// Get trends (admin)
await reportsService.getReportTrends(days);

// Get by type (admin)
await reportsService.getReportsByType(type, filters);

// Bulk update (admin)
await reportsService.bulkUpdateReports(reportIds, status, resolution);

// Quick methods
await reportsService.reportUser(userId, type, title, desc, evidence);
await reportsService.reportDonation(donationId, type, title, desc, evidence);
await reportsService.reportClaim(claimId, type, title, desc, evidence);
```

---

## 🎨 UI Components Examples

### Report Button Component

```typescript
interface ReportButtonProps {
  targetType: 'user' | 'donation' | 'claim';
  targetId: string;
  onSuccess?: () => void;
}

export const ReportButton: React.FC<ReportButtonProps> = ({
  targetType,
  targetId,
  onSuccess,
}) => {
  const navigation = useNavigation();

  const handlePress = () => {
    navigation.navigate('CreateReport', {
      targetType,
      targetId,
      onSuccess,
    });
  };

  return (
    <TouchableOpacity onPress={handlePress} style={styles.button}>
      <MaterialCommunityIcons name="flag-outline" size={20} />
      <Text>Report</Text>
    </TouchableOpacity>
  );
};
```

### Report Type Picker

```typescript
import { getReportTypeOptions } from '../types/reports';

export const ReportTypePicker = ({ value, onChange }) => {
  const options = getReportTypeOptions();

  return (
    <View>
      {options.map(option => (
        <TouchableOpacity
          key={option.value}
          onPress={() => onChange(option.value)}
          style={[
            styles.option,
            value === option.value && styles.selected
          ]}
        >
          <Text style={styles.label}>{option.label}</Text>
          <Text style={styles.description}>{option.description}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};
```

### Report Status Badge

```typescript
import { ReportStatus, ReportStatusLabels } from '../types/reports';

export const ReportStatusBadge: React.FC<{ status: ReportStatus }> = ({ status }) => {
  const colors = {
    PENDING: '#FFA500',
    UNDER_REVIEW: '#007AFF',
    RESOLVED: '#28A745',
    DISMISSED: '#6C757D',
  };

  return (
    <View style={[styles.badge, { backgroundColor: colors[status] }]}>
      <Text style={styles.badgeText}>
        {ReportStatusLabels[status]}
      </Text>
    </View>
  );
};
```

---

## 🔐 Security & Permissions

### User Permissions:
- ✅ Create reports
- ✅ View own reports
- ❌ View all reports (admin only)
- ❌ Update report status (admin only)
- ❌ View statistics (admin only)

### Backend Validation:
- User must be authenticated
- Can't report yourself
- Must provide valid report type
- Title and description required
- Evidence URLs validated
- Rate limiting applied

---

## 🧪 Testing

### Test Report Creation

```typescript
import reportsService from '../services/reportsService';
import { ReportType } from '../types/reports';

// Test in your development environment
const testReport = async () => {
  try {
    const report = await reportsService.reportUser(
      'user-id-to-report',
      ReportType.SPAM,
      'Test Report',
      'This is a test report for development'
    );
    
    console.log('Report created:', report);
  } catch (error) {
    console.error('Report failed:', error);
  }
};
```

---

## 📱 Screen Integration Examples

### Add to Donation Detail Screen

```typescript
// In DonationDetailScreen.tsx
import { ReportButton } from '../components/reports/ReportButton';

<View style={styles.actions}>
  {/* ... other buttons ... */}
  <ReportButton
    targetType="donation"
    targetId={donation.id}
    onSuccess={() => Alert.alert('Success', 'Donation reported')}
  />
</View>
```

### Add to User Profile Screen

```typescript
// In UserProfileScreen.tsx
<ReportButton
  targetType="user"
  targetId={user.id}
  onSuccess={() => navigation.goBack()}
/>
```

### Create Report Screen

```typescript
// screens/reports/CreateReportScreen.tsx
import { useReports } from '../../hooks/useReports';
import { getReportTypeOptions } from '../../types/reports';

export const CreateReportScreen = ({ route, navigation }) => {
  const { targetType, targetId } = route.params;
  const { createReport, loading } = useReports();
  
  // ... form implementation ...
  
  const handleSubmit = async () => {
    const report = await createReport({
      [targetType === 'user' ? 'reportedUserId' : `${targetType}Id`]: targetId,
      type: selectedType,
      title,
      description,
      evidence,
    });
    
    if (report) {
      navigation.goBack();
    }
  };
  
  return (
    // ... form UI ...
  );
};
```

---

## 🐛 Troubleshooting

### Common Issues:

1. **"Failed to create report"**
   - Check authentication token
   - Verify target ID exists
   - Check required fields (type, title, description)

2. **"Permission denied"**
   - Admin endpoints require admin role
   - Check user authentication

3. **TypeScript errors**
   - Ensure you import types from `'../types/reports'`
   - Check enum values match backend

---

## 🎉 Success!

Reports module is now fully integrated! Users can now:
- ✅ Report inappropriate users
- ✅ Report fake donations
- ✅ Report no-shows and poor quality
- ✅ Track their report submissions
- ✅ View report status updates

---

## 📚 Additional Resources

- See `food_share/src/examples/ReportExample.tsx` for more examples
- Check backend API docs at `/server/api-docs/REPORTS.md`
- Review Prisma schema for report model structure

---

**Status:** ✅ **FULLY IMPLEMENTED**  
**Date:** October 20, 2025


