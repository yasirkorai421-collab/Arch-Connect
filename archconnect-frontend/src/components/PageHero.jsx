import styles from '../pages/InfoPages.module.css'

function PageHero({ title, subtitle }) {
  return (
    <header className={styles.hero}>
      <div className="container">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </header>
  )
}

export default PageHero
