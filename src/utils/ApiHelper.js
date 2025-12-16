// src/utils/ApiHelper.js
import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

class ApiHelper {
    constructor() {
        const token = localStorage.getItem("token") || null;

        // Crear instancia axios SIN Content-Type por defecto
        this.client = axios.create({
            baseURL: API_BASE_URL,
            withCredentials: false, // evita OPTIONS automáticos
        });

        // Interceptor → añade Content-Type SOLO cuando toca
        this.client.interceptors.request.use((config) => {
            const method = config.method?.toUpperCase();

            if (["POST", "PUT", "PATCH"].includes(method)) {
                config.headers["Content-Type"] = "application/json";
            }

            return config;
        });

        this.token = null;
        if (token) {
            this.setToken(token);
        }
    }

    setToken(token) {
        this.token = token;

        if (token) {
            this.client.defaults.headers.common["Authorization"] =
                "Bearer " + token;
            localStorage.setItem("token", token);
        } else {
            delete this.client.defaults.headers.common["Authorization"];
            localStorage.removeItem("token");
        }
    }

    async _request(method, endpoint, data, config = {}) {
        try {
            const response = await this.client.request({
                url: endpoint,
                method,
                data,
                ...config, // para blobs en exportar Excel
            });

            return response.data;
        } catch (error) {
            const status = error?.response?.status;

            if (status === 401 || status === 403) {
                this.setToken(null);
                window.location.reload();
                return;
            }

            throw error;
        }
    }

    // Métodos públicos

    get(endpoint, config = {}) {
        return this._request("GET", endpoint, undefined, config);
    }

    post(endpoint, body, config = {}) {
        return this._request("POST", endpoint, body, config);
    }

    put(endpoint, body, config = {}) {
        return this._request("PUT", endpoint, body, config);
    }

    patch(endpoint, body, config = {}) {
        return this._request("PATCH", endpoint, body, config);
    }

    delete(endpoint, config = {}) {
        return this._request("DELETE", endpoint, undefined, config);
    }
}

export default new ApiHelper();
