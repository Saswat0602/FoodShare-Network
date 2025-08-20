import React, { useState, useEffect } from 'react';
import { useAuthWeb } from '../hooks/useAuthWeb';
import { LoginCredentials, RegisterData } from '../types/auth';

// Example component demonstrating proper usage of the reorganized architecture
export const AuthExample: React.FC = () => {
  const {
    // State from Redux
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    
    // Auth actions
    login,
    register,
    logout,
    refreshAuthToken,
    forgotPassword,
    resetPassword,
    verifyOTP,
    googleLogin,
    restoreAuth,
    
    // User actions
    getCurrentUser,
    updateProfile,
    getUserAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    getAvailableRoles,
    changeRole,
    
    // Utility actions
    clearError,
  } = useAuthWeb();

  const [loginForm, setLoginForm] = useState<LoginCredentials>({
    email: '',
    password: '',
  });

  const [registerForm, setRegisterForm] = useState<RegisterData>({
    email: '',
    password: '',
    role: 'DONOR',
    userType: 'INDIVIDUAL',
    profile: {
      firstName: '',
      lastName: '',
    },
    address: {
      type: 'home',
      street: '',
      city: '',
      state: '',
      country: '',
      postalCode: '',
      latitude: 0,
      longitude: 0,
    },
  });

  // Restore auth state on component mount
  useEffect(() => {
    restoreAuth();
  }, [restoreAuth]);

  // Handle login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await login(loginForm);
      console.log('Login result:', result);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  // Handle register
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await register(registerForm);
      console.log('Registration result:', result);
    } catch (error) {
      console.error('Registration error:', error);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
      console.log('Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Example of user profile operations
  const handleUpdateProfile = async () => {
    if (!user) return;
    
    try {
      const updatedProfile = await updateProfile({
        profile: {
          ...user.profile,
          bio: 'Updated bio from example',
        },
      });
      console.log('Profile updated:', updatedProfile);
    } catch (error) {
      console.error('Update profile error:', error);
    }
  };

  // Example of address operations
  const handleAddAddress = async () => {
    try {
      const newAddress = await addAddress({
        type: 'work',
        street: '123 Work St',
        city: 'Work City',
        state: 'WS',
        country: 'US',
        postalCode: '12345',
        latitude: 40.7128,
        longitude: -74.0060,
        isDefault: false,
      });
      console.log('Address added:', newAddress);
    } catch (error) {
      console.error('Add address error:', error);
    }
  };

  // Example of role operations
  const handleChangeRole = async () => {
    try {
      const result = await changeRole({
        newRole: 'RECIPIENT',
        reason: 'Want to receive donations',
        updateCapabilities: true,
      });
      console.log('Role changed:', result);
    } catch (error) {
      console.error('Change role error:', error);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="auth-example">
      <h1>Auth Architecture Example</h1>
      
      {error && (
        <div className="error">
          Error: {error}
          <button onClick={clearError}>Clear Error</button>
        </div>
      )}

      {!isAuthenticated ? (
        <div className="auth-forms">
          {/* Login Form */}
          <form onSubmit={handleLogin}>
            <h2>Login</h2>
            <input
              type="email"
              placeholder="Email"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
            />
            <button type="submit">Login</button>
          </form>

          {/* Register Form */}
          <form onSubmit={handleRegister}>
            <h2>Register</h2>
            <input
              type="email"
              placeholder="Email"
              value={registerForm.email}
              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              value={registerForm.password}
              onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
            />
            <input
              type="text"
              placeholder="First Name"
              value={registerForm.profile.firstName}
              onChange={(e) => setRegisterForm({
                ...registerForm,
                profile: { ...registerForm.profile, firstName: e.target.value }
              })}
            />
            <input
              type="text"
              placeholder="Last Name"
              value={registerForm.profile.lastName}
              onChange={(e) => setRegisterForm({
                ...registerForm,
                profile: { ...registerForm.profile, lastName: e.target.value }
              })}
            />
            <button type="submit">Register</button>
          </form>
        </div>
      ) : (
        <div className="user-dashboard">
          <h2>Welcome, {user?.profile?.firstName || user?.email}!</h2>
          <p>Role: {user?.role}</p>
          <p>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</p>
          
          <div className="actions">
            <button onClick={handleUpdateProfile}>Update Profile</button>
            <button onClick={handleAddAddress}>Add Address</button>
            <button onClick={handleChangeRole}>Change Role</button>
            <button onClick={handleLogout}>Logout</button>
          </div>

          {/* User Info */}
          <div className="user-info">
            <h3>User Information</h3>
            <pre>{JSON.stringify(user, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthExample;
