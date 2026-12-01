'use client';

import React, { createContext, useContext, useId } from 'react';
import { AiOutlineInfoCircle, AiOutlineLink } from 'react-icons/ai';

export function Divider({ className = '' }) {
  return (
    <div
      className={`ant-divider ant-divider-horizontal ${className}`.trim()}
      role="separator"
    />
  );
}

export function Button({
  type = 'default',
  shape,
  size,
  className = '',
  children,
  onClick,
  disabled = false,
  htmlType = 'button',
  title,
  style,
}) {
  const classes = ['ant-btn'];
  if (type === 'primary') classes.push('ant-btn-primary');
  if (type === 'danger') classes.push('ant-btn-danger');
  if (shape === 'round') classes.push('ant-btn-round');
  if (size === 'large') classes.push('ant-btn-lg');
  if (className) classes.push(className);

  return (
    <button
      type={htmlType}
      className={classes.join(' ')}
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={style}
    >
      {children}
    </button>
  );
}

const RadioGroupContext = createContext(null);

function RadioGroup({ name, value, defaultValue, onChange, children, className = '' }) {
  const generatedName = useId();
  const [internalVal, setInternalVal] = React.useState(defaultValue);
  const currentValue = value !== undefined ? value : internalVal;

  const handleSelect = (e) => {
    if (value === undefined) {
      setInternalVal(e.target.value);
    }
    if (onChange) {
      onChange(e);
    }
  };

  return (
    <RadioGroupContext.Provider
      value={{
        name: name || generatedName,
        value: currentValue,
        onChange: handleSelect,
      }}
    >
      <div className={`ant-radio-group ${className}`.trim()}>{children}</div>
    </RadioGroupContext.Provider>
  );
}

export function Radio({
  value,
  checked,
  disabled = false,
  onChange,
  onClick,
  children,
  className = '',
}) {
  const group = useContext(RadioGroupContext);
  const isChecked = group ? group.value === value : Boolean(checked);

  const handleChange = (e) => {
    if (disabled) return;
    if (group?.onChange) group.onChange(e);
    if (onChange) onChange(e);
  };

  return (
    <label
      className={`ant-radio-wrapper ${disabled ? 'ant-radio-wrapper-disabled' : ''} ${className}`.trim()}
    >
      <input
        type="radio"
        name={group?.name}
        value={value}
        checked={isChecked}
        disabled={disabled}
        onChange={handleChange}
        onClick={onClick}
      />
      <span>{children}</span>
    </label>
  );
}

Radio.Group = RadioGroup;

function CheckboxGroup({ options = [], value = [], onChange, className = '' }) {
  const toggleOption = (optVal, isChecked) => {
    const next = isChecked
      ? Array.from(new Set([...value, optVal]))
      : value.filter((v) => v !== optVal);
    if (onChange) onChange(next);
  };

  return (
    <div className={`ant-checkbox-group ${className}`.trim()}>
      {options.map((opt) => {
        const label = typeof opt === 'object' ? opt.label : opt;
        const val = typeof opt === 'object' ? opt.value : opt;
        const disabled = typeof opt === 'object' ? Boolean(opt.disabled) : false;
        const checked = value.includes(val);
        return (
          <Checkbox
            key={String(val)}
            checked={checked}
            disabled={disabled}
            onChange={(e) => toggleOption(val, e.target.checked)}
          >
            {label}
          </Checkbox>
        );
      })}
    </div>
  );
}

export function Checkbox({
  checked = false,
  disabled = false,
  onChange,
  children,
  className = '',
}) {
  return (
    <label className={`ant-checkbox-wrapper ${className}`.trim()}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
      <span>{children}</span>
    </label>
  );
}

Checkbox.Group = CheckboxGroup;

export function Input({
  className = '',
  placeholder,
  value,
  onChange,
  onKeyDown,
  type = 'text',
  step,
  min,
  max,
  disabled = false,
  ariaLabel,
}) {
  return (
    <input
      type={type}
      step={step}
      min={min}
      max={max}
      disabled={disabled}
      aria-label={ariaLabel || placeholder}
      className={`ant-input ${className}`.trim()}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
    />
  );
}

export function InfoCircleOutlined({ onClick, title = 'More information', style }) {
  return (
    <span
      role="button"
      tabIndex={0}
      title={title}
      aria-label={title}
      className="anticon"
      style={{ cursor: 'pointer', ...style }}
      onClick={onClick}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onClick) {
          e.preventDefault();
          onClick(e);
        }
      }}
    >
      <AiOutlineInfoCircle />
    </span>
  );
}

export function LinkOutlined({ style }) {
  return (
    <span className="anticon" style={style} aria-hidden="true">
      <AiOutlineLink />
    </span>
  );
}
