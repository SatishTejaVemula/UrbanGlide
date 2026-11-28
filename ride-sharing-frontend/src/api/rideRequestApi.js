
import api from "./axios";

export const getFareConfig = async () => {
  const response = await api.get(
    "/api/ride-requests/fare-config"
  );

  return response.data;
};

export const createRideRequest = async (data) => {
  const response = await api.post(
    "/api/ride-requests",
    data
  );

  return response.data;
};

// UPDATE DRIVER LOCATION
export const updateDriverLocation = async ({
  driverId,
  latitude,
  longitude,
  online = true,
  available = true,
}) => {
  const response = await api.put(
    "/api/ride-requests/driver-location",
    null,
    {
      params: {
        driverId,
        latitude,
        longitude,
        online,
        available,
      },
    }
  );

  return response.data;
};

// GET SEARCHING RIDE REQUESTS
export const getSearchingRideRequests = async () => {
  const response = await api.get(
    "/api/ride-requests/searching"
  );

  return response.data;
};

// ACCEPT RIDE REQUEST
export const acceptRideRequest = async (
  requestId,
  driverId
) => {
  const response = await api.post(
    `/api/ride-requests/${requestId}/accept`,
    null,
    {
      params: {
        driverId,
      },
    }
  );

  return response.data;
};
