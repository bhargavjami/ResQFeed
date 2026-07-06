import './Card.css';

const Card = ({ children, className = '', glass = false, hover = false, ...props }) => {
  return (
    <div
      className={`card ${glass ? 'card--glass' : ''} ${hover ? 'card--hover' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
