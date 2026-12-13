import React from "react";
import ReactDOM from "react-dom/client";
import './index.css';

import axios from "axios";

import App from "./App";

import {BrowserRouter} from "react-router-dom";

import {ToastContainer} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {Provider} from "react-redux";

import store, {persistor} from "./redux/store";
import {PersistGate} from "redux-persist/integration/react";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";
import {reportWebVitals} from "./ads/WebVitals";
import {captureTrafficSource} from "./ads/trafficSource";

if (
	process.env.NODE_ENV === "production" &&
	window.location.hostname === "beautyblossom.com.ua"
) {
	window.location.replace(
		`https://www.beautyblossom.com.ua${window.location.pathname}${window.location.search}${window.location.hash}`
	);
}

captureTrafficSource();

axios.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error?.response?.status === 503 && error.response.data?.maintenance) {
			window.location.assign("/maintenance/");
		}
		return Promise.reject(error);
	}
);

const persistedToken = localStorage.getItem("token");
if (persistedToken) {
	axios.defaults.headers.common.Authorization = `Bearer ${persistedToken}`;
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
	<React.StrictMode>
		<Provider store={store}>
			<PersistGate loading={null} persistor={persistor}>
				<BrowserRouter basename="/">
					<ErrorBoundary>
						<App/>
					</ErrorBoundary>

					<ToastContainer
						position="bottom-right"
						autoClose={5000}
						hideProgressBar={false}
						newestOnTop={false}
						closeOnClick
						rtl={false}
						pauseOnFocusLoss
						draggable
						pauseOnHover
						theme="colored"
					/>
				</BrowserRouter>
			</PersistGate>
		</Provider>
	</React.StrictMode>
);

reportWebVitals();
