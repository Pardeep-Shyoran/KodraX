import { Route, Routes } from "react-router-dom"

import Home from "../Pages/Home/Home"
import EditorPage from "../Pages/EditorPage/EditorPage"
import PageNotFound from "../Pages/PageNotFound/PageNotFound"

const MainRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/editor/:roomId" element={<EditorPage />} />

        
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  )
}

export default MainRoutes