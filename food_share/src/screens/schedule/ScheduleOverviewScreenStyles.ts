import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },

  // Summary Card
  summaryCard: {
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#E8F5E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  summaryTextContainer: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  summarySubtitle: {
    fontSize: 13,
    fontWeight: '400',
  },
  summaryBadge: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  summaryBadgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
  },

  // Statistics Grid
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },

  // Section Titles
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    letterSpacing: -0.3,
  },

  // Categories Section
  categoriesSection: {
    marginBottom: 24,
  },
  categoriesGrid: {
    gap: 10,
  },

  // Recent Activity Section
  recentSection: {
    marginBottom: 16,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  viewAllButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
  recentList: {
    gap: 6,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  recentItemIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  recentItemContent: {
    flex: 1,
  },
  recentItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 1,
    letterSpacing: -0.1,
  },
  recentItemSubtitle: {
    fontSize: 11,
    fontWeight: '400',
    opacity: 0.8,
  },
  recentItemTime: {
    alignItems: 'flex-end',
  },
  recentTimeText: {
    fontSize: 11,
    fontWeight: '500',
  },
});

export default styles;
