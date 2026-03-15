import axios from "axios";
import qs from "qs";

const api = axios.create({
  baseURL: "http://192.168.1.183:5212/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
  paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "repeat" }),
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error);
    return Promise.reject(error);
  },
);

export default api;
