import styles from './Button.module.css'

function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  ...props
}) {
  const className = `${styles.button} ${styles[variant]} ${styles[size]} ${
    fullWidth ? styles.fullWidth : ''
  } ${disabled ? styles.disabled : ''}`

  return (
    <button className={className} disabled={disabled || loading} {...props}>
      {loading ? <span className={styles.spinner}></span> : children}
    </button>
  )
}

export default Button
