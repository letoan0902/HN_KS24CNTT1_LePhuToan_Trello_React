import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./redux/store";
import routers from "./routes";
import { ConfigProvider, App as AntdApp } from "antd";
import viVN from "antd/locale/vi_VN";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: "#cb3837",
            fontFamily: "'Roboto', sans-serif",
          },
        }}
        locale={viVN}
      >
        <AntdApp>
          <RouterProvider router={routers} />
        </AntdApp>
      </ConfigProvider>
    </Provider>
  </StrictMode>
);
