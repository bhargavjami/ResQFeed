import './Select.css';

const Select = ({ label, id, error, options = [], placeholder, className = '', ...props }) => {
  const selectId = id || props.name;

  return (
    <div className={`select-group ${error ? 'select-group--error' : ''} ${className}`}>
      {label && (
        <label htmlFor={selectId} className="select-group__label">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className="select-group__field"
        aria-invalid={!!error}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <span className="select-group__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default Select;
