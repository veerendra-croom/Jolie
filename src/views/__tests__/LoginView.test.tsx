import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LoginView } from '../LoginView';
import { AuthContext } from '../../services/authService';

// Mock Auth Context
const mockAuth = {
  user: null,
  profile: null,
  loading: false,
  signInWithGoogle: vi.fn(),
  signInWithEmail: vi.fn(),
  signUpWithEmail: vi.fn(),
  signOut: vi.fn(),
  updateProfile: vi.fn(),
};

describe('LoginView', () => {
  it('renders Sign In mode initially when role is null', () => {
    render(
      <AuthContext.Provider value={mockAuth as any}>
        <LoginView role={null} onBack={() => {}} />
      </AuthContext.Provider>
    );
    
    expect(screen.getByText(/Sign In to Your Journey/i)).toBeInTheDocument();
    expect(screen.getByText(/New to Jolie\?/i)).toBeInTheDocument();
  });

  it('renders Sign Up mode when role is provided', () => {
    render(
      <AuthContext.Provider value={mockAuth as any}>
        <LoginView role="traveler" onBack={() => {}} />
      </AuthContext.Provider>
    );
    
    expect(screen.getByText(/Create Account/i)).toBeInTheDocument();
    expect(screen.getByText(/Already part of Jolie\?/i)).toBeInTheDocument();
  });

  it('calls onSwitchMode when "Create Account" is clicked in Sign In mode', () => {
    const onSwitchMode = vi.fn();
    render(
      <AuthContext.Provider value={mockAuth as any}>
        <LoginView role={null} onBack={() => {}} onSwitchMode={onSwitchMode} />
      </AuthContext.Provider>
    );
    
    const switchBtn = screen.getByText(/Create Account/i);
    fireEvent.click(switchBtn);
    
    expect(onSwitchMode).toHaveBeenCalledWith(true);
  });

  it('calls onSwitchMode when "Sign In" is clicked in Sign Up mode', () => {
    const onSwitchMode = vi.fn();
    render(
      <AuthContext.Provider value={mockAuth as any}>
        <LoginView role="guide" onBack={() => {}} onSwitchMode={onSwitchMode} />
      </AuthContext.Provider>
    );
    
    const switchBtn = screen.getByText(/Sign In/i);
    fireEvent.click(switchBtn);
    
    expect(onSwitchMode).toHaveBeenCalledWith(false);
  });
});
