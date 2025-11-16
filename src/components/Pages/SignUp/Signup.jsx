import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signupUser, clearError, clearSignupSuccess } from '../../../redux/slice/auth';
import './Signup.scss';

const Signup = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { loading, error, signupSuccess } = useSelector((state) => state.auth);
    
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        agreeToTerms: false
    });
    
    const [localError, setLocalError] = useState('');

    // Redirect to login after successful signup
    useEffect(() => {
        if (signupSuccess) {
            // Optional: Show success message
            setTimeout(() => {
                dispatch(clearSignupSuccess());
                navigate('/login');
            }, 1500);
        }
    }, [signupSuccess, navigate, dispatch]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
        // Clear errors when user starts typing
        if (error) dispatch(clearError());
        if (localError) setLocalError('');
    };

    const validateForm = () => {
        if (!formData.name.trim()) {
            setLocalError('Name is required');
            return false;
        }
        if (!formData.email.trim()) {
            setLocalError('Email is required');
            return false;
        }
        if (formData.password.length < 6) {
            setLocalError('Password must be at least 6 characters');
            return false;
        }
        if (formData.password !== formData.confirmPassword) {
            setLocalError('Passwords do not match');
            return false;
        }
        if (!formData.agreeToTerms) {
            setLocalError('You must agree to the terms and conditions');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        const result = await dispatch(signupUser({
            name: formData.name,
            email: formData.email,
            password: formData.password
        }));

        // Log the result for debugging
        if (signupUser.fulfilled.match(result)) {
            console.log('Signup successful:', result.payload);
        }
    };

    const displayError = localError || error;

    return (
        <div className="signup-container">
            <div className="signup-card">
                <div className="logo-section">
                    <img src="/Finance Logo.png" alt="Thara-logo" />
                </div>

                <div className="form-section">
                    <h2 className="form-title">Create Account</h2>
                    <p className='welcome-details'>
                        Join us today! Please fill in your details.
                    </p>

                    {displayError && (
                        <div className="error-message">
                            {displayError}
                        </div>
                    )}

                    {signupSuccess && (
                        <div className="success-message">
                            Account created successfully! Redirecting to login...
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="signup-form">
                        <div className="input-group">
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Create a password"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm your password"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="terms-check">
                            <input
                                type="checkbox"
                                id="agreeToTerms"
                                name="agreeToTerms"
                                checked={formData.agreeToTerms}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            <label htmlFor="agreeToTerms">
                                I agree to the <span className="terms-link">Terms and Conditions</span>
                            </label>
                        </div>

                        <button 
                            type="submit" 
                            className="signup-button"
                            disabled={loading}
                            style={{
                                opacity: loading ? 0.7 : 1,
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {loading ? 'Creating Account...' : 'Sign Up'}
                        </button>

                        <div className="login-link">
                            Already have an account? 
                            <button
                                type="button"
                                className="link-button"
                                onClick={() => navigate('/login')}
                                disabled={loading}
                            >
                                Log In
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Signup;