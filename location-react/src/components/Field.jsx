import React from 'react';

export default function Field({ label, name, children, className = '', ...props }) {
  return <div className={`field ${className}`}><label htmlFor={name}>{label}</label>{children || <input className="form-control" id={name} name={name} {...props} />}</div>;
}
