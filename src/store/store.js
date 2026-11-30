import { configureStore, createAction } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { persistReducer, persistStore, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { authApi } from './Reducer/auth';
import userReducer from './slices/userSlice';
import { walletsApi } from './Reducer/wallets-api';
import { categoriesApi } from './Reducer/categories-api';
import { faqApi } from './Reducer/faqs-api';
import { adminSettingApi } from './Reducer/adminSetting';
import { specialityApi } from './Reducer/speciality-api';
import { fileApi } from './Reducer/file';
import { RecordApi } from './Reducer/records-api';
import { AppointmentApi } from './Reducer/appointment-api';
import { doctorApi } from './Reducer/doctor-api';
import { patientApi } from './Reducer/patient-api';
import { adminDashboardApi } from './Reducer/dashboard';
import { notificationApi } from './Reducer/notification';
import { chatApi } from './Reducer/chat';
import { hospitalApi } from './Reducer/hospital-api';
import { specialistApi } from './Reducer/specialist-api';
import { transcriptionApi } from './Reducer/transcription-api';
import { supervisorApi } from './Reducer/supervisor-api';
import { sourceApi } from './Reducer/source-api';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['user'],
};

// Action to reset all API caches
export const resetApiState = createAction('api/resetApiState');

// Create a persisted reducer for the user slice
const persistedUserReducer = persistReducer(persistConfig, userReducer);

// Create the Redux store with the persisted reducer for the user slice
export const store = configureStore({
  reducer: {
    [categoriesApi.reducerPath]: categoriesApi.reducer,
    [walletsApi.reducerPath]: walletsApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [faqApi.reducerPath]: faqApi.reducer,
    [adminSettingApi.reducerPath]: adminSettingApi.reducer,
    [specialityApi.reducerPath]: specialityApi.reducer,
    [fileApi.reducerPath]: fileApi.reducer,
    [RecordApi.reducerPath]: RecordApi.reducer,
    [AppointmentApi.reducerPath]: AppointmentApi.reducer,
    [doctorApi.reducerPath]: doctorApi.reducer,
    [patientApi.reducerPath]: patientApi.reducer,
    [adminDashboardApi.reducerPath]: adminDashboardApi.reducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
    [chatApi.reducerPath]: chatApi.reducer,
    [hospitalApi.reducerPath]: hospitalApi.reducer,
    [specialistApi.reducerPath]: specialistApi.reducer,
    [transcriptionApi.reducerPath]: transcriptionApi.reducer,
    [supervisorApi.reducerPath]: supervisorApi.reducer,
    [sourceApi.reducerPath]: sourceApi.reducer,
    user: persistedUserReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(
      authApi.middleware,
      faqApi.middleware,
      walletsApi.middleware,
      categoriesApi.middleware,
      adminSettingApi.middleware,
      specialityApi.middleware,
      fileApi.middleware,
      RecordApi.middleware,
      AppointmentApi.middleware,
      doctorApi.middleware,
      patientApi.middleware,
      adminDashboardApi.middleware,
      notificationApi.middleware,
      chatApi.middleware,
      hospitalApi.middleware,
      specialistApi.middleware,
      transcriptionApi.middleware,
      supervisorApi.middleware,
      sourceApi.middleware
    ),
});

// Initialize Redux Persist
export const persistor = persistStore(store);

// Setup listeners
setupListeners(store.dispatch);

// import { configureStore, createAction } from '@reduxjs/toolkit';
// import { setupListeners } from '@reduxjs/toolkit/query';
// import { persistReducer, persistStore } from 'redux-persist';
// import storage from 'redux-persist/lib/storage';
// import { authApi } from './Reducer/auth';
// import userReducer from './slices/userSlice';
// import { walletsApi } from './Reducer/wallets-api';
// import { transactionsApi } from './Reducer/transactions-api';
// import { categoriesApi } from './Reducer/categories-api';

// const persistConfig = {
//   key: 'root',
//   storage,
//   // whitelist: ['user'],
// };

// export const resetStore = createAction('RESET_STORE');

// // Create a persisted reducer for the user slice
// const persistedUserReducer = persistReducer(persistConfig, userReducer);

// // Create the Redux store with the persisted reducer for the user slice
// export const store = configureStore({
//   reducer: {
//     [categoriesApi.reducerPath]: categoriesApi.reducer,
//     [transactionsApi.reducerPath]: transactionsApi.reducer,
//     [walletsApi.reducerPath]: walletsApi.reducer,
//     [authApi.reducerPath]: authApi.reducer,
//     user: persistedUserReducer,
//   },
//   middleware: (getDefaultMiddleware) =>
//     getDefaultMiddleware({
//       serializableCheck: {
//         ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE', 'persist/REGISTER'],
//       },
//     }).concat(authApi.middleware,
//       walletsApi.middleware, transactionsApi.middleware, categoriesApi.middleware),
// });

// // Initialize Redux Persist
// export const persistor = persistStore(store);

// // Setup listeners
// setupListeners(store.dispatch);
