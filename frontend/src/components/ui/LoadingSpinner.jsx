import './LoadingSpinner.css';

const LoadingSpinner = ({ size = 'md', message = 'Loading...' }) => {
  return (
    <div className="loading-spinner" role="status" aria-live="polite">
      <div className={`loading-spinner__ring loading-spinner__ring--${size}`} />
      {message && <p className="loading-spinner__message">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;
