import styles from './Input.module.css'

function Input({
  label,
  error,
  required = false,
  helperText,
  inputClassName,
  ...props
}) {
  return (
    <div className={styles.inputGroup}>
      {label && (
        <label className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <input className={`${styles.input} ${error ? styles.inputError : ''}`} {...props} />
      {error && <span className={styles.error}>{error}</span>}
      {helperText && <span className={styles.helper}>{helperText}</span>}
    </div>
  )
}

export default Input
