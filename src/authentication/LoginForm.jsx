import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

const LoginForm = () => {
  const navigate = useNavigate();
  
 
  const [showPwd, setShowPwd] = useState(false);
  const initialValues = {
    email: '',
    password: '',
    remember: false,
  };

  const validationSchema = Yup.object({
    email: Yup.string().email('Invalid email address').required('Required'),
    password: Yup.string().required('Required'),
  });

  return (
    <section className="card" >
      <h3>Login to your account</h3>
      <p className="lead">Welcome back! Let’s pick up where you left off.</p>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={
            (values) => {
               fetch('https://jsonplaceholder.typicode.com/users',{method:"POST",body:JSON.stringify(values)})
               .then(response => response.json())
               .then(json => console.log(json));
                
            }
        }
      >
        {() => (
          <Form noValidate>
            {/* Email */}
            <div className="field">
              <label className="label" htmlFor="email">Email</label>
              <div className="control">
                <span className="icon-left" aria-hidden>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M4 6h16v12H4z" /><path d="M22 6L12 13 2 6" />
                  </svg>
                </span>
                <Field
                  id="email"
                  name="email"
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <ErrorMessage name="email" component="div" className="error" />
            </div>

            {/* Password */}
            <div className="field">
              <label className="label" htmlFor="password">Password</label>
              <div className="control">
                <span className="icon-left" aria-hidden>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                </span>
                <Field
                  id="password"
                  name="password"
                  className="input"
                  type={showPwd ? "text" : "password"}
                  placeholder="Enter your password"
                  aria-describedby="password-visibility"
                  autoComplete="current-password"
                  required
                />
                <span
                  className="icon-right"
                  onClick={() => setShowPwd(v => !v)}
                  role="button"
                  aria-label={showPwd ? "Hide password" : "Show password"}
                  id="password-visibility"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setShowPwd(v => !v); }}
                >
                  {showPwd ? "eyeoff": "eyeopen"}
                </span>
              </div>
              <ErrorMessage name="password" component="div" className="error" />
            </div>

            {/* Remember + Forgot */}
            <div className="row-between">
              <label className="remember">
                <Field type="checkbox" name="remember" className="cb" />
                <span>Remember me</span>
              </label>
              <Link to="/reset-password" className="forgot">Forgot password</Link>
            </div>

            <button className="btn" type="submit">Sign In</button>

            <p className="divider">Or</p>

            <button
              type="button"
              onClick={() => navigate("/LoginWithOTP")}
              className="btn"
            >
              Log in with OTP
            </button>

            <p className="divider" style={{ marginTop: 12 }}>
              New to Stayway? <Link to="/register" className="link">Create an account</Link>
            </p>
          </Form>
        )}
      </Formik>
    </section>
  );
};

export default LoginForm;