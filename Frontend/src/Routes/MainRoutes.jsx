import { useEffect, useState } from "react"
import { Navigate, Route, Routes } from "react-router-dom"

import Home from "../Pages/Home/Home"
import Dashboard from "../Pages/Dashboard/Dashboard"
import EditorPage from "../Pages/EditorPage/EditorPage"
import PageNotFound from "../Pages/PageNotFound/PageNotFound"
import Room from "../Pages/Room/Room"
import Register from "../Pages/Register/Register"
import Login from "../Pages/Login/Login"
import { verifyUserSession } from "../api/codeConfig"
import AuthStatusLoader from "../components/AuthStatusLoader/AuthStatusLoader"

const useAuthStatus = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    let isMounted = true

    const checkAuth = async () => {
      const isUserAuthenticated = await verifyUserSession()

      if (isMounted) {
        setIsAuthenticated(isUserAuthenticated)
        setIsLoading(false)
      }
    }

    checkAuth()

    return () => {
      isMounted = false
    }
  }, [])

  return { isLoading, isAuthenticated }
}

const ProtectedRoute = ({ children }) => {
  const { isLoading, isAuthenticated } = useAuthStatus()

  if (isLoading) {
    return <AuthStatusLoader />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

const PublicOnlyRoute = ({ children }) => {
  const { isLoading, isAuthenticated } = useAuthStatus()

  if (isLoading) {
    return <AuthStatusLoader />
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

const RootRoute = () => {
  const { isLoading, isAuthenticated } = useAuthStatus()

  if (isLoading) {
    return <AuthStatusLoader />
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Home />
}

const MainRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<RootRoute />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/room"
          element={<Navigate to="/room/join" replace />}
        />
        <Route
          path="/room/join"
          element={
            <ProtectedRoute>
              <Room />
            </ProtectedRoute>
          }
        />
        <Route
          path="/room/new"
          element={
            <ProtectedRoute>
              <Room />
            </ProtectedRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/editor/:roomId"
          element={
            <ProtectedRoute>
              <EditorPage />
            </ProtectedRoute>
          }
        />

        
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  )
}

export default MainRoutes