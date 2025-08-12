import { StyleSheet } from 'react-native';

export const LoginScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  formContainer: {
    marginTop: 32,
  },
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginTop: 8,
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: '500',
  },
  buttonContainer: {
    marginTop: 8,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
  },
  socialButtonsContainer: {
    marginTop: 16,
  },
  socialButton: {
    marginBottom: 12,
  },
  footerContainer: {
    marginTop: 'auto',
    paddingBottom: 16,
  },
  // Development Credentials Styles
  devSection: {
    marginTop: 16,
  },
  devToggleButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    marginBottom: 16,
  },
  devToggleText: {
    fontSize: 14,
    fontWeight: '500',
  },
  devToggleIcon: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  devCredentialsContainer: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 16,
  },
  devNote: {
    padding: 8,
    borderRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
    marginBottom: 12,
  },
  devNoteText: {
    fontSize: 12,
    fontWeight: '500',
  },
  devCredentialCard: {
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 8,
  },
  devCredentialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  devCredentialInfo: {
    flex: 1,
    marginRight: 12,
  },
  devCredentialName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  devCredentialDesc: {
    fontSize: 12,
    marginBottom: 4,
  },
  devCredentialRole: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  devCredentialRoleText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  devFillButton: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  devFillButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  devCredentialDetails: {
    gap: 4,
  },
  devCredentialRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  devCredentialLabel: {
    fontSize: 11,
    marginRight: 4,
    minWidth: 60,
  },
  devCredentialValue: {
    fontSize: 11,
    fontFamily: 'monospace',
    flex: 1,
  },
}); 