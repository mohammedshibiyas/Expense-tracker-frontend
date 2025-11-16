import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../../../redux/slice/auth';
import './Login.scss';

const Login = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { loading, error, isAuthenticated } = useSelector((state) => state.auth);
    
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false
    });

    // Redirect to dashboard if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard');
        }
    }, [isAuthenticated, navigate]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
        // Clear errors when user starts typing
        if (error) dispatch(clearError());
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const result = await dispatch(loginUser({
            email: formData.email,
            password: formData.password,
            rememberMe: formData.rememberMe
        }));

        // If login is successful, navigate to dashboard
        if (loginUser.fulfilled.match(result)) {
            console.log('Login successful:', result.payload);
            navigate('/dashboard');
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="logo-section">
                    <img src="/Finance Logo.png" alt="Thara-logo" />
                </div>

                <div className="form-section">
                    <h2 className="form-title">Login Here</h2>
                    <p className='welcome-details'>
                        Welcome back! Please enter your details.
                    </p>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="input-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your Email"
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
                                placeholder="Enter your password"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="remember-me">
                            <div className='remeber-check'>
                                <input
                                    type="checkbox"
                                    id="rememberMe"
                                    name="rememberMe"
                                    checked={formData.rememberMe}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                                <label htmlFor="rememberMe">Remember me for 30 days</label>
                            </div>

                            <button
                                type="button"
                                className="forgot-password"
                                disabled={loading}
                                // onClick={handleForgotPassword}
                            >
                                Forgot password?
                            </button>
                        </div>

                        <button 
                            type="submit" 
                            className="login-button"
                            disabled={loading}
                            style={{
                                opacity: loading ? 0.7 : 1,
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {loading ? 'Signing In...' : 'Sign In'}
                        </button>

                        <div className="signup-link">
                            Don't have an account? 
                            <button
                                type="button"
                                className="link-button"
                                onClick={() => navigate('/')}
                                disabled={loading}
                            >
                                Sign Up
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;