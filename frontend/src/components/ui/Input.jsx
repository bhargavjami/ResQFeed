import './Input.css';

const Input = ({
  label,
  id,
  type = 'text',
  error,
  hint,
  className = '',
  ...props
}) => {
  const inputId = id || props.name;

  return (
    <div className={`input-group ${error ? 'input-group--error' : ''} ${className}`}>
      {label && (
        <label htmlFor={inputId} className="input-group__label">
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        className="input-group__field"
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        {...props}
      />
      {error && (
        <span id={`${inputId}-error`} className="input-group__error" role="alert">
          {error}
        </span>
      )}
      {hint && !error && (
        <span id={`${inputId}-hint`} className="input-group__hint">
          {hint}
        </span>
      )}
    </div>
  );
};

export default Input;
