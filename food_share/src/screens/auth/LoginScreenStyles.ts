import { StyleSheet } from 'react-native';

export const LoginScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  formContainer: {
    marginTop: 32,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginTop: 8,
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: '500',
  },
  buttonContainer: {
    marginBottom: 24,
  },
  socialButtonsContainer: {
    marginTop: 16,
  },
  socialButton: {
    marginBottom: 12,
  },
  footerContainer: {
    paddingVertical: 16,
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
    fontSize: 14,
    marginHorizontal: 16,
  },
  // Development section styles
  devSection: {
    marginTop: 24,
    marginBottom: 16,
  },
  devToggleButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
  },
  devToggleText: {
    fontSize: 14,
    fontWeight: '500',
  },
  devToggleIcon: {
    fontSize: 12,
  },
  devCredentialsContainer: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  devNote: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  devNoteText: {
    fontSize: 12,
    textAlign: 'center',
  },
  devCredentialCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  devCredentialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  devCredentialInfo: {
    flex: 1,
  },
  devCredentialName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  devCredentialDesc: {
    fontSize: 12,
    marginBottom: 8,
  },
  devCredentialRole: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  devCredentialRoleText: {
    fontSize: 10,
    fontWeight: '500',
  },
  devFillButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 6,
  },
  devFillButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  devCredentialDetails: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
    paddingTop: 12,
  },
  devCredentialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  devCredentialLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  devCredentialValue: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
  // Test buttons styles
  devTestButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  devTestButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  devTestButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
}); 