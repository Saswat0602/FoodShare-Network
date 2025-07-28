import { StyleSheet } from 'react-native';

export const RegisterScreenStyles = StyleSheet.create({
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
  roleSelectionContainer: {
    marginBottom: 24,
  },
  roleSelectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  roleOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roleOption: {
    flex: 1,
    marginHorizontal: 4,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 16,
    marginBottom: 24,
  },
  termsCheckbox: {
    marginRight: 12,
    marginTop: 2,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  termsLink: {
    fontWeight: '600',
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
}); 