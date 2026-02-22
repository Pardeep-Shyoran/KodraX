import Styles from "./PageNotFound.module.css"
import { useNavigate } from "react-router-dom"

const PageNotFound = () => {
  const navigate = useNavigate()

  return (
    <div className={Styles.pageNotFoundContainer}>
      <div className={Styles.pageNotFoundCard}>
        <h1 className={Styles.pageNotFoundTitle}>404</h1>
        <p className={Styles.pageNotFoundText}>Page Not Found</p>
        <p className={Styles.pageNotFoundSubText}>
          The page you are looking for does not exist or may have been moved.
        </p>

        <div className={Styles.buttonWrapper}>
          <button className={Styles.homeButton} onClick={() => navigate("/")}>
            Go Home
          </button>
          <button className={Styles.backButton} onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    </div>
  )
}

export default PageNotFound