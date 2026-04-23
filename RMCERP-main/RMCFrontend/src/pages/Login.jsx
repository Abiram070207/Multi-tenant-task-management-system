import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Formik, Form, Field } from 'formik';
import rmcLogo from '../assets/rmc_logo.png';
import rmcLogoWhite from '../assets/rmc_logo_white.png';
import MedicalIllustration from '../components/MedicalIllustration';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    navigate('/dashboard');
    return null;
  }

  const handleSubmit = async (values, { setSubmitting }) => {
    setLoading(true);
    const result = await login(values.username, values.password);
    setLoading(false);
    setSubmitting(false);
    
    if (result.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card-container">
        {/* Left Side: Illustration & Branding */}
        <div className="login-side-image">
          <div className="text-center z-1">
            <img src={rmcLogoWhite} alt="RMC Logo" className="img-fluid mb-4" style={{ maxHeight: '120px' }} />
            <h2 className="fw-bold mb-4">Hospital Management Redefined</h2>
            <div style={{ maxWidth: '400px', margin: '0 auto' }}>
              <MedicalIllustration />
            </div>
            <p className="mt-4 opacity-75">Streamlining healthcare operations with precision and care.</p>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="login-form-side">
          <div className="mb-5 text-center d-lg-none">
             <img src={rmcLogo} alt="RMC Logo" className="img-fluid" style={{ maxHeight: '80px' }} />
          </div>
          
          <div className="mb-4">
            <h3 className="fw-bold text-dark">Welcome Back</h3>
            <p className="text-muted">Please enter your credentials to access the ERP</p>
          </div>
          
          <Formik
            initialValues={{ username: '', password: '' }}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form>
                <div className="mb-3">
                  <label className="form-label">Username</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-person text-muted"></i>
                    </span>
                    <Field
                      type="text"
                      name="username"
                      className="form-control border-start-0 bg-light"
                      placeholder="Enter your username"
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label">Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-lock text-muted"></i>
                    </span>
                    <Field
                      type="password"
                      name="password"
                      className="form-control border-start-0 bg-light"
                      placeholder="Enter your password"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 mb-4 shadow-sm"
                  disabled={loading || isSubmitting}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Authenticating...
                    </>
                  ) : (
                    <>
                      Login to Portal
                      <i className="bi bi-arrow-right ms-2"></i>
                    </>
                  )}
                </button>

                <div className="p-3 bg-light rounded-3 text-center">
                  <span className="text-muted small d-block mb-1">Demo Credentials</span>
                  <code className="fw-bold text-primary">admin / password</code>
                </div>
              </Form>
            )}
          </Formik>

          <div className="mt-auto pt-4 text-center">
            <p className="text-muted small mb-0">&copy; {new Date().getFullYear()} RMC Hospital. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
