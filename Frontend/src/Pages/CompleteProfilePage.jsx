import { Navigate } from "react-router-dom";

// Redirect directly to multi-step profile details form now that AI biodata upload is disabled
const CompleteProfilePage = () => {
  return <Navigate to="/add-details" replace />;
};

export default CompleteProfilePage;