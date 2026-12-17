import { useState } from 'react';
import Icon from './Icon';

// Password field with an eye button that toggles between hidden and visible text.
export default function PasswordInput({ className = '', ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <span className={`password-field ${className}`.trim()}>
      <input {...props} type={visible ? 'text' : 'password'} />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
        aria-pressed={visible}
        title={visible ? 'Sembunyikan password' : 'Tampilkan password'}
      >
        <Icon name={visible ? 'eyeOff' : 'eye'} size={19} />
      </button>
    </span>
  );
}
