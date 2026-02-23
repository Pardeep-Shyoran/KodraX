import { Route, Routes } from "react-router-dom"

import Home from "../Pages/Home/Home"
import EditorPage from "../Pages/EditorPage/EditorPage"
import PageNotFound from "../Pages/PageNotFound/PageNotFound"
import Room from "../Pages/Room/Room"
// import Register from "../Pages/Register/Register"
// import Login from "../Pages/Login/Login"

const MainRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/room" element={<Room />} />
        {/* <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} /> */}
        <Route path="/editor/:roomId" element={<EditorPage />} />

        
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  )
}

export default MainRoutes