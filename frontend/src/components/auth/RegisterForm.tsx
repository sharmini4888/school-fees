import { useState, FormEvent } from 'react';
import { AnimatedInput } from '../ui/AnimatedInput';
import { GradientButton } from '../ui/GradientButton';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

type UserRole = 'parent' | 'admin';

export function RegisterForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('parent');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const validateForm = (): boolean => {
    if (!email || !password || !fullName) {
      setError('Please fill in all required fields.');
      return false;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return false;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Register the user
      await authService.register({
        email,
        password,
        full_name: fullName,
        role,
      });

      // Auto-login after successful registration
      await login({ username: email, password });

      // Redirect based on role
      navigate(role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (err: unknown) {
      console.error('Registration error:', err);

      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response?: { data?: { detail?: string } } };
        const detail = axiosError.response?.data?.detail;
        setError(detail || 'Registration failed. Please try again.');
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm"
        >
          {error}
        </motion.div>
      )}

      <AnimatedInput
        type="text"
        label="Full Name"
        placeholder="Enter your full name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
        autoComplete="name"
        disabled={isLoading}
      />

      <AnimatedInput
        type="email"
        label="Email Address"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
        disabled={isLoading}
      />

      <AnimatedInput
        type="password"
        label="Password"
        placeholder="At least 8 characters"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="new-password"
        disabled={isLoading}
      />

      <AnimatedInput
        type="password"
        label="Confirm Password"
        placeholder="Re-enter your password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        autoComplete="new-password"
        disabled={isLoading}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          I am a
        </label>
        <div className="grid grid-cols-2 gap-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setRole('parent')}
            disabled={isLoading}
            className={`p-4 rounded-xl border-2 transition-all ${
              role === 'parent'
                ? 'border-purple-500 bg-purple-50 text-purple-700'
                : 'border-gray-200 hover:border-purple-300'
            }`}
          >
            <div className="font-semibold">Parent</div>
            <div className="text-xs text-gray-600 mt-1">View my children's fees</div>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setRole('admin')}
            disabled={isLoading}
            className={`p-4 rounded-xl border-2 transition-all ${
              role === 'admin'
                ? 'border-purple-500 bg-purple-50 text-purple-700'
                : 'border-gray-200 hover:border-purple-300'
            }`}
          >
            <div className="font-semibold">Administrator</div>
            <div className="text-xs text-gray-600 mt-1">Manage school fees</div>
          </motion.button>
        </div>
      </div>

      <div className="flex items-start">
        <input
          type="checkbox"
          required
          disabled={isLoading}
          className="w-4 h-4 mt-1 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
        />
        <span className="ml-2 text-sm text-gray-600">
          I agree to the{' '}
          <a href="#" className="text-purple-600 hover:text-purple-500">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="text-purple-600 hover:text-purple-500">
            Privacy Policy
          </a>
        </span>
      </div>

      <GradientButton
        type="submit"
        className="w-full"
        isLoading={isLoading}
        disabled={isLoading}
      >
        Create Account
      </GradientButton>

      <div className="text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-purple-600 hover:text-purple-500 transition-colors"
        >
          Sign in
        </Link>
      </div>
    </motion.form>
  );
}
